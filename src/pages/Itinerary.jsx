import { useState } from 'react'
import { flushSync } from 'react-dom'
import { Plus, Pencil, Trash2, Copy, Bus, Navigation, Clock, StickyNote, Check, Ticket, Printer, AlertCircle, Share, FileDown } from 'lucide-react'
import { TRIP, PLACE_FEE_CATEGORIES } from '../data/trip.js'
import { addDays, formatDate, formatTimeRange, formatMoney, CURRENCIES } from '../lib/format.js'
import { newId } from '../lib/storage.js'
import { naverMapUrl, placeQuery } from '../lib/naver.js'
import SortableList, { DragHandle, moveById } from '../components/Sortable.jsx'
import { TransportForm, TransportCard } from '../components/Transport.jsx'
import { buildItineraryPdf, travellerList, infoDetails } from '../lib/itineraryPdf.js'
import { isPlace, isTransport } from '../lib/transport.js'
import { changedFields } from '../lib/tripTree.js'
import { Card, Button, LinkButton, IconButton, Field, Sheet, Segmented, inputClass, ProgressBar } from '../components/ui.jsx'

const EMPTY_FORM = { name: '', time: '', endTime: '', notes: '' }

function ActivityForm({ initial, initialDay, onSave, onCancel }) {
  const [form, setForm] = useState({ ...EMPTY_FORM, ...initial })
  const [day, setDay] = useState(initialDay)
  // Optional fee (entrance ticket, food, etc.) – counted in the Budget
  const [fee, setFee] = useState({
    amount: initial?.fee?.amount ? String(initial.fee.amount) : '',
    currency: initial?.fee?.currency || 'KRW',
    category: PLACE_FEE_CATEGORIES.includes(initial?.fee?.category) ? initial.fee.category : initial?.fee ? 'Other' : 'Attractions',
  })
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  const submit = (e) => {
    e.preventDefault()
    if (!form.name.trim()) return
    const amount = parseFloat(fee.amount)
    const savedFee =
      amount > 0
        ? { amount: fee.currency === 'KRW' ? Math.round(amount) : Math.round(amount * 100) / 100, currency: fee.currency, category: fee.category }
        : null
    onSave({ ...form, name: form.name.trim(), fee: savedFee }, day)
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <Field label="Destination name *" hint="Also used for the Naver Map search.">
        <input className={inputClass} value={form.name} onChange={set('name')} placeholder="e.g. Gyeongbokgung Palace" required autoFocus />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Start time">
          <input type="time" className={inputClass} value={form.time} onChange={set('time')} />
        </Field>
        <Field label="End time">
          <input type="time" className={inputClass} value={form.endTime} onChange={set('endTime')} />
        </Field>
      </div>
      <Field label="Day">
        <select className={inputClass} value={day} onChange={(e) => setDay(Number(e.target.value))}>
          {[1, 2, 3, 4, 5].map((d) => (
            <option key={d} value={d}>
              Day {d} – {formatDate(addDays(TRIP.startDate, d - 1))}
            </option>
          ))}
        </select>
      </Field>
      <div className="space-y-2 rounded-2xl bg-slate-50 p-3">
        <p className="text-xs font-semibold text-slate-600">
          Fee <span className="font-normal text-slate-500">(optional – leave empty if free)</span>
        </p>
        <div className="flex gap-2">
          <input
            className={`${inputClass} min-w-0 flex-1`}
            type="number"
            inputMode="decimal"
            min="0"
            step={fee.currency === 'KRW' ? '1' : '0.01'}
            value={fee.amount}
            onChange={(e) => setFee({ ...fee, amount: e.target.value })}
            placeholder={fee.currency === 'KRW' ? 'e.g. 3000' : 'e.g. 10.00'}
            aria-label={`Fee amount (${CURRENCIES[fee.currency].symbol})`}
          />
          <Segmented
            label="Fee currency"
            options={[
              { value: 'KRW', label: '₩ KRW' },
              { value: 'MYR', label: 'RM' },
            ]}
            value={fee.currency}
            onChange={(currency) => setFee({ ...fee, currency })}
          />
        </div>
        <select
          className={inputClass}
          value={fee.category}
          onChange={(e) => setFee({ ...fee, category: e.target.value })}
          aria-label="Fee category"
        >
          {PLACE_FEE_CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <p className="text-xs text-slate-500">Added to your Budget automatically.</p>
      </div>
      <Field label="Notes">
        <textarea className={inputClass} rows={2} value={form.notes} onChange={set('notes')} placeholder="Tickets, opening hours, food to try…" />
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

function DayTitleForm({ initial, onSave, onCancel }) {
  const [title, setTitle] = useState(initial)
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onSave(title.trim())
      }}
      className="space-y-3"
    >
      <Field label="Day theme">
        <input className={inputClass} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Myeongdong & Namsan" autoFocus />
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

function ActivityCard({ item, handleProps, onToggle, onEdit, onDuplicate, onDelete }) {
  return (
    <div className="relative pl-9">
      {/* timeline dot */}
      <div
        aria-hidden="true"
        className={`absolute left-0 top-4 z-10 flex h-7 w-7 items-center justify-center rounded-full border-2 transition-colors ${
          item.visited ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-300 bg-white text-transparent'
        }`}
      >
        <Check size={16} strokeWidth={3} />
      </div>

      <Card className={item.visited ? 'bg-[#f3fbf7]!' : ''}>
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            {(item.time || item.endTime) && (
              <p className="flex items-center gap-1 text-xs font-semibold text-emerald-700">
                <Clock size={13} />
                {formatTimeRange(item.time, item.endTime)}
              </p>
            )}
            <h3 className={`mt-0.5 font-bold leading-snug ${item.visited ? 'text-slate-500 line-through decoration-emerald-600/60' : ''}`}>
              {item.name}
            </h3>
          </div>
          <DragHandle label={`Drag ${item.name} to reorder`} {...handleProps} className="-mr-2 -mt-1" />
        </div>

        {item.fee && Number(item.fee.amount) > 0 && (
          <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1 text-sm font-semibold text-emerald-800">
            <Ticket size={14} /> {formatMoney(item.fee.amount, item.fee.currency)}
            <span className="font-normal text-emerald-700">· {item.fee.category}</span>
          </p>
        )}
        {item.notes && (
          <p className="mt-2 flex items-start gap-1.5 rounded-lg bg-amber-50 px-2.5 py-2 text-sm text-amber-900">
            <StickyNote size={14} className="mt-0.5 shrink-0" /> <span className="min-w-0 whitespace-pre-wrap break-words">{item.notes}</span>
          </p>
        )}

        <label className="mt-3 flex cursor-pointer items-center gap-2 text-sm font-medium">
          <input type="checkbox" checked={!!item.visited} onChange={onToggle} className="h-5 w-5 accent-emerald-600" />
          Visited
        </label>

        <div className="mt-3 flex items-center gap-2">
          <LinkButton href={naverMapUrl(placeQuery(item))} className="flex-1 py-2">
            <Navigation size={15} /> Naver Map
          </LinkButton>
          <IconButton label={`Edit ${item.name}`} onClick={onEdit} className="border border-slate-200">
            <Pencil size={16} />
          </IconButton>
          <IconButton label={`Duplicate ${item.name}`} onClick={onDuplicate} className="border border-slate-200">
            <Copy size={16} />
          </IconButton>
          <IconButton label={`Delete ${item.name}`} onClick={onDelete} className="border border-red-100 text-red-500 hover:bg-red-50 hover:text-red-600">
            <Trash2 size={16} />
          </IconButton>
        </div>
      </Card>
    </div>
  )
}

// Print / Save as PDF: names of the travellers (saved in the trip, not in the
// website's code) and a check that hotel and flights are filled in.
// The PDF is made in the phone itself (window.print() does nothing in the
// Home Screen app and in WhatsApp/Instagram browsers on iPhone).
const PDF_NAME = 'Korea-2027-Itinerary.pdf'

function PrintForm({ itinerary, travellers, setTravellers, info, onOpenInfo, onClose }) {
  const [names, setNames] = useState(travellers || '')
  const [pdf, setPdf] = useState(null) // { file, url }
  const [status, setStatus] = useState('idle') // idle | making | error
  const missing = [
    ['info-hotel', 'hotel name & address'],
    ['info-flight-out', 'flight to Korea'],
    ['info-flight-back', 'flight home'],
  ].filter(([id]) => !infoDetails(info, id))

  const save = () => {
    if (names.trim() !== (travellers || '').trim()) flushSync(() => setTravellers(names))
  }
  const forget = () => {
    if (pdf) URL.revokeObjectURL(pdf.url)
    setPdf(null)
  }
  const make = async () => {
    save()
    forget()
    setStatus('making')
    try {
      const { blob } = await buildItineraryPdf({ itinerary, info, travellers: names })
      const file = new File([blob], PDF_NAME, { type: 'application/pdf' })
      setPdf({ file, url: URL.createObjectURL(blob) })
      setStatus('idle')
    } catch (e) {
      console.error(e)
      setStatus('error')
    }
  }
  const canShare = (file) => {
    try {
      return !!navigator.canShare?.({ files: [file] })
    } catch {
      return false
    }
  }
  const share = async () => {
    if (canShare(pdf.file)) {
      try {
        await navigator.share({ files: [pdf.file], title: 'Korea 2027 itinerary' })
        return
      } catch (e) {
        if (e?.name === 'AbortError') return // closed the share sheet
      }
    }
    // No share sheet: download the file
    const a = document.createElement('a')
    a.href = pdf.url
    a.download = PDF_NAME
    document.body.appendChild(a)
    a.click()
    a.remove()
  }
  const print = () => {
    save() // the printout uses the names right away
    window.print()
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600">
        A4 itinerary in English for immigration: travellers, hotel, flights and each day's places with times. Each day stays on one page.
      </p>
      <Field label="Travellers (one name per line)" hint="Saved in the shared trip, so both phones print the same names.">
        <textarea
          className={inputClass}
          rows={3}
          value={names}
          onChange={(e) => {
            setNames(e.target.value)
            forget()
          }}
          onBlur={save}
          placeholder="Full name as in passport"
        />
      </Field>
      {missing.length > 0 && (
        <div className="flex gap-2 rounded-2xl bg-amber-50 p-3 text-sm text-amber-900">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <p>
            Not filled in yet: {missing.map(([, label]) => label).join(', ')}. Add them in{' '}
            <button type="button" className="font-semibold underline" onClick={() => { save(); onClose(); onOpenInfo() }}>
              Info → Important info
            </button>{' '}
            so they appear on the printout.
          </p>
        </div>
      )}
      {pdf ? (
        <>
          <Button className="w-full py-3" onClick={share}>
            <Share size={18} /> Save / Share PDF
          </Button>
          <p className="text-xs text-slate-500">
            PDF ready ({pdf.file.size > 1048576 ? `${(pdf.file.size / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(pdf.file.size / 1024))} KB`}). On iPhone choose <b>Save to Files</b>, or <b>Print</b> to send it to a printer.{' '}
            <a href={pdf.url} target="_blank" rel="noreferrer" className="font-semibold text-emerald-700 underline">
              Open PDF
            </a>
          </p>
        </>
      ) : (
        <Button className="w-full py-3" onClick={make} disabled={status === 'making'}>
          <FileDown size={18} /> {status === 'making' ? 'Making PDF…' : 'Create PDF'}
        </Button>
      )}
      {status === 'error' && <p className="text-sm text-red-600">Could not make the PDF. Try again, or use Print below.</p>}
      {travellerList(names).length === 0 && <p className="text-xs text-slate-500">No traveller names yet – the PDF will leave them out.</p>}
      <button type="button" onClick={print} className="flex items-center gap-1.5 text-xs font-medium text-slate-500 underline">
        <Printer size={14} /> Or use the browser's Print (Safari only)
      </button>
    </div>
  )
}

export default function Itinerary({ itinerary, setItinerary, selectedDay, setSelectedDay, info, travellers, setTravellers, onOpenInfo }) {
  const [editing, setEditing] = useState(null) // null | { item?: activity } (no item = adding)
  const [editingTransport, setEditingTransport] = useState(null) // null | { item? }
  const [editingTitle, setEditingTitle] = useState(false)
  const [printing, setPrinting] = useState(false)

  const day = itinerary.find((d) => d.day === selectedDay) || itinerary[0]
  const places = day.items.filter(isPlace)
  const done = places.filter((i) => i.visited).length

  const updateDay = (dayNum, fn) =>
    setItinerary((prev) => prev.map((d) => (d.day === dayNum ? { ...d, items: fn(d.items) } : d)))

  const toggle = (id) => updateDay(day.day, (items) => items.map((i) => (i.id === id ? { ...i, visited: !i.visited } : i)))

  const remove = (item) => {
    const what = isTransport(item) ? 'this transport' : `"${item.name}"`
    if (window.confirm(`Delete ${what} from Day ${day.day}?`)) {
      updateDay(day.day, (items) => items.filter((i) => i.id !== item.id))
    }
  }

  // Copy a place or transport and put the copy right below it
  const duplicate = (item) =>
    updateDay(day.day, (items) => {
      const index = items.findIndex((i) => i.id === item.id)
      const source = index >= 0 ? items[index] : item
      const copy = isTransport(source)
        ? { ...source, id: newId(), legs: (source.legs || []).map((l) => ({ ...l, id: newId() })) }
        : { ...source, id: newId(), visited: false }
      const next = [...items]
      next.splice(index >= 0 ? index + 1 : items.length, 0, copy)
      return next
    })

  const reorder = (from, to, id) => updateDay(day.day, (items) => moveById(items, id, to))

  const saveTransport = (data) => {
    const existing = editingTransport.item
    if (existing) updateDay(day.day, (items) => items.map((i) => (i.id === existing.id ? { ...i, ...changedFields(existing, data) } : i)))
    else updateDay(day.day, (items) => [...items, { id: newId(), type: 'transport', ...data }])
    setEditingTransport(null)
  }

  const save = (data, targetDay) => {
    const existing = editing.item
    // Only the fields changed in the form – so a change made meanwhile on the
    // other phone (e.g. Visited ticked) is not overwritten by the old value.
    const changes = existing ? changedFields(existing, data) : null
    if (existing && targetDay === day.day) {
      // edit in place
      updateDay(day.day, (items) => items.map((i) => (i.id === existing.id ? { ...i, ...changes } : i)))
    } else {
      setItinerary((prev) => {
        const latest = existing && prev.find((d) => d.day === day.day)?.items.find((i) => i.id === existing.id)
        const item = existing ? { ...(latest || existing), ...changes } : { id: newId(), visited: false, ...data }
        return prev.map((d) => {
          let items = d.items
          if (existing && d.day === day.day) items = items.filter((i) => i.id !== existing.id) // moved to other day
          if (d.day === targetDay) items = [...items, item]
          return { ...d, items }
        })
      })
      if (targetDay !== day.day) setSelectedDay(targetDay)
    }
    setEditing(null)
  }

  const saveTitle = (title) => {
    setItinerary((prev) => prev.map((d) => (d.day === day.day ? { ...d, title } : d)))
    setEditingTitle(false)
  }

  return (
    <div>
      {/* Day selector */}
      <div className="mb-4 grid grid-cols-5 gap-1.5">
        {itinerary.map((d) => {
          const active = d.day === day.day
          const date = addDays(TRIP.startDate, d.day - 1)
          return (
            <button
              key={d.day}
              type="button"
              onClick={() => setSelectedDay(d.day)}
              className={`rounded-xl border px-1 py-2 text-center transition-colors ${
                active ? 'border-navy-900 bg-navy-900 text-white' : 'border-slate-200 bg-white text-navy-900 hover:border-slate-300'
              }`}
            >
              <span className="block text-sm font-bold">Day {d.day}</span>
              <span className={`block text-[11px] ${active ? 'text-slate-300' : 'text-slate-500'}`}>{formatDate(date, false).replace(' 2027', '')}</span>
            </button>
          )
        })}
      </div>

      <Card className="mb-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500">{formatDate(addDays(TRIP.startDate, day.day - 1))}</p>
            <h2 className="text-lg font-bold">
              Day {day.day}
              {day.title ? <span className="font-semibold text-slate-600"> · {day.title}</span> : null}
            </h2>
          </div>
          <IconButton label="Edit day theme" onClick={() => setEditingTitle(true)}>
            <Pencil size={16} />
          </IconButton>
        </div>
        <div className="mt-3 flex items-center gap-3">
          <ProgressBar value={places.length ? (done / places.length) * 100 : 0} />
          <span className="shrink-0 text-xs text-slate-500">
            {done}/{places.length} visited
          </span>
        </div>
      </Card>

      {day.items.length === 0 ? (
        <Card className="py-8 text-center text-sm text-slate-500">No activities for Day {day.day} yet.</Card>
      ) : (
        <div className="relative">
          {/* vertical timeline line */}
          <div className="absolute bottom-6 left-[13px] top-6 w-0.5 bg-slate-200" aria-hidden="true" />
          <SortableList
            items={day.items}
            onReorder={reorder}
            className="space-y-4"
            gap={16}
            renderItem={(item, { handleProps }) =>
              isTransport(item) ? (
                <TransportCard
                  item={item}
                  handleProps={handleProps}
                  onEdit={() => setEditingTransport({ item })}
                  onDuplicate={() => duplicate(item)}
                  onDelete={() => remove(item)}
                />
              ) : (
                <ActivityCard
                  item={item}
                  handleProps={handleProps}
                  onToggle={() => toggle(item.id)}
                  onEdit={() => setEditing({ item })}
                  onDuplicate={() => duplicate(item)}
                  onDelete={() => remove(item)}
                />
              )
            }
          />
        </div>
      )}

      <div className="mt-5 space-y-2">
        <Button className="w-full py-3" onClick={() => setEditing({})}>
          <Plus size={18} /> Add destination to Day {day.day}
        </Button>
        <Button variant="secondary" className="w-full py-3" onClick={() => setEditingTransport({})}>
          <Bus size={18} /> Add transportation
        </Button>
        {day.items.length > 1 && <p className="pt-1 text-center text-xs text-slate-500">Drag ⠿ to move transport between places.</p>}
      </div>

      <Button variant="secondary" className="mt-6 w-full py-3" onClick={() => setPrinting(true)}>
        <Printer size={18} /> Print / Save as PDF (all 5 days)
      </Button>

      {printing && (
        <Sheet title="Print itinerary" onClose={() => setPrinting(false)}>
          <PrintForm itinerary={itinerary} travellers={travellers} setTravellers={setTravellers} info={info} onOpenInfo={onOpenInfo} onClose={() => setPrinting(false)} />
        </Sheet>
      )}

      {editing && (
        <Sheet title={editing.item ? 'Edit destination' : `Add destination`} onClose={() => setEditing(null)}>
          <ActivityForm initial={editing.item} initialDay={day.day} onSave={save} onCancel={() => setEditing(null)} />
        </Sheet>
      )}
      {editingTransport && (
        <Sheet title={editingTransport.item ? 'Edit transportation' : 'Add transportation'} onClose={() => setEditingTransport(null)}>
          <TransportForm initial={editingTransport.item} onSave={saveTransport} onCancel={() => setEditingTransport(null)} />
        </Sheet>
      )}
      {editingTitle && (
        <Sheet title={`Day ${day.day} theme`} onClose={() => setEditingTitle(false)}>
          <DayTitleForm initial={day.title || ''} onSave={saveTitle} onCancel={() => setEditingTitle(false)} />
        </Sheet>
      )}
    </div>
  )
}
