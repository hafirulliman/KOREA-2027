import { useState } from 'react'
import { Navigation, Plus, Pencil, Trash2, MapPin, StickyNote } from 'lucide-react'
import { naverMapUrl, placeQuery } from '../lib/naver.js'
import { newId } from '../lib/storage.js'
import { Card, Button, LinkButton, IconButton, Field, Sheet, inputClass } from '../components/ui.jsx'
import PlaceSearch from '../components/PlaceSearch.jsx'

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
  const [editing, setEditing] = useState(null) // null | { place, id? }

  const addManually = (query) => {
    // Put the typed keyword in the right field (Korean text -> Korean name)
    const q = query.trim()
    const isKorean = /[\uac00-\ud7a3]/.test(q)
    setEditing({ place: isKorean ? { koreanName: q } : { name: q } })
  }

  const save = (data) => {
    if (editing.id) {
      setDestinations((prev) => prev.map((d) => (d.id === editing.id ? { ...d, ...data } : d)))
    } else {
      setDestinations((prev) => [{ id: newId(), ...data }, ...prev])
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
        <p className="mb-3 mt-0.5 text-xs text-slate-500">Search in English or Korean, then tap a result to save it.</p>
        <PlaceSearch
          onSelect={(place) => setEditing({ place })}
          actions={(query) => (
            <Button variant="secondary" onClick={() => addManually(query)}>
              <Plus size={16} /> Add manually
            </Button>
          )}
        />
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
