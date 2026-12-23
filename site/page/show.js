// The show: apps and designs one after another, full screen, each of them live. It goes on by itself until somebody touches anything.
import { Glass, hear } from './live.js'
import { $, BASE, calm, copy } from './site.js'
const list = await fetch(new URL('show.json', BASE)).then(r => r.json()), stage = $('#stage'), LONG = 7000
let at = Math.max(0, Math.min(list.length - 1, (+new URLSearchParams(location.search).get('at') || 1) - 1)), going = !calm.matches, timer, turn = 0
const bar = stage.appendChild(Object.assign(document.createElement('i'), { className: 'load' })); hear(({ came, whole, broken }) => { if (whole) bar.style.setProperty('--got', Math.min(1, came / whole).toFixed(3)); if (broken) $('.now span').textContent = 'Vampi could not start in this browser.' })

// Two screens of each sort: one is looked at while the next gets ready behind it.
const screens = new Map()
function screen(x, n) {
  const sort = `${x.style ? 'in' : 'alone'}${n}`
  if (!screens.has(sort)) { const host = stage.insertBefore(Object.assign(document.createElement('div'), { className: 'glass' }), bar), start = does(x); screens.set(sort, { host, g: new Glass(host, { world: `show-${sort}`, make: { alone: !x.style }, prepare: !!x.style && !x.app, start, title: 'Vampi, live' }), fresh: true }) }
  return screens.get(sort)
}
const does = x => [...(x.style ? [{ style: x.style }] : []), { open: x.app ? `apps/${x.app}` : 'home' }], where = x => x.app ? `apps/${x.app}` : 'screens/home', n = i => (i + list.length) % list.length
const ready = new Map()
function prepare(i) {
  if (!ready.has(i)) ready.set(i, (async () => { const x = list[i], s = screen(x, i % 2); if (!s.fresh) await s.g.act(does(x)); s.fresh = false; s.of = i; await s.g.show(where(x), x.style); return s })())
  return ready.get(i)
}
async function show(i) {
  const mine = ++turn; at = n(i); clearTimeout(timer)
  const x = list[at]; $('.now b').textContent = x.title; $('.now span').textContent = x.about; $('[data-do=show-copy]').textContent = x.app && x.style ? 'Copy both' : x.app ? 'Copy page' : 'Copy style'; delete $('[data-do=show-copy]').dataset.words
  history.replaceState(null, '', `?at=${at + 1}`); document.title = `${x.title} · Vampi, as a show`
  const s = await prepare(at); if (mine !== turn) return
  bar.hidden = true
  for (const o of screens.values()) for (const c of ['now', 'on']) o.host.classList.toggle(c, o === s)
  ready.clear()
  // The next one gets ready once this one has come to rest, unless it would need the same screen.
  setTimeout(() => { if (mine === turn && screen(list[n(at + 1)], n(at + 1) % 2) !== s) prepare(n(at + 1)).catch(() => {}) }, 900)
  if (going) timer = setTimeout(() => show(at + 1), LONG)
}
const play = on => { going = on; const b = $('[data-do=show-play]'); b.textContent = on ? 'Pause' : 'Play'; b.setAttribute('aria-pressed', on); clearTimeout(timer); if (on) timer = setTimeout(() => show(at + 1), 1200) }
const take = () => { play(false); const x = list[at]; copy([x.app && `page/${x.app}`, x.style && `style/${x.style}`].filter(Boolean).join(' '), $('[data-do=show-copy]')) }
document.addEventListener('click', e => { const d = e.target.closest('[data-do]')?.dataset.do; if (d === 'show-on') { play(false); show(at + 1) } if (d === 'show-back') { play(false); show(at - 1) } if (d === 'show-play') play(!going); if (d === 'show-copy') take() })
document.addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === 'ArrowRight') { play(false); show(at + 1) } else if (e.key === 'ArrowLeft') { play(false); show(at - 1) } else if (e.key === 'c') take(); else if (e.key === ' ' && !e.target.closest('button, a')) play(!going); else return; e.preventDefault() })
// A press anywhere in the app stops the show there. A swipe on the bar goes on.
addEventListener('blur', () => { if (document.activeElement?.tagName === 'IFRAME') play(false) })
let x0; const low = $('.bar'); low.addEventListener('pointerdown', e => { x0 = e.clientX }); low.addEventListener('pointerup', e => { const d = e.clientX - x0; if (Math.abs(d) > 50) { play(false); show(at + (d < 0 ? 1 : -1)) } })
if (!going) play(false)
show(at)
