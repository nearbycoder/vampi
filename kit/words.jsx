// Words the screens say about time and names. Import them: `import { ago } from 'kit/words'`.

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const start = ms => { const d = new Date(ms); return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() }

// How many days before today a moment was: 0 is today.
export const daysAgo = ms => Math.round((start(now()) - start(ms)) / 864e5)
export const clock = ms => { const d = new Date(ms); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` }
export const date = ms => { const d = new Date(ms), year = d.getFullYear(); return `${d.getDate()} ${MONTHS[d.getMonth()]}${year === new Date(now()).getFullYear() ? '' : ' ' + year}` }

// `now`, `5 min`, `3 h`, `Yesterday`, `Friday`, `4 Dec`
export function ago(ms) {
  if (!ms) return ''
  const minutes = Math.floor((now() - ms) / 60000), days = daysAgo(ms)
  if (minutes < 1) return 'now'
  if (minutes < 60) return `${minutes} min`
  if (days < 1) return `${Math.floor(minutes / 60)} h`
  if (days === 1) return 'Yesterday'
  return days < 7 ? DAYS[new Date(ms).getDay()] : date(ms)
}
// What stands after a title on the same line. On a phone it is left out where only a letter or two of it would show; `taken`: what else is on the line.
export function beside(s, title, more, taken = 100) {
  if (!more || !screen.narrow) return more ?? ''
  const wide = ['mono', 'type', 'pixel', 'terminal'].includes(s.fonts.body) ? 0.62 : 0.54
  return screen.width - taken - String(title).length * s.sizes.md * wide < Math.min(more.length, 12) * s.sizes.sm * wide ? '' : more
}
export const thousands = n => String(n).replace(/\B(?=(\d{3})+$)/g, ',')
export const count = (n, one, many = one + 's') => `${thousands(n)} ${n === 1 ? one : many}`
// `screens/home`, `pages/home` and `home` are the same page.
export const idOf = path => String(path ?? '').replace(/^(screens|pages)\//, '')

const BYTE_UNITS = ['B', 'KB', 'MB', 'GB', 'TB', 'PB']

// Human-readable byte counts: `0 B`, `512 B`, `1.5 KB`, `2.4 MB`, `-1 KB`.
export function fmtBytes(n) {
  const v = Number(n)
  if (!Number.isFinite(v) || v === 0) return '0 B'
  const sign = v < 0 ? '-' : ''
  let abs = Math.abs(v), unit = 0
  while (abs >= 1024 && unit < BYTE_UNITS.length - 1) { abs /= 1024; unit++ }
  if (unit === 0) return `${sign}${Math.round(abs)} B`
  const shown = abs >= 100 ? String(Math.round(abs)) : String(Number(abs.toFixed(1)))
  return `${sign}${shown} ${BYTE_UNITS[unit]}`
}

// Human-readable durations from milliseconds: `0 ms`, `450 ms`, `1.5 s`, `2m 15s`, `1h 30m`, `3d 4h`.
export function fmtDuration(ms) {
  const v = Number(ms)
  if (!Number.isFinite(v) || v === 0) return '0 ms'
  const sign = v < 0 ? '-' : ''
  const abs = Math.abs(v)
  if (abs < 1000) return `${sign}${Math.round(abs)} ms`
  if (abs < 60_000) return `${sign}${Number((abs / 1000).toFixed(1))} s`
  if (abs < 3_600_000) {
    const m = Math.floor(abs / 60_000), s = Math.floor((abs % 60_000) / 1000)
    return s ? `${sign}${m}m ${s}s` : `${sign}${m}m`
  }
  if (abs < 86_400_000) {
    const h = Math.floor(abs / 3_600_000), m = Math.floor((abs % 3_600_000) / 60_000)
    return m ? `${sign}${h}h ${m}m` : `${sign}${h}h`
  }
  const d = Math.floor(abs / 86_400_000), h = Math.floor((abs % 86_400_000) / 3_600_000)
  return h ? `${sign}${d}d ${h}h` : `${sign}${d}d`
}

// Crisp number formatting with thousands grouping (or compact K/M/B/T via `{ compact: true }`).
export function fmtNumber(n, opts) {
  const v = Number(n)
  if (!Number.isFinite(v)) return '0'
  const num = v === 0 ? 0 : v
  const sign = num < 0 ? '-' : ''
  const abs = Math.abs(num)
  if (opts === true || opts?.compact) {
    if (abs >= 1e12) return `${sign}${Number((abs / 1e12).toFixed(1))}T`
    if (abs >= 1e9) return `${sign}${Number((abs / 1e9).toFixed(1))}B`
    if (abs >= 1e6) return `${sign}${Number((abs / 1e6).toFixed(1))}M`
    if (abs >= 1e3) return `${sign}${Number((abs / 1e3).toFixed(1))}K`
  }
  const decimals = typeof opts === 'number' ? opts : opts?.decimals
  const fixed = decimals !== undefined && Number.isFinite(Number(decimals))
    ? abs.toFixed(Math.max(0, Math.min(20, Math.trunc(Number(decimals)))))
    : String(abs)
  if (fixed.includes('e') || fixed.includes('E')) return sign + fixed
  const [intPart, fracPart] = fixed.split('.')
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return fracPart !== undefined ? `${sign}${grouped}.${fracPart}` : `${sign}${grouped}`
}

// Singular/plural count phrase: `plural(1, 'track')` -> `'1 track'`, `plural(0, 'track')` -> `'0 tracks'`.
export function plural(n, one, many) {
  const v = Number(n)
  const safe = Number.isFinite(v) ? (v === 0 ? 0 : v) : 0
  const label = Math.abs(safe) === 1 ? one : (many ?? (one ? `${one}s` : ''))
  return label ? `${fmtNumber(safe)} ${label}` : fmtNumber(safe)
}

// Clean single-line truncation with ellipsis: `truncate('Hello world', 8)` -> `'Hello w…'`.
export function truncate(str, max = 80) {
  if (str === null || str === undefined) return ''
  const text = String(str)
  const limit = Number.isFinite(Number(max)) ? Math.floor(Number(max)) : 80
  if (limit <= 0) return ''
  if (text.length <= limit) return text
  if (limit === 1) return '…'
  return text.slice(0, limit - 1).trimEnd() + '…'
}
