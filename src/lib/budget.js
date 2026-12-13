import { TRIP } from '../data/trip.js'
import { addDays } from './format.js'
import { isTransport, transportSummary, TRANSPORT_MODES } from './transport.js'

// The mode a transport fee is counted under: its only mode, or 'Mixed' when
// the card has rides of different modes (the fee is one total for all rides).
export const MIXED = 'Mixed'
export function transportMode(item) {
  const modes = [...new Set((item.legs || []).map((l) => l.mode).filter(Boolean))]
  return modes.length === 1 ? modes[0] : MIXED
}

// Fees entered on itinerary items (places and transport), shaped like expenses.
// They are not stored separately: they always come from the itinerary,
// so editing or deleting the item updates the budget automatically.
// kind: 'place' (entrance/food fee) or 'transport' (transport fee)
export function itineraryFees(itinerary) {
  return itinerary.flatMap((d) =>
    d.items
      .filter((item) => item.fee && Number(item.fee.amount) > 0)
      .map((item) => {
        const transport = isTransport(item)
        return {
          id: `fee-${item.id}`,
          name: transport ? transportSummary(item) : item.name,
          category: transport ? 'Transport' : item.fee.category || 'Attractions',
          amount: Number(item.fee.amount),
          currency: item.fee.currency || 'KRW',
          date: addDays(TRIP.startDate, d.day - 1),
          day: d.day,
          fromItinerary: true,
          kind: transport ? 'transport' : 'place',
          ...(transport && { mode: transportMode(item) }),
          createdAt: 0,
        }
      }),
  )
}

// Manual expenses + itinerary fees
export function allExpenses(expenses, itinerary) {
  return [...expenses, ...itineraryFees(itinerary)]
}

export function totalsByCurrency(list) {
  const totals = { KRW: 0, MYR: 0 }
  list.forEach((e) => {
    if (e.currency in totals) totals[e.currency] += Number(e.amount) || 0
  })
  return totals
}

// Split one currency's spending into: own expenses, place fees, transport fees
export function breakdown(list, currency) {
  const out = { manual: 0, place: 0, transport: 0 }
  list
    .filter((e) => e.currency === currency)
    .forEach((e) => {
      const key = e.fromItinerary ? e.kind : 'manual'
      out[key] += Number(e.amount) || 0
    })
  return out
}

// Transport fees of one currency per mode: [{ mode, total, count }], only
// modes that have fees, in the usual mode order with Mixed last.
export function transportByMode(list, currency) {
  const by = {}
  list
    .filter((e) => e.currency === currency && e.fromItinerary && e.kind === 'transport')
    .forEach((e) => {
      const m = (by[e.mode] ||= { mode: e.mode, total: 0, count: 0 })
      m.total += Number(e.amount) || 0
      m.count++
    })
  const order = [...TRANSPORT_MODES, MIXED]
  return Object.values(by).sort((a, b) => order.indexOf(a.mode) - order.indexOf(b.mode))
}
