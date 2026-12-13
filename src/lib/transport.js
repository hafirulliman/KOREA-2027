// Itinerary items are either places (default) or transport between places.
export const TRANSPORT_MODES = ['Subway', 'Bus', 'Train', 'Walk', 'Taxi', 'Ferry']

export const isTransport = (item) => item.type === 'transport'
export const isPlace = (item) => item.type !== 'transport'

// Short one-line description, e.g. "Subway + Bus: Myeongdong Stn → Bukchon"
export function transportSummary(item) {
  const legs = item.legs || []
  if (legs.length === 0) return 'Transport'
  const modes = [...new Set(legs.map((l) => l.mode))].join(' + ')
  const from = legs[0].from
  const to = legs[legs.length - 1].to
  return from || to ? `${modes}: ${from || '…'} → ${to || '…'}` : modes
}
