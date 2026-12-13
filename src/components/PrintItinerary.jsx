import { createPortal } from 'react-dom'
import { TRIP } from '../data/trip.js'
import { addDays, formatTimeRange, parseDate } from '../lib/format.js'
import { isPlace } from '../lib/transport.js'

const LONG_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const LONG_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

const longDate = (iso) => {
  const d = parseDate(iso)
  return `${LONG_DAYS[d.getDay()]}, ${d.getDate()} ${LONG_MONTHS[d.getMonth()]} ${d.getFullYear()}`
}

export const travellerList = (text) =>
  (text || '')
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean)

// Details of an "Important info" card (hotel, flights), if filled in.
export const infoDetails = (info, id) => (info.find((i) => i.id === id)?.details || '').trim()

// The printed itinerary (A4). Hidden on screen; shown only when printing.
// Each day is kept together on one page; days share a page when they fit.
export default function PrintItinerary({ itinerary, info, travellers }) {
  const names = travellerList(travellers)
  const hotel = infoDetails(info, 'info-hotel')
  const flightOut = infoDetails(info, 'info-flight-out')
  const flightBack = infoDetails(info, 'info-flight-back')
  const start = parseDate(TRIP.startDate)
  const end = parseDate(TRIP.endDate)
  const nights = Math.round((end - start) / 86400000)

  // Rendered next to the app (not inside it), so it is the only thing printed.
  return createPortal(
    <div className="print-doc hidden text-[10.5pt] leading-snug text-black print:block">
      <header className="mb-5 border-b-2 border-black pb-3">
        <p className="text-[9pt] font-semibold uppercase tracking-[0.2em]">Travel Itinerary</p>
        <h1 className="mt-1 text-[20pt] font-extrabold leading-tight">Seoul, South Korea</h1>
        <p className="mt-1 text-[11pt]">
          {start.getDate()} – {end.getDate()} {LONG_MONTHS[end.getMonth()]} {end.getFullYear()} · {nights + 1} days, {nights} nights
        </p>
      </header>

      <section className="print-keep mb-5 grid grid-cols-[8.5rem_1fr] gap-x-4 gap-y-2">
        {names.length > 0 && (
          <>
            <p className="font-bold">Travellers</p>
            <ol className="list-decimal pl-5">
              {names.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ol>
          </>
        )}
        {hotel && (
          <>
            <p className="font-bold">Accommodation</p>
            <p className="whitespace-pre-wrap">{hotel}</p>
          </>
        )}
        {flightOut && (
          <>
            <p className="font-bold">Arrival flight</p>
            <p className="whitespace-pre-wrap">{flightOut}</p>
          </>
        )}
        {flightBack && (
          <>
            <p className="font-bold">Departure flight</p>
            <p className="whitespace-pre-wrap">{flightBack}</p>
          </>
        )}
      </section>

      {itinerary.map((d) => {
        const places = d.items.filter(isPlace)
        return (
          <section key={d.day} className="print-day mb-5" data-print-day={d.day}>
            <h2 className="border-b border-black pb-1 text-[12pt] font-bold">
              Day {d.day} · {longDate(addDays(TRIP.startDate, d.day - 1))}
              {d.title && <span className="font-normal"> — {d.title}</span>}
            </h2>
            {places.length === 0 ? (
              <p className="py-1.5 text-[10pt] italic">Free day</p>
            ) : (
              <div>
                {places.map((p) => (
                  <div key={p.id} className="grid grid-cols-[9.5rem_1fr] gap-x-4 border-b border-neutral-300 py-1.5">
                    <span className="tabular-nums">{formatTimeRange(p.time, p.endTime) || '—'}</span>
                    <span className="font-medium">{p.name}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        )
      })}
    </div>,
    document.body,
  )
}
