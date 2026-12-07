export const CURRENCIES = {
  KRW: { code: 'KRW', symbol: '₩', label: 'Korean Won' },
  MYR: { code: 'MYR', symbol: 'RM', label: 'Malaysian Ringgit' },
}

export function formatMoney(amount, currency) {
  const n = Number(amount) || 0
  if (currency === 'KRW') {
    return '₩' + Math.round(n).toLocaleString('en-US')
  }
  return 'RM ' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

// 'YYYY-MM-DD' -> local Date (avoids timezone shifts)
export function parseDate(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function formatDate(iso, withWeekday = true) {
  if (!iso) return ''
  const d = parseDate(iso)
  const base = `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`
  return withWeekday ? `${WEEKDAYS[d.getDay()]}, ${base}` : base
}

export function todayIso() {
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function addDays(iso, days) {
  const d = parseDate(iso)
  d.setDate(d.getDate() + days)
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

// Whole days from today until the given date (negative if past)
export function daysUntil(iso) {
  const today = parseDate(todayIso())
  return Math.round((parseDate(iso) - today) / 86400000)
}

// '13:05' -> '1:05 PM' (12-hour clock)
export function formatTime12(hhmm) {
  if (!hhmm) return ''
  const [h, m] = hhmm.split(':').map(Number)
  if (Number.isNaN(h)) return hhmm
  const suffix = h >= 12 ? 'PM' : 'AM'
  const hour = h % 12 === 0 ? 12 : h % 12
  return `${hour}:${String(m || 0).padStart(2, '0')} ${suffix}`
}

export function formatTimeRange(start, end) {
  if (start && end) return `${formatTime12(start)} – ${formatTime12(end)}`
  return formatTime12(start || end)
}
