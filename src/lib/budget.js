import { TRIP } from '../data/trip.js'
import { addDays } from './format.js'
import { isTransport, transportSummary } from './transport.js'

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
