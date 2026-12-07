import { TRIP } from '../data/trip.js'
import { addDays } from './format.js'

// Fees entered on itinerary activities, shaped like expenses.
// They are not stored separately: they always come from the itinerary,
// so editing or deleting the activity updates the budget automatically.
export function itineraryFees(itinerary) {
  return itinerary.flatMap((d) =>
    d.items
      .filter((item) => item.fee && Number(item.fee.amount) > 0)
      .map((item) => ({
        id: `fee-${item.id}`,
        name: item.name,
        category: item.fee.category || 'Attractions',
        amount: Number(item.fee.amount),
        currency: item.fee.currency || 'KRW',
        date: addDays(TRIP.startDate, d.day - 1),
        day: d.day,
        fromItinerary: true,
        createdAt: 0,
      })),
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
