import { useState } from 'react'
import { Plus, Pencil, Trash2, Maximize2, Phone, ShieldAlert, ChevronUp, ChevronDown } from 'lucide-react'
import { EMERGENCY_NUMBERS } from '../data/trip.js'
import { newId } from '../lib/storage.js'
import { Card, Button, IconButton, Field, Sheet, Segmented, ProgressBar, SectionTitle, inputClass } from '../components/ui.jsx'

function Checklist({ checklist, setChecklist }) {
  const [text, setText] = useState('')
  const done = checklist.filter((i) => i.done).length

  const add = (e) => {
    e.preventDefault()
    if (!text.trim()) return
    setChecklist((prev) => [...prev, { id: newId(), text: text.trim(), done: false }])
    setText('')
  }

  const move = (index, dir) =>
    setChecklist((prev) => {
      const target = index + dir
      if (target < 0 || target >= prev.length) return prev
      const next = [...prev]
      ;[next[index], next[target]] = [next[target], next[index]]
      return next
    })

  const toggle = (id) => setChecklist((prev) => prev.map((i) => (i.id === id ? { ...i, done: !i.done } : i)))

  const remove = (item) => {
    if (window.confirm(`Remove "${item.text}" from the checklist?`)) {
      setChecklist((prev) => prev.filter((i) => i.id !== item.id))
    }
  }

  return (
    <div className="space-y-3">
      <Card>
        <div className="mb-2 flex items-baseline justify-between">
          <h2 className="font-bold">Packing checklist</h2>
          <span className="text-sm text-slate-500">
            {done}/{checklist.length} packed
          </span>
        </div>
        <ProgressBar value={checklist.length ? (done / checklist.length) * 100 : 0} />

        <form onSubmit={add} className="mt-4 flex gap-2">
          <input
            className={`${inputClass} min-w-0 flex-1`}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Add an item…"
            aria-label="New checklist item"
          />
          <Button type="submit" className="shrink-0" disabled={!text.trim()}>
            <Plus size={16} /> Add
          </Button>
        </form>
      </Card>

      {checklist.length === 0 ? (
        <Card className="py-8 text-center text-sm text-slate-500">Checklist is empty. Add your first item above.</Card>
      ) : (
        <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          {checklist.map((item, index) => (
            <div key={item.id} className="flex items-center gap-2 py-1.5 pl-3 pr-1.5">
              <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 py-1">
                <input type="checkbox" checked={item.done} onChange={() => toggle(item.id)} className="h-5 w-5 shrink-0 accent-emerald-600" />
                <span className={`text-sm ${item.done ? 'text-slate-400 line-through' : 'font-medium'}`}>{item.text}</span>
              </label>
              {/* Reorder: compact up/down stacked vertically */}
              <div className="flex shrink-0 flex-col">
                <button
                  type="button"
                  aria-label={`Move ${item.text} up`}
                  onClick={() => move(index, -1)}
                  disabled={index === 0}
                  className="flex h-6 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-navy-900 disabled:opacity-25 disabled:hover:bg-transparent"
                >
                  <ChevronUp size={18} />
                </button>
                <button
                  type="button"
                  aria-label={`Move ${item.text} down`}
                  onClick={() => move(index, 1)}
                  disabled={index === checklist.length - 1}
                  className="flex h-6 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-navy-900 disabled:opacity-25 disabled:hover:bg-transparent"
                >
                  <ChevronDown size={18} />
                </button>
              </div>
              <IconButton label={`Delete ${item.text}`} onClick={() => remove(item)} className="shrink-0 text-slate-400 hover:bg-red-50 hover:text-red-600">
                <Trash2 size={16} />
              </IconButton>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function InfoForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState({ title: '', details: '', ...initial })
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (form.title.trim()) onSave({ title: form.title.trim(), details: form.details.trim() })
      }}
      className="space-y-3"
    >
      <Field label="Title *">
        <input className={inputClass} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Hotel" required />
      </Field>
      <Field label="Details">
        <textarea
          className={inputClass}
          rows={5}
          value={form.details}
          onChange={(e) => setForm({ ...form, details: e.target.value })}
          placeholder="e.g. hotel name, Korean address, phone, check-in time…"
        />
      </Field>
      <div className="grid grid-cols-2 gap-3 pt-2">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">Save</Button>
      </div>
    </form>
  )
}

function ImportantInfo({ info, setInfo }) {
  const [editing, setEditing] = useState(null) // null | { entry? }
  const [showing, setShowing] = useState(null) // entry shown in large text

  const save = (data) => {
    if (editing.entry) setInfo((prev) => prev.map((i) => (i.id === editing.entry.id ? { ...i, ...data } : i)))
    else setInfo((prev) => [...prev, { id: newId(), ...data }])
    setEditing(null)
  }

  const remove = (entry) => {
    if (window.confirm(`Delete "${entry.title}"?`)) setInfo((prev) => prev.filter((i) => i.id !== entry.id))
  }

  return (
    <div className="space-y-3">
      {info.map((entry) => (
        <Card key={entry.id}>
          <div className="flex items-start justify-between gap-2">
            <h3 className="min-w-0 pt-1.5 font-bold leading-snug">{entry.title}</h3>
            <div className="-mr-2 -mt-1 flex shrink-0">
              {entry.details && (
                <IconButton label={`Show ${entry.title} in large text`} onClick={() => setShowing(entry)}>
                  <Maximize2 size={16} />
                </IconButton>
              )}
              <IconButton label={`Edit ${entry.title}`} onClick={() => setEditing({ entry })}>
                <Pencil size={16} />
              </IconButton>
              <IconButton label={`Delete ${entry.title}`} onClick={() => remove(entry)} className="text-red-500 hover:bg-red-50 hover:text-red-600">
                <Trash2 size={16} />
              </IconButton>
            </div>
          </div>
          {entry.details ? (
            <p className="mt-1 whitespace-pre-wrap break-words text-sm text-slate-700">{entry.details}</p>
          ) : (
            <button type="button" onClick={() => setEditing({ entry })} className="mt-1 text-sm italic text-slate-400 hover:text-emerald-600">
              Not filled in yet – tap to add
            </button>
          )}
        </Card>
      ))}

      <Button variant="secondary" className="w-full py-3" onClick={() => setEditing({})}>
        <Plus size={18} /> Add info
      </Button>

      <Card>
        <SectionTitle>
          <span className="flex items-center gap-2">
            <ShieldAlert size={18} className="text-red-500" /> Emergency numbers (Korea)
          </span>
        </SectionTitle>
        <div className="space-y-2">
          {EMERGENCY_NUMBERS.map((e) => (
            <a
              key={e.number}
              href={`tel:${e.number}`}
              className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-3 py-2.5 hover:bg-slate-50"
            >
              <span className="text-sm font-medium">{e.label}</span>
              <span className="flex shrink-0 items-center gap-1.5 font-bold text-red-600">
                <Phone size={15} /> {e.number}
              </span>
            </a>
          ))}
        </div>
      </Card>

      {editing && (
        <Sheet title={editing.entry ? 'Edit info' : 'Add info'} onClose={() => setEditing(null)}>
          <InfoForm initial={editing.entry} onSave={save} onCancel={() => setEditing(null)} />
        </Sheet>
      )}
      {showing && (
        <Sheet title={showing.title} onClose={() => setShowing(null)}>
          {/* Large text, e.g. to show the hotel address to a taxi driver */}
          <p className="whitespace-pre-wrap break-words text-3xl font-bold leading-snug" lang="ko">
            {showing.details}
          </p>
        </Sheet>
      )}
    </div>
  )
}

export default function Info({ checklist, setChecklist, info, setInfo }) {
  const [section, setSection] = useState('checklist')
  return (
    <div className="space-y-4">
      <Segmented
        label="Info section"
        options={[
          { value: 'checklist', label: 'Checklist' },
          { value: 'info', label: 'Important info' },
        ]}
        value={section}
        onChange={setSection}
        className="flex w-full"
      />
      {section === 'checklist' ? <Checklist checklist={checklist} setChecklist={setChecklist} /> : <ImportantInfo info={info} setInfo={setInfo} />}
    </div>
  )
}
