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
