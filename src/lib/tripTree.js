// Converts between the app's data (arrays, as the pages use them) and the
// Firebase Realtime Database shape (objects keyed by id), and works out the
// smallest set of changes to send.
//
// Database layout (all under /trip):
//   days/d1..d5/title
//   days/d1..d5/items/<itemId>   { ...place or transport fields, order }
//   expenses/<id>                { name, category, amount, currency, date, createdAt }
//   checklist/<id>               { text, done, order }
//   info/<id>                    { title, details, order }
//   budgets                      { KRW, MYR }
//   settings/currency            'KRW' | 'MYR'
//   settings/travellers          names for the printed itinerary, one per line
//   meta                         { createdAt, createdBy, source }
import { SEED_ITINERARY, SEED_CHECKLIST, SEED_INFO, OLD_SAMPLE_IDS } from '../data/trip.js'

export const DAYS = [1, 2, 3, 4, 5]
export const DEFAULT_BUDGETS = { KRW: 0, MYR: 0 }

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)

// Remove undefined/null values (Firebase does not store them) – deep copy.
function clean(value) {
  if (Array.isArray(value)) return value.map(clean)
  if (isObj(value)) {
    const out = {}
    for (const [k, v] of Object.entries(value)) {
      if (v !== undefined && v !== null) out[k] = clean(v)
    }
    return out
  }
  return value
}

// ---------- items ----------

// Older saved data had a Description field: move it into Notes.
// Older data: Description moves into Notes; Korean name and address are no longer used.
function normalizeItem(item) {
  if (!('description' in item) && !('koreanName' in item) && !('address' in item)) return item
  const { description, koreanName, address, ...rest } = item
  return description ? { ...rest, notes: [description, rest.notes].filter(Boolean).join('\n') } : rest
}

export function normalizeItinerary(itinerary) {
  return DAYS.map((n) => {
    const d = (itinerary || []).find((x) => x.day === n) || {}
    return { day: n, title: d.title || '', items: (d.items || []).map(normalizeItem) }
  })
}

// An item edited by one phone while the other phone deleted it can come back
// as a half record (only the edited field). Hide those.
const VALID = {
  item: (i) => (i.type === 'transport' ? i.legs && typeof i.legs === 'object' && Object.keys(i.legs).length > 0 : typeof i.name === 'string' && i.name !== ''),
  expense: (e) => typeof e.name === 'string' && Number(e.amount) > 0 && (e.currency === 'KRW' || e.currency === 'MYR'),
  check: (c) => typeof c.text === 'string' && c.text !== '',
  info: (i) => typeof i.title === 'string' && i.title !== '',
}

function listFromObject(obj, valid) {
  return Object.entries(isObj(obj) ? obj : {})
    .map(([id, v]) => ({ ...v, id }))
    .filter(valid)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || a.id.localeCompare(b.id))
    .map(({ order, ...rest }) => rest)
}

function listToObject(list, withOrder = true) {
  const out = {}
  list.forEach((item, index) => {
    const { id, ...rest } = item
    out[id] = clean(withOrder ? { ...rest, order: index } : rest)
  })
  return out
}

// ---------- whole trip ----------

export function fromTree(tree) {
  const t = isObj(tree) ? tree : {}
  const days = isObj(t.days) ? t.days : {}
  return {
    itinerary: DAYS.map((n) => {
      const d = isObj(days[`d${n}`]) ? days[`d${n}`] : {}
      return {
        day: n,
        title: d.title || '',
        items: listFromObject(d.items, VALID.item).map((i) => (i.type === 'transport' ? { ...i, legs: Object.values(i.legs) } : i)),
      }
    }),
    expenses: listFromObject(t.expenses, VALID.expense),
    budgets: { ...DEFAULT_BUDGETS, ...(isObj(t.budgets) ? t.budgets : {}) },
    currency: t.settings?.currency === 'MYR' ? 'MYR' : 'KRW',
    travellers: typeof t.settings?.travellers === 'string' ? t.settings.travellers : '',
    checklist: listFromObject(t.checklist, VALID.check),
    info: listFromObject(t.info, VALID.info),
  }
}

// Each app value lives at its own place in the database.
export const PARTS = {
  itinerary: {
    path: 'days',
    toTree: (itinerary) =>
      Object.fromEntries(normalizeItinerary(itinerary).map((d) => [`d${d.day}`, clean({ title: d.title, items: listToObject(d.items) })])),
  },
  expenses: { path: 'expenses', toTree: (list) => listToObject(list, false) },
  budgets: { path: 'budgets', toTree: (b) => clean({ KRW: Number(b.KRW) || 0, MYR: Number(b.MYR) || 0 }) },
  currency: { path: 'settings/currency', toTree: (c) => c },
  travellers: { path: 'settings/travellers', toTree: (s) => (typeof s === 'string' && s.trim() ? s.trim() : null) },
  checklist: { path: 'checklist', toTree: (list) => listToObject(list) },
  info: { path: 'info', toTree: (list) => listToObject(list) },
}

export function stateToTree(state) {
  const tree = {}
  for (const [key, part] of Object.entries(PARTS)) {
    const value = part.toTree(state[key])
    if (value !== null && value !== undefined) setAt(tree, part.path, value)
  }
  return tree
}

export function getAt(tree, path) {
  return path.split('/').reduce((node, k) => (isObj(node) ? node[k] : undefined), tree)
}

function setAt(tree, path, value) {
  const keys = path.split('/')
  let node = tree
  keys.slice(0, -1).forEach((k) => {
    if (!isObj(node[k])) node[k] = {}
    node = node[k]
  })
  node[keys[keys.length - 1]] = value
}

// Smallest set of changes from `before` to `after`, as Firebase multi-path
// updates: { 'trip/days/d1/items/abc/notes': 'new', 'trip/expenses/x': null }.
// Only fields that really changed are sent, so two phones editing different
// things at the same time never overwrite each other.
export function diffTree(before, after, path, out = {}) {
  if (isObj(before) && isObj(after)) {
    for (const k of new Set([...Object.keys(before), ...Object.keys(after)])) diffTree(before[k], after[k], `${path}/${k}`, out)
    return out
  }
  if (after === undefined || after === null) {
    if (before !== undefined && before !== null) out[path] = null
    return out
  }
  if (isObj(after) && Object.keys(after).length === 0) {
    if (before !== undefined && before !== null) out[path] = null
    return out
  }
  if (JSON.stringify(before) !== JSON.stringify(after)) out[path] = after
  return out
}

// Apply updates produced by diffTree to a local copy (so several quick
// changes in a row build on each other before the server answers).
export function applyUpdates(tree, updates, root = 'trip') {
  const next = structuredClone(isObj(tree) ? tree : {})
  for (const [fullPath, value] of Object.entries(updates)) {
    const keys = fullPath.slice(root.length + 1).split('/')
    let node = next
    keys.slice(0, -1).forEach((k) => {
      if (!isObj(node[k])) node[k] = {}
      node = node[k]
    })
    const last = keys[keys.length - 1]
    if (value === null) delete node[last]
    else node[last] = structuredClone(value)
  }
  return next
}

// ---------- forms: send only what the user changed ----------

// Fields in `edited` that differ from `original` (what the form started with).
// Used so saving a form never puts back an old value that the other phone
// changed while the form was open.
export function changedFields(original, edited) {
  const out = {}
  for (const [k, v] of Object.entries(edited)) {
    if (JSON.stringify(v ?? null) !== JSON.stringify(original?.[k] ?? null)) out[k] = v
  }
  return out
}

// ---------- data saved on this phone before the shared trip ----------

const LS = 'korea2027.'

function readLocal(key) {
  try {
    const raw = localStorage.getItem(LS + key)
    return raw === null ? undefined : JSON.parse(raw)
  } catch {
    return undefined
  }
}

export function hasLocalData() {
  return ['itinerary', 'expenses', 'budgets', 'checklist', 'info'].some((k) => readLocal(k) !== undefined)
}

// Everything this phone has (or the starting data if it has nothing).
export function readLocalState() {
  return {
    itinerary: normalizeItinerary(readLocal('itinerary') || SEED_ITINERARY),
    expenses: readLocal('expenses') || [],
    budgets: { ...DEFAULT_BUDGETS, ...(readLocal('budgets') || {}) },
    currency: readLocal('currency') === 'MYR' ? 'MYR' : 'KRW',
    travellers: readLocal('travellers') || '',
    checklist: readLocal('checklist') || SEED_CHECKLIST,
    info: readLocal('info') || SEED_INFO,
  }
}

export function summarize(state) {
  const items = state.itinerary.flatMap((d) => d.items)
  return {
    places: items.filter((i) => i.type !== 'transport').length,
    transport: items.filter((i) => i.type === 'transport').length,
    expenses: state.expenses.length,
    checklist: state.checklist.length,
    info: state.info.length,
  }
}

export function getMigrationRecord() {
  return readLocal('migration')
}

export function setMigrationRecord(record) {
  try {
    localStorage.setItem(LS + 'migration', JSON.stringify(record))
  } catch {
    // ignore
  }
}

// Starting items have fixed ids on every phone; they are not "new" data.
const SEED_IDS = new Set([...OLD_SAMPLE_IDS, ...SEED_ITINERARY.flatMap((d) => d.items.map((i) => i.id)), ...SEED_CHECKLIST.map((c) => c.id), ...SEED_INFO.map((i) => i.id)])

// Updates that ADD this phone's own items that the shared trip doesn't have yet.
// Matching is by id, so running it twice never creates duplicates, and it never
// changes or deletes anything already in the shared trip.
export function mergeLocalIntoTree(tree, local) {
  const updates = {}
  const t = isObj(tree) ? tree : {}
  const exists = (path) => getAt(t, path) !== undefined
  const nextOrder = (obj) => Object.values(isObj(obj) ? obj : {}).reduce((m, v) => Math.max(m, (v.order ?? 0) + 1), 0)

  local.itinerary.forEach((d) => {
    const base = `days/d${d.day}`
    let order = nextOrder(getAt(t, `${base}/items`))
    d.items.forEach((item) => {
      if (SEED_IDS.has(item.id) || exists(`${base}/items/${item.id}`)) return
      const { id, ...rest } = item
      updates[`trip/${base}/items/${id}`] = clean({ ...rest, order: order++ })
    })
    if (d.title && !getAt(t, `${base}/title`)) updates[`trip/${base}/title`] = d.title
  })
  local.expenses.forEach((e) => {
    if (exists(`expenses/${e.id}`)) return
    const { id, ...rest } = e
    updates[`trip/expenses/${id}`] = clean(rest)
  })
  for (const key of ['checklist', 'info']) {
    let order = nextOrder(t[key])
    local[key].forEach((x) => {
      if (SEED_IDS.has(x.id) || exists(`${key}/${x.id}`)) return
      const { id, ...rest } = x
      updates[`trip/${key}/${id}`] = clean({ ...rest, order: order++ })
    })
  }
  for (const c of ['KRW', 'MYR']) {
    if (!Number(getAt(t, `budgets/${c}`)) && Number(local.budgets[c]) > 0) updates[`trip/budgets/${c}`] = Number(local.budgets[c])
  }
  return updates
}
