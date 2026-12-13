import { useState } from 'react'
import { Plus, Pencil, Trash2, Receipt, Ticket, Bus } from 'lucide-react'
import { EXPENSE_CATEGORIES, TRIP } from '../data/trip.js'
import { CURRENCIES, formatMoney, formatDate, todayIso } from '../lib/format.js'
import { newId } from '../lib/storage.js'
import { allExpenses, totalsByCurrency, breakdown, transportByMode } from '../lib/budget.js'
import { changedFields } from '../lib/tripTree.js'
import { Card, Button, IconButton, Field, Sheet, Segmented, ProgressBar, inputClass } from '../components/ui.jsx'

const CURRENCY_OPTIONS = [
  { value: 'KRW', label: '₩ KRW' },
  { value: 'MYR', label: 'RM MYR' },
]

function defaultDate() {
  // During the trip default to today; otherwise default to the first trip day.
  const today = todayIso()
  return today >= TRIP.startDate && today <= TRIP.endDate ? today : TRIP.startDate
}

function ExpenseForm({ initial, defaultCurrency, onSave, onCancel }) {
  const [form, setForm] = useState(
    initial
      ? { ...initial, amount: String(initial.amount) }
      : { name: '', category: EXPENSE_CATEGORIES[0], amount: '', currency: defaultCurrency, date: defaultDate() },
  )
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })
  const amount = parseFloat(form.amount)
  const valid = form.name.trim() && amount > 0 && form.date

  const submit = (e) => {
    e.preventDefault()
    if (!valid) return
    const rounded = form.currency === 'KRW' ? Math.round(amount) : Math.round(amount * 100) / 100
    onSave({ ...form, name: form.name.trim(), amount: rounded })
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div>
        <span className="mb-1 block text-xs font-semibold text-slate-600">Currency</span>
        <Segmented
          label="Expense currency"
          options={CURRENCY_OPTIONS}
          value={form.currency}
          onChange={(currency) => setForm({ ...form, currency })}
          className="flex w-full"
        />
      </div>
      <Field label="Expense name *">
        <input className={inputClass} value={form.name} onChange={set('name')} placeholder="e.g. Lunch at Gwangjang Market" required autoFocus />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label={`Amount (${CURRENCIES[form.currency].symbol}) *`}>
          <input
            className={inputClass}
            type="number"
            inputMode="decimal"
            min="0"
            step={form.currency === 'KRW' ? '1' : '0.01'}
            value={form.amount}
            onChange={set('amount')}
            placeholder={form.currency === 'KRW' ? '15000' : '50.00'}
            required
          />
        </Field>
        <Field label="Category">
          <select className={inputClass} value={form.category} onChange={set('category')}>
            {EXPENSE_CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </Field>
      </div>
      <Field label="Date *">
        <input type="date" className={inputClass} value={form.date} onChange={set('date')} required />
      </Field>
      <div className="grid grid-cols-2 gap-3 pt-2">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={!valid}>
          Save
        </Button>
      </div>
    </form>
  )
}

function BudgetForm({ currency, initial, onSave, onCancel }) {
  const [value, setValue] = useState(initial ? String(initial) : '')
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onSave(Math.max(0, parseFloat(value) || 0))
      }}
      className="space-y-3"
    >
      <Field label={`Total budget in ${currency} (${CURRENCIES[currency].symbol})`} hint="Set 0 to remove the budget.">
        <input className={inputClass} type="number" inputMode="decimal" min="0" value={value} onChange={(e) => setValue(e.target.value)} autoFocus />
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

export default function Budget({ expenses, setExpenses, itinerary, onOpenDay, budgets, setBudgets, currency, setCurrency }) {
  const [editing, setEditing] = useState(null) // null | { expense? }
  const [editingBudget, setEditingBudget] = useState(false)
  const [transportTab, setTransportTab] = useState('All') // All | a mode | Mixed

  // Manual expenses + fees entered in the itinerary
  const everything = allExpenses(expenses, itinerary)
  const totals = totalsByCurrency(everything)
  const parts = breakdown(everything, currency)
  const modes = transportByMode(everything, currency)
  const tripCount = modes.reduce((n, m) => n + m.count, 0)
  const tab = modes.find((m) => m.mode === transportTab) || { mode: 'All', total: parts.transport, count: tripCount }

  const budget = Number(budgets[currency]) || 0
  const spent = totals[currency]
  const remaining = budget - spent
  const list = everything
    .filter((e) => e.currency === currency)
    .sort((a, b) => (a.date === b.date ? b.createdAt - a.createdAt : b.date.localeCompare(a.date)))

  const save = (data) => {
    if (editing.expense) {
      const changes = changedFields(editing.expense, data) // only what was edited
      setExpenses((prev) => prev.map((e) => (e.id === editing.expense.id ? { ...e, ...changes } : e)))
    } else {
      setExpenses((prev) => [...prev, { id: newId(), createdAt: Date.now(), ...data }])
    }
    // Show the list the expense was saved into
    if (data.currency !== currency) setCurrency(data.currency)
    setEditing(null)
  }

  const remove = (expense) => {
    if (window.confirm(`Delete "${expense.name}" (${formatMoney(expense.amount, expense.currency)})?`)) {
      setExpenses((prev) => prev.filter((e) => e.id !== expense.id))
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-slate-600">Show</p>
        <Segmented label="View currency" options={CURRENCY_OPTIONS} value={currency} onChange={setCurrency} />
      </div>

      {/* Separate totals – no conversion between currencies */}
      <div className="grid grid-cols-2 gap-3">
        {['KRW', 'MYR'].map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCurrency(c)}
            className={`rounded-2xl border p-4 text-left transition-colors ${
              c === currency ? 'border-emerald-500 bg-white ring-2 ring-emerald-500/20' : 'border-slate-200 bg-white hover:border-slate-300'
            }`}
          >
            <p className="text-xs font-medium text-slate-500">Total {c} expenses</p>
            <p className="mt-1 text-lg font-bold">{formatMoney(totals[c], c)}</p>
            <p className="text-xs text-slate-500">{(() => {
                const n = everything.filter((e) => e.currency === c).length
                return `${n} ${n === 1 ? 'item' : 'items'}`
              })()}</p>
          </button>
        ))}
      </div>

      <div className="rounded-2xl bg-navy-900 p-5 text-white shadow-md">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400">{CURRENCIES[currency].label} budget</p>
            <p className="mt-1 text-3xl font-extrabold">{budget > 0 ? formatMoney(budget, currency) : 'Not set'}</p>
          </div>
          <button
            type="button"
            onClick={() => setEditingBudget(true)}
            className="shrink-0 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold hover:bg-white/20"
          >
            {budget > 0 ? 'Edit' : 'Set budget'}
          </button>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <div>
            <p className="text-slate-300">Spent</p>
            <p className="font-bold">{formatMoney(spent, currency)}</p>
          </div>
          <div>
            <p className="text-slate-300">Remaining</p>
            <p className={`font-bold ${budget > 0 && remaining < 0 ? 'text-red-300' : ''}`}>
              {budget > 0 ? formatMoney(remaining, currency) : '—'}
            </p>
          </div>
        </div>
        {budget > 0 && <ProgressBar value={(spent / budget) * 100} className="mt-3 bg-white/15" />}
      </div>

      <Card>
        <p className="mb-2 text-xs font-medium text-slate-500">{currency} spending breakdown</p>
        <div className="space-y-2 text-sm">
          <div className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2">
              <Receipt size={15} className="text-slate-400" /> My expenses
            </span>
            <span className="font-semibold">{formatMoney(parts.manual, currency)}</span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2">
              <Ticket size={15} className="text-emerald-600" /> Place fees (Itinerary)
            </span>
            <span className="font-semibold">{formatMoney(parts.place, currency)}</span>
          </div>
          <div className="flex items-center justify-between gap-3 rounded-lg bg-sky-50 px-2 py-1.5 -mx-2">
            <span className="flex items-center gap-2 text-sky-900">
              <Bus size={15} className="text-sky-600" /> Transport fees (Itinerary)
            </span>
            <span className="font-semibold text-sky-900">{formatMoney(parts.transport, currency)}</span>
          </div>
          {modes.length > 0 && (
            <div className="-mx-2 rounded-lg border border-sky-100 px-2 py-2">
              <div role="tablist" aria-label="Transport fees by mode" className="flex flex-wrap gap-1.5">
                {['All', ...modes.map((m) => m.mode)].map((m) => {
                  const active = m === tab.mode
                  return (
                    <button
                      key={m}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setTransportTab(m)}
                      className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                        active ? 'bg-sky-600 text-white' : 'bg-sky-50 text-sky-800 hover:bg-sky-100'
                      }`}
                    >
                      {m}
                    </button>
                  )
                })}
              </div>
              <div className="mt-2 flex items-center justify-between gap-3 text-sm" role="tabpanel">
                <span className="text-slate-600">
                  {tab.mode === 'All' ? 'All transport' : tab.mode} · {tab.count} {tab.count === 1 ? 'trip' : 'trips'}
                </span>
                <span className="font-semibold text-sky-900">{formatMoney(tab.total, currency)}</span>
              </div>
              {tab.mode === 'Mixed' && <p className="mt-1 text-xs text-slate-500">Transport cards with more than one mode (one fee for all rides).</p>}
            </div>
          )}
        </div>
      </Card>

      <Button className="w-full py-3" onClick={() => setEditing({})}>
        <Plus size={18} /> Add expense
      </Button>

      <div>
        <h2 className="mb-2 font-bold">{currency} expenses</h2>
        {list.length === 0 ? (
          <Card className="flex flex-col items-center py-8 text-center text-sm text-slate-500">
            <Receipt size={28} className="mb-2 text-slate-300" />
            No {currency} expenses yet.
          </Card>
        ) : (
          <div className="space-y-2">
            {list.map((e) => (
              <Card key={e.id} className="flex items-center gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold leading-snug">{e.name}</p>
                  <p className="text-xs text-slate-500">
                    {e.category} · {formatDate(e.date)}
                  </p>
                  {e.fromItinerary && e.kind === 'transport' && (
                    <p className="mt-1 inline-flex items-center gap-1 rounded-md bg-sky-50 px-1.5 py-0.5 text-[11px] font-semibold text-sky-700">
                      <Bus size={11} /> Transport fee · Day {e.day}
                    </p>
                  )}
                  {e.fromItinerary && e.kind !== 'transport' && (
                    <p className="mt-1 inline-flex items-center gap-1 rounded-md bg-emerald-50 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                      <Ticket size={11} /> Fee from Itinerary · Day {e.day}
                    </p>
                  )}
                </div>
                <p className="shrink-0 font-bold">{formatMoney(e.amount, e.currency)}</p>
                {e.fromItinerary ? (
                  <Button variant="secondary" className="shrink-0 px-3 py-1.5 text-xs" onClick={() => onOpenDay(e.day)} aria-label={`Edit fee for ${e.name} in Itinerary`}>
                    Edit
                  </Button>
                ) : (
                <div className="flex shrink-0">
                  <IconButton label={`Edit ${e.name}`} onClick={() => setEditing({ expense: e })}>
                    <Pencil size={16} />
                  </IconButton>
                  <IconButton label={`Delete ${e.name}`} onClick={() => remove(e)} className="text-red-500 hover:bg-red-50 hover:text-red-600">
                    <Trash2 size={16} />
                  </IconButton>
                </div>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>

      {editing && (
        <Sheet title={editing.expense ? 'Edit expense' : 'Add expense'} onClose={() => setEditing(null)}>
          <ExpenseForm initial={editing.expense} defaultCurrency={currency} onSave={save} onCancel={() => setEditing(null)} />
        </Sheet>
      )}
      {editingBudget && (
        <Sheet title={`${currency} budget`} onClose={() => setEditingBudget(false)}>
          <BudgetForm
            currency={currency}
            initial={budget}
            onSave={(value) => {
              setBudgets((prev) => ({ ...prev, [currency]: value }))
              setEditingBudget(false)
            }}
            onCancel={() => setEditingBudget(false)}
          />
        </Sheet>
      )}
    </div>
  )
}
