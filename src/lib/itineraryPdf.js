// Builds the printable itinerary as a real PDF file, inside the browser.
// Pages are drawn on a canvas (so any font the phone has works, Korean too)
// and packed into a small PDF by hand – no library, nothing sent anywhere.
// Works where window.print() does not (Home Screen web app, in-app browsers).
import { TRIP } from '../data/trip.js'
import { addDays, formatTimeRange, parseDate } from './format.js'
import { isPlace } from './transport.js'

const LONG_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const LONG_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export const travellerList = (text) =>
  (text || '')
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean)

// Details of an "Important info" card (hotel, flights), if filled in.
export const infoDetails = (info, id) => (info.find((i) => i.id === id)?.details || '').trim()

const longDate = (iso) => {
  const d = parseDate(iso)
  return `${LONG_DAYS[d.getDay()]}, ${d.getDate()} ${LONG_MONTHS[d.getMonth()]} ${d.getFullYear()}`
}

// ---------- page geometry (A4 at 150 dpi) ----------
const PT = 150 / 72 // pixels per point
const PAGE_W_PT = 595.28
const PAGE_H_PT = 841.89
const W = Math.round(PAGE_W_PT * PT)
const H = Math.round(PAGE_H_PT * PT)
const MARGIN = 42 * PT // ~15 mm
const BOTTOM = H - MARGIN - 16 * PT // room for the page number
const CONTENT_W = W - 2 * MARGIN
const LABEL_W = 120 * PT // label / time column
const FAMILY = 'Inter, -apple-system, "Helvetica Neue", Arial, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif'
const font = (size, weight = 400) => `${weight} ${Math.round(size * PT)}px ${FAMILY}`

const BLACK = '#000000'
const GREY = '#c8c8c8'

// Split text into lines that fit `width` (keeps the user's own line breaks).
function wrap(ctx, text, width) {
  const lines = []
  for (const para of String(text).split('\n')) {
    let line = ''
    for (const word of para.split(/\s+/).filter(Boolean)) {
      const next = line ? `${line} ${word}` : word
      if (ctx.measureText(next).width <= width) line = next
      else {
        if (line) lines.push(line)
        // a single word longer than the line: break it
        let rest = word
        while (ctx.measureText(rest).width > width && rest.length > 1) {
          let i = rest.length - 1
          while (i > 1 && ctx.measureText(rest.slice(0, i)).width > width) i--
          lines.push(rest.slice(0, i))
          rest = rest.slice(i)
        }
        line = rest
      }
    }
    lines.push(line)
  }
  return lines
}

// ---------- blocks: { height, draw(ctx, y) } ----------

function headerBlock(ctx, names, details) {
  const start = parseDate(TRIP.startDate)
  const end = parseDate(TRIP.endDate)
  const nights = Math.round((end - start) / 86400000)
  const dates = `${start.getDate()} – ${end.getDate()} ${LONG_MONTHS[end.getMonth()]} ${end.getFullYear()} · ${nights + 1} days, ${nights} nights`

  const rows = []
  if (names.length) rows.push(['Travellers', names.map((n, i) => `${i + 1}. ${n}`).join('\n')])
  for (const [label, text] of details) if (text) rows.push([label, text])
  ctx.font = font(10.5)
  const lineH = 14.5 * PT
  const measured = rows.map(([label, text]) => ({ label, lines: wrap(ctx, text, CONTENT_W - LABEL_W) }))
  const titleH = 9 * PT + 6 * PT + 22 * PT + 6 * PT + 13 * PT + 10 * PT
  const rowsH = measured.reduce((h, r) => h + r.lines.length * lineH + 6 * PT, 0)
  return {
    height: titleH + 14 * PT + rowsH,
    draw(c, y) {
      c.fillStyle = BLACK
      c.textBaseline = 'top'
      c.font = font(9, 700)
      c.fillText('T R A V E L   I T I N E R A R Y', MARGIN, y)
      y += 15 * PT
      c.font = font(21, 800)
      c.fillText('Seoul, South Korea', MARGIN, y)
      y += 28 * PT
      c.font = font(11)
      c.fillText(dates, MARGIN, y)
      y += 21 * PT
      c.fillRect(MARGIN, y, CONTENT_W, 2 * PT)
      y += 14 * PT
      for (const r of measured) {
        c.font = font(10.5, 700)
        c.fillText(r.label, MARGIN, y)
        c.font = font(10.5)
        r.lines.forEach((l, i) => c.fillText(l, MARGIN + LABEL_W, y + i * lineH))
        y += r.lines.length * lineH + 6 * PT
      }
    },
  }
}

// A day: heading + rows. Returned as parts so a day longer than a whole page
// can still be split (it never is otherwise).
function dayParts(ctx, day) {
  const heading = `Day ${day.day} · ${longDate(addDays(TRIP.startDate, day.day - 1))}`
  ctx.font = font(12, 700)
  const headW = ctx.measureText(heading).width
  ctx.font = font(12)
  const title = day.title ? ` — ${day.title}` : ''
  const titleFits = headW + ctx.measureText(title).width <= CONTENT_W
  const titleLines = title && !titleFits ? wrap(ctx, day.title, CONTENT_W) : []
  const headH = 16 * PT + titleLines.length * 16 * PT + 7 * PT

  const drawHead = (c, y, continued) => {
    c.fillStyle = BLACK
    c.textBaseline = 'top'
    c.font = font(12, 700)
    c.fillText(heading + (continued ? ' (continued)' : ''), MARGIN, y)
    c.font = font(12)
    if (title && titleFits && !continued) c.fillText(title, MARGIN + headW, y)
    if (!continued) titleLines.forEach((l, i) => c.fillText(l, MARGIN, y + (i + 1) * 16 * PT))
    const lineY = y + 16 * PT + (continued ? 0 : titleLines.length * 16 * PT) + 3 * PT
    c.fillRect(MARGIN, lineY, CONTENT_W, 1.2 * PT)
  }

  const places = day.items.filter(isPlace)
  ctx.font = font(10.5, 500)
  const lineH = 13.5 * PT
  const rows = (places.length ? places : [null]).map((p) => {
    const lines = p ? wrap(ctx, p.name, CONTENT_W - LABEL_W) : ['Free day']
    const time = p ? formatTimeRange(p.time, p.endTime) || '—' : ''
    return {
      height: lines.length * lineH + 8 * PT,
      draw(c, y) {
        c.fillStyle = BLACK
        c.textBaseline = 'top'
        c.font = font(10.5)
        c.fillText(time, MARGIN, y + 4 * PT)
        c.font = p ? font(10.5, 500) : `italic ${font(10.5)}`
        lines.forEach((l, i) => c.fillText(l, MARGIN + LABEL_W, y + 4 * PT + i * lineH))
        c.fillStyle = GREY
        c.fillRect(MARGIN, y + lines.length * lineH + 7.5 * PT, CONTENT_W, 0.8 * PT)
      },
    }
  })
  return { headH, drawHead, rows, height: headH + rows.reduce((h, r) => h + r.height, 0) }
}

// Put blocks on pages. A day moves to the next page if it does not fit;
// it is split only if it is longer than a whole page.
function paginate(ctx, header, days) {
  const GAP = 16 * PT
  const pages = [{ items: [], days: [] }]
  let y = MARGIN
  const page = () => pages[pages.length - 1]
  const newPage = () => {
    pages.push({ items: [], days: [] })
    y = MARGIN
  }
  page().items.push({ y, draw: header.draw })
  y += header.height + GAP

  for (const d of days) {
    const parts = dayParts(ctx, d)
    if (y + parts.height > BOTTOM && y > MARGIN) newPage()
    let continued = false
    let i = 0
    while (i < parts.rows.length) {
      const headY = y
      const cont = continued
      page().items.push({ y: headY, draw: (c, yy) => parts.drawHead(c, yy, cont) })
      if (!page().days.includes(d.day)) page().days.push(d.day)
      y += parts.headH
      // at least one row per page, then as many as fit
      do {
        const row = parts.rows[i]
        page().items.push({ y, draw: row.draw })
        y += row.height
        i++
      } while (i < parts.rows.length && y + parts.rows[i].height <= BOTTOM)
      if (i < parts.rows.length) {
        newPage()
        continued = true
      }
    }
    y += GAP
  }
  return pages
}

async function canvasToJpeg(canvas) {
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.92))
  return new Uint8Array(await blob.arrayBuffer())
}

// Minimal PDF: one full-page JPEG per page.
function makePdf(images) {
  const enc = new TextEncoder()
  const chunks = []
  let length = 0
  const offsets = []
  const push = (data) => {
    const bytes = typeof data === 'string' ? enc.encode(data) : data
    chunks.push(bytes)
    length += bytes.length
  }
  const obj = (id, write) => {
    offsets[id] = length
    push(`${id} 0 obj\n`)
    write()
    push('\nendobj\n')
  }
  push('%PDF-1.4\n')
  push(new Uint8Array([37, 226, 227, 207, 211, 10])) // binary marker

  const pageIds = images.map((_, i) => 4 + i * 3)
  obj(1, () => push('<< /Type /Catalog /Pages 2 0 R >>'))
  obj(2, () => push(`<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${images.length} >>`))
  obj(3, () => push('<< /Title (KOREA 2027 - Travel Itinerary) /Producer (KOREA 2027) >>'))
  images.forEach((img, i) => {
    const p = pageIds[i]
    const content = `q ${PAGE_W_PT} 0 0 ${PAGE_H_PT} 0 0 cm /Im0 Do Q`
    obj(p, () =>
      push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W_PT} ${PAGE_H_PT}] /Resources << /XObject << /Im0 ${p + 2} 0 R >> >> /Contents ${p + 1} 0 R >>`),
    )
    obj(p + 1, () => {
      push(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`)
    })
    obj(p + 2, () => {
      push(`<< /Type /XObject /Subtype /Image /Width ${W} /Height ${H} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${img.length} >>\nstream\n`)
      push(img)
      push('\nendstream')
    })
  })
  const count = 4 + images.length * 3
  const xref = length
  push(`xref\n0 ${count}\n0000000000 65535 f \n`)
  for (let id = 1; id < count; id++) push(`${String(offsets[id]).padStart(10, '0')} 00000 n \n`)
  push(`trailer\n<< /Size ${count} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${xref}\n%%EOF\n`)
  return new Blob(chunks, { type: 'application/pdf' })
}

// Returns { blob, pages: [[day numbers on page 1], …] }
export async function buildItineraryPdf({ itinerary, info, travellers }) {
  try {
    await Promise.all([font(10.5), font(10.5, 500), font(10.5, 700), font(12, 700), font(21, 800)].map((f) => document.fonts.load(f)))
  } catch {
    // fonts not loaded: the phone's own font is used
  }
  const ctx = document.createElement('canvas').getContext('2d')
  const header = headerBlock(ctx, travellerList(travellers), [
    ['Accommodation', infoDetails(info, 'info-hotel')],
    ['Arrival flight', infoDetails(info, 'info-flight-out')],
    ['Departure flight', infoDetails(info, 'info-flight-back')],
  ])
  const pages = paginate(ctx, header, itinerary)

  const images = []
  for (const [n, page] of pages.entries()) {
    const canvas = document.createElement('canvas')
    canvas.width = W
    canvas.height = H
    const c = canvas.getContext('2d')
    c.fillStyle = '#ffffff'
    c.fillRect(0, 0, W, H)
    for (const item of page.items) item.draw(c, item.y)
    c.fillStyle = '#555555'
    c.font = font(8.5)
    c.textBaseline = 'top'
    const label = `Page ${n + 1} of ${pages.length}`
    c.fillText(label, W - MARGIN - c.measureText(label).width, H - MARGIN)
    images.push(await canvasToJpeg(canvas))
    canvas.width = canvas.height = 0 // free memory (iPhone)
  }
  return { blob: makePdf(images), pages: pages.map((p) => p.days) }
}
