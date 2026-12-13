import { useState } from 'react'
import { Bus, TrainFront, TrainFrontTunnel, Footprints, CarTaxiFront, Ship, Plus, Pencil, Trash2, Ticket, ArrowRight, X, StickyNote } from 'lucide-react'
import { TRANSPORT_MODES } from '../lib/transport.js'
import { CURRENCIES, formatMoney } from '../lib/format.js'
import { newId } from '../lib/storage.js'
import SortableList, { DragHandle, moveItem } from './Sortable.jsx'
import { Card, Button, IconButton, Field, Segmented, inputClass } from './ui.jsx'

const MODE_ICONS = { Subway: TrainFrontTunnel, Bus: Bus, Train: TrainFront, Walk: Footprints, Taxi: CarTaxiFront, Ferry: Ship }

export function ModeIcon({ mode, size = 16, className = '' }) {
  const Icon = MODE_ICONS[mode] || Bus
  return <Icon size={size} className={className} />
}

function emptyLeg(prev) {
  // A new ride starts where the previous one ended (a transfer)
  return { id: newId(), mode: prev?.mode || 'Subway', from: prev?.to || '', to: '' }
}

export function TransportForm({ initial, onSave, onCancel }) {
  const [legs, setLegs] = useState(() => (initial?.legs?.length ? initial.legs.map((l) => ({ ...l })) : [emptyLeg()]))
  const [fee, setFee] = useState({
    amount: initial?.fee?.amount ? String(initial.fee.amount) : '',
    currency: initial?.fee?.currency || 'KRW',
  })
  const [notes, setNotes] = useState(initial?.notes || '')

  const setLeg = (id, patch) => setLegs((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)))
  const filled = legs.filter((l) => l.from.trim() || l.to.trim())

  const submit = (e) => {
    e.preventDefault()
    if (filled.length === 0) return
    const amount = parseFloat(fee.amount)
    onSave({
      legs: filled.map((l) => ({ ...l, from: l.from.trim(), to: l.to.trim() })),
      fee:
        amount > 0
          ? { amount: fee.currency === 'KRW' ? Math.round(amount) : Math.round(amount * 100) / 100, currency: fee.currency, category: 'Transport' }
          : null,
      notes: notes.trim(),
    })
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <p className="text-xs text-slate-500">Add each ride. For transfers, add another ride. Drag ⠿ to change the order.</p>

      <SortableList
        items={legs}
        onReorder={(from, to) => setLegs((prev) => moveItem(prev, from, to))}
        className="space-y-3"
        gap={12}
        autoScroll={false}
        renderItem={(leg, { handleProps }) => {
          const n = legs.indexOf(leg) + 1
          return (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
              <div className="mb-2 flex items-center gap-1">
                <DragHandle label={`Drag ride ${n} to reorder`} {...handleProps} className="-ml-1" />
                <p className="flex-1 text-sm font-bold">Ride {n}</p>
                {legs.length > 1 && (
                  <IconButton label={`Remove ride ${n}`} onClick={() => setLegs((prev) => prev.filter((l) => l.id !== leg.id))} className="text-slate-400 hover:text-red-600">
                    <X size={18} />
                  </IconButton>
                )}
              </div>
              <Segmented
                label={`Ride ${n} transport type`}
                options={TRANSPORT_MODES.map((m) => ({ value: m, label: m }))}
                value={leg.mode}
                onChange={(mode) => setLeg(leg.id, { mode })}
                className="mb-2 w-full"
                grid
              />
              <div className="space-y-2">
                <Field label="From (place / station)">
                  <input className={inputClass} value={leg.from} onChange={(e) => setLeg(leg.id, { from: e.target.value })} placeholder="e.g. Myeongdong Station" />
                </Field>
                <Field label="To (place / station)">
                  <input className={inputClass} value={leg.to} onChange={(e) => setLeg(leg.id, { to: e.target.value })} placeholder="e.g. Anguk Station" />
                </Field>
              </div>
            </div>
          )
        }}
      />

      <Button variant="secondary" className="w-full" onClick={() => setLegs((prev) => [...prev, emptyLeg(prev[prev.length - 1])])}>
        <Plus size={16} /> Add another ride (transfer)
      </Button>

      <div className="space-y-2 rounded-2xl bg-slate-50 p-3">
        <p className="text-xs font-semibold text-slate-600">
          Transport fee <span className="font-normal text-slate-500">(optional – total for all rides)</span>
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
            placeholder={fee.currency === 'KRW' ? 'e.g. 1500' : 'e.g. 5.00'}
            aria-label={`Transport fee amount (${CURRENCIES[fee.currency].symbol})`}
          />
          <Segmented
            label="Transport fee currency"
            options={[
              { value: 'KRW', label: '₩ KRW' },
              { value: 'MYR', label: 'RM' },
            ]}
            value={fee.currency}
            onChange={(currency) => setFee({ ...fee, currency })}
          />
        </div>
        <p className="text-xs text-slate-500">Added to your Budget as a Transport fee.</p>
      </div>

      <Field label="Notes (optional)">
        <textarea className={inputClass} rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Exit number, ticket info, timing…" />
      </Field>

      <div className="grid grid-cols-2 gap-3 pt-2">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={filled.length === 0}>
          Save
        </Button>
      </div>
    </form>
  )
}

// Compact card shown in the day timeline between places.
export function TransportCard({ item, handleProps, onEdit, onDelete }) {
  const legs = item.legs || []
  return (
    <div className="relative pl-9">
      {/* timeline icon */}
      <div aria-hidden="true" className="absolute left-0 top-3 z-10 flex h-7 w-7 items-center justify-center rounded-full border-2 border-sky-200 bg-sky-50 text-sky-700">
        <ModeIcon mode={legs[0]?.mode} size={14} />
      </div>

      <Card className="border-sky-100 bg-sky-50! py-3">
        <div className="flex items-center gap-1">
          <p className="flex-1 text-xs font-semibold uppercase tracking-wider text-sky-700">Transport</p>
          <div className="-mr-2 -my-1 flex shrink-0 items-center">
            <IconButton label="Edit transport" onClick={onEdit}>
              <Pencil size={15} />
            </IconButton>
            <IconButton label="Delete transport" onClick={onDelete} className="text-red-500 hover:bg-red-50 hover:text-red-600">
              <Trash2 size={15} />
            </IconButton>
            <DragHandle label="Drag transport to reorder" {...handleProps} />
          </div>
        </div>
        <ol className="mt-1 space-y-1.5">
          {legs.map((leg, i) => (
            <li key={leg.id || i} className="flex items-start gap-2 text-sm">
              <span className="mt-0.5 inline-flex w-[4.75rem] shrink-0 items-center gap-1 rounded-md bg-white px-1.5 py-0.5 text-xs font-semibold text-sky-800 ring-1 ring-sky-100">
                <ModeIcon mode={leg.mode} size={12} /> {leg.mode}
              </span>
              <span className="min-w-0 break-words">
                {leg.from || '…'} <ArrowRight size={12} className="inline align-[-1px] text-slate-400" /> {leg.to || '…'}
              </span>
            </li>
          ))}
        </ol>
        {item.fee && Number(item.fee.amount) > 0 && (
          <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1 text-sm font-semibold text-sky-800 ring-1 ring-sky-100">
            <Ticket size={14} /> {formatMoney(item.fee.amount, item.fee.currency)}
            <span className="font-normal text-sky-700">· Transport fee</span>
          </p>
        )}
        {item.notes && (
          <p className="mt-2 flex items-start gap-1.5 text-sm text-slate-600">
            <StickyNote size={14} className="mt-0.5 shrink-0 text-sky-700" /> <span className="min-w-0 whitespace-pre-wrap break-words">{item.notes}</span>
          </p>
        )}
      </Card>
    </div>
  )
}
