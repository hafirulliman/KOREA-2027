import { CalendarDays, Clock, MapPin, Navigation, ChevronRight, PartyPopper } from 'lucide-react'
import { TRIP } from '../data/trip.js'
import { formatDate, formatMoney, daysUntil, formatTimeRange } from '../lib/format.js'
import { naverMapUrl, placeQuery } from '../lib/naver.js'
import { allExpenses, totalsByCurrency } from '../lib/budget.js'
import { isPlace } from '../lib/transport.js'
import { Card, Button, LinkButton, ProgressBar } from '../components/ui.jsx'

function Countdown() {
  const toStart = daysUntil(TRIP.startDate)
  const toEnd = daysUntil(TRIP.endDate)
  let big, small
  if (toStart > 0) {
    big = toStart
    small = toStart === 1 ? 'day to go' : 'days to go'
  } else if (toEnd >= 0) {
    big = `Day ${1 - toStart}`
    small = 'of the trip – enjoy!'
  } else {
    big = 'Done'
    small = 'trip completed'
  }
  return (
    <div className="rounded-2xl bg-navy-900 p-5 text-white shadow-md">
      <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400">{TRIP.name}</p>
      <p className="mt-2">
        <span className="text-4xl font-extrabold">{big}</span>{' '}
        <span className="text-lg text-slate-300">{small}</span>
      </p>
      <p className="mt-2 flex items-center gap-2 text-sm text-slate-200">
        <CalendarDays size={16} className="text-emerald-400" />
        {formatDate(TRIP.startDate)} – {formatDate(TRIP.endDate)}
      </p>
    </div>
  )
}

function Stat({ label, value, sub }) {
  return (
    <Card>
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-bold">{value}</p>
      {sub && <p className="mt-0.5 text-xs text-slate-500">{sub}</p>}
    </Card>
  )
}

function MoneyRow({ currency, spent, budget }) {
  const pct = budget > 0 ? (spent / budget) * 100 : 0
  return (
    <div>
      <div className="flex items-baseline justify-between text-sm">
        <span className="font-semibold">{currency}</span>
        <span>
          <span className="font-bold">{formatMoney(spent, currency)}</span>
          <span className="text-slate-500"> / {budget > 0 ? formatMoney(budget, currency) : 'no budget set'}</span>
        </span>
      </div>
      {budget > 0 && <ProgressBar value={pct} className="mt-1.5" />}
    </div>
  )
}

export default function Home({ itinerary, expenses, budgets, onOpenDay, onGo }) {
  // Places only – transport between places is not a destination
  const all = itinerary.flatMap((d) => d.items.filter(isPlace).map((item) => ({ ...item, day: d.day, dayTitle: d.title })))
  const visited = all.filter((i) => i.visited).length
  const progress = all.length ? Math.round((visited / all.length) * 100) : 0
  const next = all.find((i) => !i.visited)

  const spent = totalsByCurrency(allExpenses(expenses, itinerary)) // includes itinerary fees

  return (
    <div className="space-y-3">
      <Countdown />

      <div className="grid grid-cols-2 gap-3">
        <Stat label="Destinations" value={all.length} sub={`${all.length - visited} upcoming`} />
        <Stat label="Visited" value={visited} sub={`of ${all.length} places`} />
      </div>

      <Card>
        <div className="mb-3 flex items-center justify-between">
          <p className="text-xs font-medium text-slate-500">Budget & spending</p>
          <button type="button" onClick={() => onGo('budget')} className="text-xs font-semibold text-emerald-600">
            Open budget
          </button>
        </div>
        <div className="space-y-3">
          <MoneyRow currency="KRW" spent={spent.KRW} budget={Number(budgets.KRW) || 0} />
          <MoneyRow currency="MYR" spent={spent.MYR} budget={Number(budgets.MYR) || 0} />
        </div>
      </Card>

      <Card>
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600">Up next</p>
        {next ? (
          <>
            <h3 className="mt-1 text-lg font-bold">{next.name}</h3>
            {next.koreanName && <p className="text-sm text-slate-500">{next.koreanName}</p>}
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600">
              <span>
                Day {next.day}
                {next.dayTitle && ` · ${next.dayTitle}`}
              </span>
              {(next.time || next.endTime) && (
                <span className="flex items-center gap-1">
                  <Clock size={14} /> {formatTimeRange(next.time, next.endTime)}
                </span>
              )}
            </div>
            {next.address && (
              <p className="mt-1 flex items-center gap-1 text-sm text-slate-600">
                <MapPin size={14} /> {next.address}
              </p>
            )}
            <div className="mt-4 grid grid-cols-2 gap-3">
              <LinkButton href={naverMapUrl(placeQuery(next))}>
                <Navigation size={16} /> Naver Map
              </LinkButton>
              <Button variant="secondary" onClick={() => onOpenDay(next.day)}>
                View day <ChevronRight size={16} />
              </Button>
            </div>
          </>
        ) : (
          <div className="mt-2 flex items-center gap-2 text-sm text-slate-600">
            <PartyPopper size={18} className="text-emerald-600" />
            {all.length ? 'All destinations visited!' : 'No activities yet – add some in Itinerary.'}
          </div>
        )}
      </Card>

      <Card>
        <h3 className="mb-3 font-bold">Trip progress</h3>
        <div className="mb-1 flex justify-between text-xs font-medium text-slate-600">
          <span>Overall</span>
          <span>{progress}%</span>
        </div>
        <ProgressBar value={progress} />
        <div className="mt-4 space-y-1">
          {itinerary.map((d) => {
            const places = d.items.filter(isPlace)
            const done = places.filter((i) => i.visited).length
            const total = places.length
            return (
              <button
                key={d.day}
                type="button"
                onClick={() => onOpenDay(d.day)}
                className="flex w-full items-center gap-3 rounded-lg py-2 text-left hover:bg-slate-50"
              >
                <span className="w-12 shrink-0 text-sm font-semibold">Day {d.day}</span>
                <ProgressBar value={total ? (done / total) * 100 : 0} className="flex-1" />
                <span className="w-10 shrink-0 text-right text-xs text-slate-500">{total ? `${done}/${total}` : '—'}</span>
              </button>
            )
          })}
        </div>
      </Card>
    </div>
  )
}
