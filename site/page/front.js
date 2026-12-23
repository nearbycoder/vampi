// Vampi itself in the first view: on a computer and on a phone, one server under both. It is fetched when somebody presses it.
import { Glass, LIVE, answer, hear, tell, within } from './live.js'
import { $, $$, now, dressOf, renew } from './site.js'
let list; const runs = () => list ??= fetch(new URL('demo/runs.json', LIVE)).then(r => r.ok ? r.json() : Promise.reject(Error(r.status))).catch(e => { list = null; throw e })
const glasses = new Map(), WORLD = () => `front${turn}`, open = () => $$('.first .frames .glass').filter(h => h.offsetWidth)
let turn = 0, style, broke = ''
const state = words => { const s = $('.asks .state'); if (s) s.textContent = words }

// How far it has come, on the lower edge of the screens.
const bars = () => $$('.first .frames .glass:not(.on)').map(h => $('.load', h) ?? h.appendChild(Object.assign(document.createElement('i'), { className: 'load' })))
hear(({ came, whole, broken }) => { if (whole) for (const b of bars()) b.style.setProperty('--got', Math.min(1, came / whole).toFixed(3)); if (broken) { broke = broken; if (!going) renew('').then(why => { if (why) for (const h of open()) { h.classList.add('broken'); h.dataset.why = why } }) } })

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

// What was asked, played on the live app. The answer to a press is there at once, and from then on it says what is being done. Whoever
// presses another while one is played gets it next: the one before is done to its end at once.
const calm = matchMedia('(prefers-reduced-motion: reduce)'), DOES = { read: 'reads', find: 'searches', write: 'writes', edit: 'changes', run: 'tries it out', open: 'opens', records: 'looks at the records', put_records: 'adds records', think: 'thinks', say: 'answers' }
let next = null, going = false, docked = false; const played = new Set()
const far = p => { for (const b of $$('[data-run]')) if (b.dataset.busy !== undefined) b.style.setProperty('--at', p.toFixed(3)) }
const mark = id => { for (const b of $$('[data-run]')) { const on = b.dataset.run === id; if (on) { b.setAttribute('aria-current', 'true'); b.dataset.busy = ''; b.style.setProperty('--at', 0) } else { b.removeAttribute('aria-current'); delete b.dataset.busy } } }
const says = (r, does, on) => { state(`“${r.prompt}”`); const s = $('.asks .state'), i = Object.assign(document.createElement('span'), { className: 'does', textContent: `${does}${on ? ` ${on}` : ''}` }); i.ariaHidden = true; s?.append(' ', i) }
// The app is where the answer shows, and the words above it say what is done: the page goes no further than to have both in the window.
function bring() {
  const a = open()[0]?.getBoundingClientRect(), s = $('.asks .state').getBoundingClientRect(); if (!a) return
  const near = Math.abs(s.top - a.top) < innerHeight * .8 && s.height, top = near ? Math.min(s.top, a.top) : a.top, end = near ? Math.max(s.bottom, a.bottom) : a.bottom, by = end - top + 32 > innerHeight || top < 16 ? top - 16 : Math.max(0, end + 16 - innerHeight)
  if (Math.abs(by) > 2) scrollBy({ top: by, behavior: calm.matches ? 'instant' : 'smooth' })
}
export async function run(id) {
  next = id; mark(id)
  if (going) { if (glasses.size) tell({ t: 'hurry', world: WORLD() }); return }
  going = true; $('.asks [data-do=again]').hidden = true
  try { while (next) { const id = next; next = null; await play(id) } $('.asks [data-do=again]').hidden = false }
  catch (e) { console.warn(e); state(await renew(next ?? id) ?? '') }
  going = false; mark($('[data-run][aria-current]')?.dataset.run); for (const b of $$('[data-run]')) delete b.dataset.busy
}
async function play(id, twice) {
  const r = (await within(runs(), 25_000)).find(r => r.id === id)
  says(r, $('.first .glass.on') ? 'Claude Code wakes' : 'Vampi starts'); bring()
  // Asked once more: it begins again from a page that does not have it yet.
  if (played.has(id)) { await again(); mark(id); says(r, 'Claude Code wakes') }
  await within(start(), 25_000)
  if (broke) throw Error(broke)
  if (next) return
  await within(main().act(r.app ? [{ do: 'keep', app: r.app }] : [{ open: r.page ?? 'home' }]), 12_000)
  let done; const ended = new Promise(f => { done = f }), off = hear(m => {
    if (m.world !== WORLD()) return
    if (m.step !== undefined) { far((m.step + 1) / (m.of + 1)); says(r, `Claude Code ${DOES[m.does] ?? 'works'}`, /^[a-z]+\/[a-z0-9-]+$/.test(m.on) ? m.on : '') }
    if (m.played !== undefined) done(m)
  })
  played.add(id)
  try {
    // The chat opens beside the page, where there is room for both; on the phone the page itself is seen to change.
    await within(main().act([{ ask: r.prompt, page: r.app ?? r.page ?? 'home', quiet: true }]), 12_000)
    const wide = glasses.get($('.far .glass')); if (!docked && wide?.frame.offsetWidth >= 900) { docked = true; wide.key('j') }
    if (next) tell({ t: 'hurry', world: WORLD() })
    const m = await within(ended, 12_000)
    // Somebody changed the page in the meantime, so that it does not fit any more: once more, on a new one.
    if (m.broke && !twice) { await again(); mark(id); return play(id, true) }
    if (m.broke) throw Error('it does not fit')
  } finally { off() }
  if (r.shows && !next) await within(main().act([{ open: r.shows }]), 12_000)
  far(1); state(r.after ?? `Done, and live: use it. Claude Code took ${r.seconds} seconds for it; here it is played faster.`)
}
export async function again() {
  const old = WORLD(), on = [...glasses]; turn++; glasses.clear(); played.clear(); docked = false; if (!going) state('')
  await Promise.all(on.map(([h, g]) => cover(h, g)))
  for (const b of $$('[data-run]')) b.removeAttribute('aria-current')
  await start(); for (const [, g] of on) g.close(); tell({ t: 'end', world: old }); bare()
}
export const write = (path, source) => answer({ t: 'write', world: WORLD(), path, source }, 'id').then(d => d.why)
export { glasses, main }
