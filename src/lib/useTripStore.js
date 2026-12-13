import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { onAuthStateChanged, signInAnonymously } from 'firebase/auth'
import { ref, onValue, update, runTransaction } from 'firebase/database'
import { auth, db, firebaseEnabled } from './firebase.js'
import { useLocalStorage } from './storage.js'
import { SEED_ITINERARY, SEED_CHECKLIST, SEED_INFO, ITINERARY_VERSION } from '../data/trip.js'
import {
  PARTS,
  fromTree,
  stateToTree,
  getAt,
  diffTree,
  applyUpdates,
  normalizeItinerary,
  hasLocalData,
  readLocalState,
  summarize,
  getMigrationRecord,
  setMigrationRecord,
  mergeLocalIntoTree,
} from './tripTree.js'
import { PATCHES, patchItinerary, patchTree } from './itineraryPatches.js'

// One hook for all trip data. Pages get the same values and setters as before
// (setX(newValue) or setX(prev => newValue)), wherever the data is stored.
export const useTripStore = firebaseEnabled ? useFirebaseStore : useLocalStore

// ---------- Without Firebase: this phone only (original behaviour) ----------
function useLocalStore() {
  const [itinerary, setItinerary] = useLocalStorage('itinerary', SEED_ITINERARY)
  const [expenses, setExpenses] = useLocalStorage('expenses', [])
  const [budgets, setBudgets] = useLocalStorage('budgets', { KRW: 0, MYR: 0 })
  const [currency, setCurrency] = useLocalStorage('currency', 'KRW')
  const [checklist, setChecklist] = useLocalStorage('checklist', SEED_CHECKLIST)
  const [info, setInfo] = useLocalStorage('info', SEED_INFO)
  const [travellers, setTravellers] = useLocalStorage('travellers', '')

  // Older saved data: move Description into Notes, drop Korean name and address.
  useEffect(() => {
    const old = (i) => 'description' in i || 'koreanName' in i || 'address' in i
    setItinerary((prev) => (prev.some((d) => d.items.some(old)) ? normalizeItinerary(prev) : prev))
  }, [setItinerary])

  // New trip itinerary (src/data/itinerary.js): replaces the saved itinerary once.
  useEffect(() => {
    if (localStorage.getItem('korea2027.itineraryVersion') === ITINERARY_VERSION) return
    setItinerary(SEED_ITINERARY)
    localStorage.setItem('korea2027.itineraryVersion', ITINERARY_VERSION)
  }, [setItinerary])

  // Small text corrections (itineraryPatches.js), once each.
  useEffect(() => {
    const done = JSON.parse(localStorage.getItem('korea2027.patches') || '[]')
    const todo = PATCHES.filter((p) => !done.includes(p.id))
    if (todo.length === 0) return
    setItinerary((prev) => todo.reduce((it, p) => patchItinerary(p, it), prev))
    localStorage.setItem('korea2027.patches', JSON.stringify([...done, ...todo.map((p) => p.id)]))
  }, [setItinerary])

  return {
    mode: 'local',
    status: 'ready',
    data: { itinerary, expenses, budgets, currency, checklist, info, travellers },
    setters: { setItinerary, setExpenses, setBudgets, setCurrency, setChecklist, setInfo, setTravellers },
    sync: null,
  }
}

// ---------- With Firebase: shared live trip ----------
function useFirebaseStore() {
  const [uid, setUid] = useState(null)
  const [authError, setAuthError] = useState('')
  const [isMember, setIsMember] = useState(null) // null = checking
  const [tree, setTree] = useState(undefined) // undefined = loading, null = empty trip
  const [tripError, setTripError] = useState('')
  const treeRef = useRef(undefined)

  const [connected, setConnected] = useState(false)
  const [everConnected, setEverConnected] = useState(false)
  const [pending, setPending] = useState(0)
  const [writeError, setWriteError] = useState('')
  const [migration, setMigration] = useState(getMigrationRecord)

  // 1. Anonymous sign-in. Firebase remembers the session on this phone,
  //    so the same UID is used every time the website is opened.
  const signIn = useCallback(() => {
    setAuthError('')
    signInAnonymously(auth).catch((e) => setAuthError(e.code || e.message))
  }, [])

  useEffect(
    () =>
      onAuthStateChanged(auth, (user) => {
        if (user) setUid(user.uid)
        else signIn()
      }),
    [signIn],
  )

  // 2. Is this phone allowed? The Security Rules let a phone read ONLY its own
  //    entry in /members. Nobody can add themselves – only the owner, in the
  //    Firebase Console. Listening means the app continues by itself once added.
  useEffect(() => {
    if (!uid) return
    setIsMember(null)
    return onValue(
      ref(db, `members/${uid}`),
      (snap) => setIsMember(snap.val() === true),
      () => setIsMember(false),
    )
  }, [uid])

  // 3. Live trip data. Any change from either phone arrives here automatically.
  useEffect(() => {
    if (!isMember) {
      treeRef.current = undefined
      setTree(undefined)
      return
    }
    setTripError('')
    return onValue(
      ref(db, 'trip'),
      (snap) => {
        treeRef.current = snap.val()
        setTree(treeRef.current)
      },
      (e) => setTripError(e.message),
    )
  }, [isMember])

  // 4. Connection state (shows "Offline" and recovers by itself).
  useEffect(
    () =>
      onValue(ref(db, '.info/connected'), (snap) => {
        const on = snap.val() === true
        setConnected(on)
        if (on) setEverConnected(true)
      }),
    [],
  )

  // 5. New trip itinerary (src/data/itinerary.js): replaces the shared itinerary
  //    once. The transaction marks the trip with the version, so it never runs
  //    twice, even if both phones open the site at the same moment.
  const itineraryImport = useRef(false)
  useEffect(() => {
    if (!tree?.meta || tree.meta.itinerary === ITINERARY_VERSION || itineraryImport.current) return
    itineraryImport.current = true
    runTransaction(ref(db, 'trip'), (current) => {
      if (!current?.meta || current.meta.itinerary === ITINERARY_VERSION) return // already done: change nothing
      return { ...current, days: PARTS.itinerary.toTree(SEED_ITINERARY), meta: { ...current.meta, itinerary: ITINERARY_VERSION } }
    }).catch((e) => {
      itineraryImport.current = false
      setWriteError(e.message)
    })
  }, [tree])

  // 6. Small text corrections (itineraryPatches.js): change only the listed
  //    transport rides, once each, and only if they were not edited meanwhile.
  const patching = useRef(new Set())
  useEffect(() => {
    if (!tree?.meta) return
    for (const patch of PATCHES) {
      if (tree.meta.patches?.[patch.id] || patching.current.has(patch.id)) continue
      patching.current.add(patch.id)
      runTransaction(ref(db, 'trip'), (current) => {
        if (!current?.meta || current.meta.patches?.[patch.id]) return // already done: change nothing
        return patchTree(patch, current)
      }).catch((e) => {
        patching.current.delete(patch.id)
        setWriteError(e.message)
      })
    }
  }, [tree])

  // Save one part of the data: work out exactly what changed and send only that.
  const write = useCallback((key, valueOrFn) => {
    const part = PARTS[key]
    const current = fromTree(treeRef.current)[key] // latest data, including the other phone's changes
    const next = typeof valueOrFn === 'function' ? valueOrFn(current) : valueOrFn
    const updates = diffTree(getAt(treeRef.current, part.path), part.toTree(next), `trip/${part.path}`)
    if (Object.keys(updates).length === 0) return
    treeRef.current = applyUpdates(treeRef.current, updates)
    setTree(treeRef.current) // show the change immediately
    setPending((n) => n + 1)
    setWriteError('')
    update(ref(db), updates)
      .catch((e) => setWriteError(e.code === 'PERMISSION_DENIED' || /permission/i.test(e.message) ? 'This phone is not allowed to save.' : e.message))
      .finally(() => setPending((n) => n - 1))
  }, [])

  const setters = useMemo(
    () => ({
      setItinerary: (v) => write('itinerary', v),
      setExpenses: (v) => write('expenses', v),
      setBudgets: (v) => write('budgets', v),
      setCurrency: (v) => write('currency', v),
      setChecklist: (v) => write('checklist', v),
      setInfo: (v) => write('info', v),
      setTravellers: (v) => write('travellers', v),
    }),
    [write],
  )

  const data = useMemo(() => fromTree(tree), [tree])

  // ----- Moving this phone's old (localStorage) data into the shared trip -----

  // Empty shared trip: upload this phone's data. The transaction only writes if
  // the trip is still empty, so it can never run twice or overwrite anything.
  const uploadLocal = useCallback(async () => {
    const local = readLocalState()
    const payload = { ...stateToTree(local), meta: { createdAt: Date.now(), createdBy: uid, source: hasLocalData() ? 'phone' : 'starter' } }
    const result = await runTransaction(ref(db, 'trip'), (current) => (current === null ? payload : undefined))
    if (result.committed) {
      const record = { action: 'uploaded', at: Date.now(), uid }
      setMigrationRecord(record) // local data is kept as a backup, not deleted
      setMigration(record)
    }
    return result.committed
  }, [uid])

  // Shared trip already exists, but this phone has its own items that are not in it.
  const mergeUpdates = useMemo(() => {
    if (!tree || migration || !hasLocalData()) return {}
    return mergeLocalIntoTree(tree, readLocalState())
  }, [tree, migration])

  const mergeLocal = useCallback(async () => {
    const updates = mergeLocalIntoTree(treeRef.current, readLocalState()) // recompute on latest data
    if (Object.keys(updates).length) await update(ref(db), updates)
    const record = { action: 'merged', at: Date.now(), uid, count: Object.keys(updates).length }
    setMigrationRecord(record)
    setMigration(record)
  }, [uid])

  const dismissMerge = useCallback(() => {
    const record = { action: 'kept-local', at: Date.now(), uid }
    setMigrationRecord(record)
    setMigration(record)
  }, [uid])

  // ----- Overall status for the screens -----
  let status
  if (authError) status = 'auth-error'
  else if (!uid || isMember === null) status = 'connecting'
  else if (!isMember) status = 'not-member'
  else if (tripError) status = 'trip-error'
  else if (tree === undefined) status = 'loading'
  else if (tree === null || !tree.meta) status = 'setup'
  else status = 'ready'

  let syncState = 'saved'
  if (everConnected && !connected) syncState = 'offline'
  else if (!everConnected) syncState = 'connecting'
  else if (pending > 0) syncState = 'saving'
  if (writeError) syncState = 'error'

  return {
    mode: 'firebase',
    status,
    uid,
    error: authError || tripError,
    retrySignIn: signIn,
    data,
    setters,
    sync: { state: syncState, error: writeError, online: connected || !everConnected },
    migration: {
      localSummary: status === 'setup' ? summarize(readLocalState()) : null,
      hasLocalData: hasLocalData(),
      uploadLocal,
      pendingMergeCount: Object.keys(mergeUpdates).length,
      mergeLocal,
      dismissMerge,
    },
  }
}
