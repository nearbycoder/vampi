// Vampi itself in the first view: on a computer and on a phone, one server under both. It is fetched when somebody presses it.
import { Glass, answer, hear, tell } from './live.js'
import { $, $$, now, dressOf } from './site.js'
const runs = fetch(new URL('demo/runs.json', import.meta.url)).then(r => r.json()), glasses = new Map(), WORLD = () => `front${turn}`, open = () => $$('.first .frames .glass').filter(h => h.offsetWidth)
let turn = 0, style, busy = null, broke = false
const state = words => { const s = $('.asks .state'); if (s) s.textContent = words }

// How far it has come, on the lower edge of the screens.
const bars = () => $$('.first .frames .glass:not(.on)').map(h => $('.load', h) ?? h.appendChild(Object.assign(document.createElement('i'), { className: 'load' })))
hear(({ came, whole, broken }) => { if (whole) for (const b of bars()) b.style.setProperty('--got', Math.min(1, came / whole).toFixed(3)); if (broken) { broke = true; for (const h of open()) { h.classList.add('broken'); h.dataset.why = 'Vampi could not start in this browser. These are pictures of it.' } } })

const first = { home: [{ open: 'home' }], board: [{ open: 'board' }], 'day-in-144': [{ open: 'day-in-144' }], chat: [{ open: 'board' }] }
// A style somebody made here is written before it is worn, also into a world that begins again.
let own; const written = async () => { if (!own) return ''; const why = await write(...own); if (!why && style !== own[2]) style = own[2]; return why }
export async function dress(path, source) {
  const id = path.split('/')[1], had = own; own = [path, source, id]
  if (!glasses.size) { await start(); return '' }
  const why = await write(path, source); if (why) { own = had; return why }
  if (style !== id) { style = id; await main().act([{ style: id }]) }
  return ''
}
export async function undress(id) { own = null; if (glasses.size) await wear(id, true); else style = undefined }
let starting; export const start = pressed => starting ??= begin(pressed).finally(() => { starting = null })
async function begin(pressed) {
  style ??= dressOf(now().design)
  if (!glasses.size) await written()
  return Promise.all(open().map(h => {
    if (glasses.has(h)) return glasses.get(h).ready
    const phone = h.classList.contains('tall'), lead = !glasses.size
    const g = new Glass(h, { world: WORLD(), prepare: lead, start: [...(lead ? [{ style }] : []), ...first[now().scene]], title: phone ? 'Vampi, live, as on a phone' : 'Vampi, live, as on a computer', least: phone ? 0 : w => w < 700 ? 0 : 1180 })
    glasses.set(h, g)
    const page = first[now().scene][0].open
    g.ready = g.show(null, style).then(async ok => { if (ok && page !== 'home') { await g.act([{ open: page }]); await Promise.race([g.show(null, style), new Promise(f => setTimeout(f, 1500))]) } return ok }).then(ok => { if (ok && glasses.get(h) === g) { h.classList.add('on'); $('.load', h)?.remove(); if (h === pressed) g.use() } return ok })
    return g.ready
  }))
}
const main = () => glasses.get($('.far .glass')) ?? [...glasses.values()][0]

// A design for the live app. What was on the screens stays over them until the page changes with it.
export async function wear(id, quick) {
  style = id; own = null
  if (!glasses.size) return
  const on = [...glasses].filter(([h]) => h.classList.contains('on'))
  for (const [, g] of on) g.hold(moving)
  if (!quick) await Promise.all(on.map(([h, g]) => cover(h, g)))
  if (style !== id) return
  await main().act([{ style: id }])
  await Promise.all(on.map(([, g]) => g.show(null, id)))
  // It has drawn the new design, and rests until the page does.
  if (moving && style === id) for (const [, g] of on) g.hold(true, true)
}
async function cover(h, g) {
  if ($('.cover', h)) return
  const b = await Promise.race([g.picture(), new Promise(f => setTimeout(f, 300))]); if (!b || $('.cover', h)) return
  const c = Object.assign(document.createElement('canvas'), { className: 'cover', width: b.width, height: b.height }); c.getContext('bitmaprenderer').transferFromImageBitmap(b); h.append(c)
}
// While the page moves, the screens stand still.
let moving = false; export const moves = on => { moving = on; for (const g of glasses.values()) g.hold(on) }
// In some browsers a picture that was drawn while the frame was not to be seen is lost.
export const draw = () => { for (const g of glasses.values()) g.draw() }
export const bare = () => { for (const c of $$('.glass .cover')) c.remove() }
// A screen that has just come into the page is live like the other.
export const fit = () => { for (const [h, g] of glasses) if (h.offsetWidth) g.fit(); if (glasses.size && open().some(h => !glasses.has(h))) start() }
// With an agent: there the first of the recorded sentences is asked, and the chat opens beside the board.
export async function scene(id) { if (!glasses.size) return; if (id === 'chat') return run('filter'); await main().act(first[id]) }

// What was asked, played on the live app.
const over = () => { busy = null; for (const b of $$('[data-run]')) b.disabled = false }
export async function run(id) {
  if (busy) return
  busy = id; for (const b of $$('[data-run]')) { b.disabled = true; if (b.dataset.run === id) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current') }
  // The app is where the answer shows: where it would stay out of sight below what is open, the page goes to the app itself.
  const asks = $('.first .asks'), at = asks.getBoundingClientRect(), app = open()[0]?.getBoundingClientRect(), far = app && app.top - at.top > innerHeight * .5 && app.top > innerHeight * .4
  if (far) open()[0].scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
  else if (at.top < 0 || at.bottom > innerHeight * .7 || app?.top > innerHeight * .5) asks.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
  if (!glasses.size) state('Vampi is starting.')
  const r = (await runs).find(r => r.id === id); await start()
  if (broke) { state('Vampi could not start in this browser.'); return over() }
  if (r.app) await main().act([{ do: 'keep', app: r.app }]); else await main().act([{ open: r.page ?? 'home' }])
  state(`“${r.prompt}”`)
  let done; const ended = new Promise(f => { done = f }), off = hear(m => { if (m.world === WORLD() && m.played !== undefined) { off(); done(m) } })
  // The chat opens beside the page, where there is room for both; on the phone the page itself is seen to change.
  await main().act([{ ask: r.prompt, page: r.app ?? r.page ?? 'home', quiet: true }])
  const wide = glasses.get($('.far .glass')); if (wide?.frame.offsetWidth >= 900) wide.key('j')
  const m = await ended
  if (r.shows && !m.broke) await main().act([{ open: r.shows }])
  state(m.broke ? 'That no longer fits what is on the page. Start over, and ask again.' : r.after ?? 'Done. All of it is live: use it.')
  $('.asks [data-do=again]').hidden = false; over()
}
export async function again() {
  const old = WORLD(), on = [...glasses]; turn++; glasses.clear(); state('')
  await Promise.all(on.map(([h, g]) => cover(h, g)))
  for (const b of $$('[data-run]')) b.removeAttribute('aria-current')
  await start(); for (const [, g] of on) g.close(); tell({ t: 'end', world: old }); bare()
}
export const write = (path, source) => answer({ t: 'write', world: WORLD(), path, source }, 'id').then(d => d.why)
export { glasses, main }
