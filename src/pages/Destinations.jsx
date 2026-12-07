import { useRef, useState } from 'react'
import { Search, Navigation, Plus, Pencil, Trash2, MapPin, ExternalLink, Info, Check, X, StickyNote } from 'lucide-react'
import { searchPlaces } from '../data/places.js'
import { naverMapUrl, placeQuery } from '../lib/naver.js'
import { newId } from '../lib/storage.js'
import { Card, Button, LinkButton, IconButton, Field, Sheet, inputClass } from '../components/ui.jsx'

const EMPTY = { name: '', koreanName: '', address: '', notes: '' }

function PlaceForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState({ ...EMPTY, ...initial })
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })
  const query = placeQuery(form)

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (form.name.trim()) onSave({ ...form, name: form.name.trim() })
      }}
      className="space-y-3"
    >
      <Field label="Place name *">
        <input className={inputClass} value={form.name} onChange={set('name')} placeholder="e.g. Gyeongbokgung Palace" required />
      </Field>
      <Field label="Korean name">
        <input className={inputClass} value={form.koreanName} onChange={set('koreanName')} placeholder="e.g. 경복궁" lang="ko" />
      </Field>
      <Field label="Address">
        <input className={inputClass} value={form.address} onChange={set('address')} placeholder="Copy from Naver Map if needed" />
      </Field>
      <Field label="Notes">
        <textarea className={inputClass} rows={2} value={form.notes} onChange={set('notes')} />
      </Field>
      {query && (
        <LinkButton variant="secondary" href={naverMapUrl(query)} className="w-full">
          <Navigation size={16} /> Check on Naver Map
        </LinkButton>
      )}
      <div className="grid grid-cols-2 gap-3 pt-1">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">Save</Button>
      </div>
    </form>
  )
}

export default function Destinations({ destinations, setDestinations }) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null) // null | { place, id? }
  const inputRef = useRef(null)

  const suggestions = searchPlaces(query)
  const savedNames = new Set(destinations.map((d) => d.name.toLowerCase()))
  const showDropdown = open && query.trim().length > 0

  const select = (place) => {
    setOpen(false)
    setEditing({ place: { name: place.name, koreanName: place.koreanName, address: place.address || '' } })
  }

  const addManually = () => {
    setOpen(false)
    // Put the typed keyword in the right field (Korean text -> Korean name)
    const q = query.trim()
    const isKorean = /[가-힣]/.test(q)
    setEditing({ place: isKorean ? { koreanName: q } : { name: q } })
  }

  const save = (data) => {
    if (editing.id) {
      setDestinations((prev) => prev.map((d) => (d.id === editing.id ? { ...d, ...data } : d)))
    } else {
      setDestinations((prev) => [{ id: newId(), ...data }, ...prev])
      setQuery('')
    }
    setEditing(null)
  }

  const remove = (d) => {
    if (window.confirm(`Remove "${d.name}" from your destinations?`)) {
      setDestinations((prev) => prev.filter((x) => x.id !== d.id))
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <h2 className="font-bold">Find a place</h2>
        <p className="mt-0.5 text-xs text-slate-500">Search in English or Korean.</p>

        <div className="mt-3">
          <div className="relative">
            <Search size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              ref={inputRef}
              type="text"
              enterKeyHint="search"
              className={`${inputClass} pl-10 pr-10`}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setOpen(true)
              }}
              onFocus={() => setOpen(true)}
              onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
              placeholder="e.g. Gyeongbokgung or 경복궁"
              aria-label="Search destinations"
              autoComplete="off"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setQuery('')
                  inputRef.current?.focus()
                }}
                className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 hover:text-navy-900"
              >
                <X size={16} />
              </button>
            )}
          </div>

          {showDropdown && (
            <div className="mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-md">
              <p className="border-b border-slate-100 bg-slate-50 px-3 py-1.5 text-[11px] font-medium text-slate-500">
                Suggestions from built-in list of popular places (not live Naver results)
              </p>
              {suggestions.length > 0 ? (
                <ul role="listbox" aria-label="Place suggestions">
                  {suggestions.map((p) => (
                    <li key={p.name}>
                      <button
                        type="button"
                        role="option"
                        aria-selected="false"
                        onClick={() => select(p)}
                        className="flex w-full items-start gap-3 px-3 py-2.5 text-left hover:bg-emerald-50"
                      >
                        <MapPin size={16} className="mt-0.5 shrink-0 text-emerald-600" />
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-semibold">
                            {p.name} <span className="font-normal text-slate-500" lang="ko">{p.koreanName}</span>
                          </span>
                          {p.address && <span className="block truncate text-xs text-slate-500">{p.address}</span>}
                        </span>
                        {savedNames.has(p.name.toLowerCase()) && (
                          <span className="flex shrink-0 items-center gap-0.5 text-xs font-medium text-emerald-600">
                            <Check size={12} /> Saved
                          </span>
                        )}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="px-3 py-3 text-sm text-slate-500">No match in the built-in list. Search on Naver Map below, then add it manually.</p>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="w-full border-t border-slate-100 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-50"
              >
                Close suggestions
              </button>
            </div>
          )}
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3">
          <LinkButton
            href={query.trim() ? naverMapUrl(query) : undefined}
            aria-disabled={!query.trim()}
            onClick={(e) => !query.trim() && e.preventDefault()}
            className={!query.trim() ? 'pointer-events-none opacity-50' : ''}
          >
            <ExternalLink size={16} /> Search on Naver Map
          </LinkButton>
          <Button variant="secondary" onClick={addManually}>
            <Plus size={16} /> Add manually
          </Button>
        </div>

        <p className="mt-3 flex items-start gap-1.5 text-xs text-slate-500">
          <Info size={14} className="mt-px shrink-0" />
          Live Naver autocomplete needs a private API key and a server, so this site doesn't use it. Find a place on Naver Map, then add it here.
        </p>
      </Card>

      <div>
        <h2 className="mb-2 font-bold">My destinations ({destinations.length})</h2>
        {destinations.length === 0 ? (
          <Card className="py-8 text-center text-sm text-slate-500">No saved destinations yet. Search above to add one.</Card>
        ) : (
          <div className="space-y-3">
            {destinations.map((d) => (
              <Card key={d.id}>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-bold leading-snug">{d.name}</h3>
                    {d.koreanName && <p className="text-sm text-slate-500" lang="ko">{d.koreanName}</p>}
                    {d.address && (
                      <p className="mt-1 flex items-start gap-1.5 text-sm text-slate-600">
                        <MapPin size={14} className="mt-0.5 shrink-0" /> {d.address}
                      </p>
                    )}
                  </div>
                  <div className="-mr-2 -mt-1 flex shrink-0">
                    <IconButton label={`Edit ${d.name}`} onClick={() => setEditing({ place: d, id: d.id })}>
                      <Pencil size={16} />
                    </IconButton>
                    <IconButton label={`Delete ${d.name}`} onClick={() => remove(d)} className="text-red-500 hover:bg-red-50 hover:text-red-600">
                      <Trash2 size={16} />
                    </IconButton>
                  </div>
                </div>
                {d.notes && (
                  <p className="mt-2 flex items-start gap-1.5 rounded-lg bg-amber-50 px-2.5 py-2 text-sm text-amber-900">
                    <StickyNote size={14} className="mt-0.5 shrink-0" /> {d.notes}
                  </p>
                )}
                <LinkButton href={naverMapUrl(placeQuery(d))} className="mt-3 w-full py-2">
                  <Navigation size={15} /> Open in Naver Map
                </LinkButton>
              </Card>
            ))}
          </div>
        )}
      </div>

      {editing && (
        <Sheet title={editing.id ? 'Edit destination' : 'Save destination'} onClose={() => setEditing(null)}>
          <PlaceForm initial={editing.place} onSave={save} onCancel={() => setEditing(null)} />
        </Sheet>
      )}
    </div>
  )
}
