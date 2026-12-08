import { useState } from 'react'
import { Loader2, Copy, Check, ShieldCheck, CloudUpload, CloudOff, Cloud, AlertTriangle, RefreshCw, Smartphone } from 'lucide-react'
import { Card, Button } from './ui.jsx'

function Shell({ children }) {
  return (
    <div className="min-h-screen">
      <header className="pt-safe bg-navy-900 text-white">
        <div className="mx-auto flex max-w-xl items-baseline px-5 py-3.5">
          <h1 className="text-xl font-extrabold tracking-tight">
            KOREA <span className="text-emerald-400">2027</span>
          </h1>
        </div>
      </header>
      <main className="mx-auto max-w-xl space-y-3 px-4 py-6">{children}</main>
    </div>
  )
}

export function CopyBox({ value, label = 'Copy' }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt('Copy this Device ID:', value)
    }
  }
  return (
    <div className="flex items-center gap-2">
      <code className="min-w-0 flex-1 select-all break-all rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 font-mono text-sm" data-testid="device-id">
        {value}
      </code>
      <Button variant="secondary" className="shrink-0" onClick={copy}>
        {copied ? <Check size={16} className="text-emerald-600" /> : <Copy size={16} />} {copied ? 'Copied' : label}
      </Button>
    </div>
  )
}

// Full-screen states shown before the trip can be used.
export function SyncGate({ store }) {
  const { status, uid } = store

  if (status === 'connecting' || status === 'loading') {
    return (
      <Shell>
        <Card className="flex items-center gap-3 py-8 text-sm text-slate-600">
          <Loader2 size={20} className="animate-spin text-emerald-600" />
          {status === 'connecting' ? 'Connecting…' : 'Loading shared trip…'}
        </Card>
      </Shell>
    )
  }

  if (status === 'auth-error' || status === 'trip-error') {
    return (
      <Shell>
        <Card>
          <p className="flex items-center gap-2 font-bold text-red-600">
            <AlertTriangle size={18} /> Could not connect
          </p>
          <p className="mt-2 text-sm text-slate-600">{store.error}</p>
          <p className="mt-2 text-sm text-slate-600">Check your internet connection and try again.</p>
          <Button className="mt-4 w-full" onClick={() => (status === 'auth-error' ? store.retrySignIn() : window.location.reload())}>
            <RefreshCw size={16} /> Try again
          </Button>
        </Card>
      </Shell>
    )
  }

  if (status === 'not-member') {
    return (
      <Shell>
        <div className="rounded-2xl bg-navy-900 p-5 text-white shadow-md">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-emerald-400">
            <ShieldCheck size={16} /> Private trip
          </p>
          <h2 className="mt-2 text-2xl font-extrabold">This phone is not registered yet</h2>
          <p className="mt-2 text-sm text-slate-300">Only registered phones can open the KOREA 2027 trip.</p>
        </div>
        <Card>
          <p className="mb-2 flex items-center gap-2 text-sm font-semibold">
            <Smartphone size={16} className="text-emerald-600" /> This phone's Device ID
          </p>
          <CopyBox value={uid} />
          <ol className="mt-4 list-decimal space-y-1.5 pl-5 text-sm text-slate-700">
            <li>Copy the Device ID above and send it to the trip owner.</li>
            <li>
              The owner adds it in Firebase Console → Realtime Database → Data → <b>members</b>, with the value <b>true</b>.
            </li>
            <li>This page opens the trip by itself once registered. No refresh needed.</li>
          </ol>
        </Card>
      </Shell>
    )
  }

  if (status === 'setup') return <SetupScreen store={store} />
  return null
}

function SetupScreen({ store }) {
  const { localSummary: s, hasLocalData, uploadLocal } = store.migration
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const start = async () => {
    setBusy(true)
    setError('')
    try {
      await uploadLocal()
    } catch (e) {
      setError(e.message)
      setBusy(false)
    }
  }

  return (
    <Shell>
      <div className="rounded-2xl bg-navy-900 p-5 text-white shadow-md">
        <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400">Shared trip</p>
        <h2 className="mt-2 text-2xl font-extrabold">Set up the shared trip</h2>
        <p className="mt-2 text-sm text-slate-300">The shared trip is empty. This is done once, on one phone.</p>
      </div>
      <Card>
        {hasLocalData ? (
          <>
            <p className="font-semibold">This phone has saved trip data:</p>
            <ul className="mt-2 grid grid-cols-2 gap-1 text-sm text-slate-700">
              <li>{plural(s.places, 'place')}</li>
              <li>{plural(s.transport, 'transport', 'transport')}</li>
              <li>{plural(s.expenses, 'expense')}</li>
              <li>{plural(s.checklist, 'checklist item')}</li>
              <li>{plural(s.info, 'info card')}</li>
            </ul>
            <p className="mt-3 text-sm text-slate-600">
              It will be copied to the shared trip so both phones can use it. The copy on this phone is kept as a backup.
            </p>
          </>
        ) : (
          <p className="text-sm text-slate-600">
            This phone has no saved trip data. If your trip data is on another phone, set up from that phone instead. Otherwise, start with the
            sample itinerary.
          </p>
        )}
        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        <Button className="mt-4 w-full py-3" onClick={start} disabled={busy}>
          {busy ? <Loader2 size={18} className="animate-spin" /> : <CloudUpload size={18} />}
          {hasLocalData ? 'Copy this phone’s data to the shared trip' : 'Start with the sample itinerary'}
        </Button>
      </Card>
    </Shell>
  )
}

const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`

// Small status in the header: Saved / Saving… / Offline
export function SyncStatus({ sync }) {
  if (!sync) return null
  const map = {
    connecting: { icon: <Loader2 size={12} className="animate-spin" />, text: 'Syncing…', cls: 'text-slate-300' },
    saving: { icon: <Loader2 size={12} className="animate-spin" />, text: 'Saving…', cls: 'text-slate-300' },
    saved: { icon: <Cloud size={12} />, text: 'Saved', cls: 'text-emerald-300' },
    offline: { icon: <CloudOff size={12} />, text: 'Offline', cls: 'text-amber-300' },
    error: { icon: <AlertTriangle size={12} />, text: 'Not saved', cls: 'text-red-300' },
  }
  const s = map[sync.state] || map.saved
  return (
    <span className={`flex items-center justify-end gap-1 text-[11px] font-semibold ${s.cls}`} role="status" data-testid="sync-status">
      {s.icon} {s.text}
    </span>
  )
}

export function SyncBanners({ store }) {
  const { sync, migration } = store
  return (
    <>
      {sync?.state === 'offline' && (
        <div className="mb-3 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900" role="alert">
          <CloudOff size={16} className="mt-0.5 shrink-0" />
          <p>No internet connection. Your changes will be sent automatically when the connection is back. Keep this page open.</p>
        </div>
      )}
      {sync?.state === 'error' && (
        <div className="mb-3 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800" role="alert">
          <AlertTriangle size={16} className="mt-0.5 shrink-0" />
          <p>Last change was not saved: {sync.error}</p>
        </div>
      )}
      {migration?.pendingMergeCount > 0 && (
        <div className="mb-3 rounded-xl border border-sky-200 bg-sky-50 p-3 text-sm text-sky-900">
          <p className="font-semibold">This phone has {migration.pendingMergeCount} item(s) from before the shared trip.</p>
          <p className="mt-1">Add them to the shared trip? Nothing already in the shared trip is changed, and nothing is added twice.</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Button variant="secondary" className="py-2" onClick={migration.dismissMerge}>
              Keep on phone
            </Button>
            <Button className="py-2" onClick={migration.mergeLocal}>
              Add to trip
            </Button>
          </div>
        </div>
      )}
    </>
  )
}
