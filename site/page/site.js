// What every page of the site does: it wears a design and changes to another when somebody chooses one, shows more as it is used and
// less when that is wanted, and puts pages and styles on the clipboard. All else is fetched when it is wanted.
export const root = document.documentElement, $ = (q, at = document) => at.querySelector(q), $$ = (q, at = document) => [...at.querySelectorAll(q)]
export const BASE = new URL('.', import.meta.url), MARK = import.meta.url.split('?')[1] ?? '', calm = matchMedia('(prefers-reduced-motion: reduce)'), FIRST = 'vampi'
const kept = (k, v) => { try { return v === undefined ? sessionStorage[k] : v === null ? delete sessionStorage[k] : sessionStorage[k] = v } catch {} }
const front = document.body.classList.contains('front'), strip = $('.strip'), tiles = strip ? $$('a', strip) : [], tile = id => tiles.find(t => t.dataset.designIs === id)
export const dressOf = id => id === FIRST ? 'night' : id
let scene = 'home', wants = root.dataset.design, last = 0, moving, live = null
export const now = () => ({ design: wants, scene })
const live_ = () => import('./front.js').then(m => live = m)
// The live app did not come. Most often the site was built anew since this page was opened, and what it asks for is no longer there: then
// the page is fetched again and goes on with what was wanted. Gives the words to say where that does not help.
export async function renew(then) {
  const at = new URL('.', BASE); let html
  try { const r = await fetch(at, { cache: 'reload' }); if (!r.ok) throw 0; html = await r.text() } catch { return 'There is no connection. Press it again when there is one.' }
  const is = /site\.js\?(\w+)/.exec(html)?.[1] ?? ''
  if (kept('renewed') === is) return 'Vampi could not start in this browser. These are pictures of it.'
  if (!kept('renewed', is)) return 'Vampi could not start. Reload the page, and press it again.'
  if (then) kept('then', then)
  location.reload(); return new Promise(() => {})
}

// ---- to the clipboard

const texts = new Map()
export function textOf(what) {
  if (!texts.has(what)) texts.set(what, fetch(new URL(`code/${what}.txt?${MARK}`, BASE)).then(r => r.ok ? r.text() : Promise.reject(Error(r.status))).catch(e => { texts.delete(what); throw e }))
  return texts.get(what)
}
// Two of them in one text: an app in a design.
const both = async (a, b) => { const [m, ...t] = await Promise.all([import(`./copy.js?${MARK}`), textOf(a), textOf(b)]); return m.write({ modules: t.flatMap(x => m.read(x).modules) }) }
const mac = /Mac|iP(hone|ad)/.test(navigator.platform)
export async function copy(what, b) {
  const text = typeof what === 'string' && what.includes('/') ? what.includes(' ') ? both(...what.split(' ')) : textOf(what) : Promise.resolve(what.text)
  const how = what.told ?? `Copied. Paste it into Vampi${matchMedia('(pointer: coarse)').matches ? ', with its Paste button.' : ` with ${mac ? '⌘' : 'Ctrl '}V.`}${front && live ? ' The one on this page takes it too.' : ''}`
  try {
    // The press lasts until the text has come.
    if (self.ClipboardItem && navigator.clipboard?.write) await navigator.clipboard.write([new ClipboardItem({ 'text/plain': text.then(t => new Blob([t], { type: 'text/plain' })) })])
    else await navigator.clipboard.writeText(await text)
    tell(how); if (b) { const w = b.dataset.words ??= b.textContent; b.textContent = 'Copied'; clearTimeout(b.wait); b.wait = setTimeout(() => { b.textContent = w }, 1800) }
    return true
  } catch { const t = await text.catch(() => null); if (t === null) tell('It could not be fetched. Is there a network?'); else byHand(t) }
}
// Where a page may not write to the clipboard, the text is there to be copied by hand.
function byHand(text) {
  const d = Object.assign(document.createElement('dialog'), { className: 'hand', innerHTML: `<p><b>Copy this, then paste it into Vampi.</b> This browser does not let a page do it.</p><textarea readonly aria-label="The text to copy"></textarea><p><button class="solid">Close</button></p>` }), t = $('textarea', d)
  t.value = text; $('button', d).onclick = () => d.close(); d.onclose = () => d.remove(); document.body.append(d); d.showModal(); t.focus(); t.select()
}
let toast
export function tell(words) {
  toast?.remove(); toast = Object.assign(document.createElement('p'), { className: 'toast', textContent: words }); toast.setAttribute('role', 'status')
  ;($('dialog[open]') ?? document.body).append(toast); const mine = toast; setTimeout(() => mine.remove(), 4200)
}

// ---- how much is shown

const PARTS = ['style', 'app', 'ask', 'make'], SAYS = { style: 'the name of the design, and Copy style', app: 'the phone, and what the app shows', ask: 'things to ask for', make: 'colours, letters and corners to change' }
let has = (root.dataset.has ?? '').split(' ').filter(p => PARTS.includes(p)), acts = 0, grew = 0, touched = [...has], chose = kept('chose') === '1'
const needs = { make: () => import('./make.js').then(m => m.open()) }
// `has` is what is wanted from the moment of a press; the page follows it a moment later, in the middle of a movement.
function follow() {
  if (root.dataset.has === has.join(' ') && follow.once) return
  follow.once = true; root.dataset.has = has.join(' ')
  for (const r of $$('.depth input')) { r.value = has.length; r.setAttribute('aria-valuetext', has.length ? `${has.length} of ${PARTS.length}: ${has.map(p => SAYS[p]).join('; ')}` : 'The start') }
  kept('has', has.join(' ') || null); address()
}
const order = () => [...new Set([...touched, ...PARTS])]
// What comes next is what somebody has just used, and otherwise the next in line, once in a while. One thing at a time.
function more(kind) {
  acts++; if (!touched.includes(kind)) touched.push(kind)
  if (chose || !front) return false
  if (!has.includes(kind)) return grew = acts, has = [...has, kind], true
  const next = order().find(p => !has.includes(p))
  if (next && acts - grew >= (next === 'make' ? 4 : 2)) return grew = acts, has = [...has, next], true
  return false
}
const spoken = front && document.body.appendChild(Object.assign(document.createElement('p'), { className: 'unseen', ariaLive: 'polite' }))
export async function show(list) {
  has = list; const on = (root.dataset.has ?? '').split(' '), new_ = list.filter(p => !on.includes(p)); if (root.dataset.has === has.join(' ')) return
  if (new_.length && spoken) spoken.textContent = `New here: ${new_.map(p => SAYS[p]).join('; ')}.`
  const m = !calm.matches && !document.hidden && await import('./arrive.js')
  stop()
  if (!m) { follow(); return settle() }
  const t = moving = m.shift(follow, on.filter(p => p && !list.includes(p)).map(p => `.first [data-part=${p}]`).join()); t.finished.then(() => { if (moving === t) { stop(); settle() } })
}
// What new parts need is fetched and started when nothing moves any more.
const stop = () => { moving?.skip(); moving = null; live?.moves(false) }
const settle = () => { live?.fit(); for (const p of has) needs[p]?.() }
const used = kind => { if (more(kind)) show(has) }
export { used }
if (front) {
  for (const r of $$('.depth')) r.hidden = false
  follow(); settle()
  document.addEventListener('input', e => { if (e.target.closest('.depth')) { chose = +e.target.value < has.length; kept('chose', chose ? '1' : null); show(order().slice(0, +e.target.value)) } })
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || !['-', '+', '='].includes(e.key) || e.target.closest('input:not([type=range]), textarea, select, dialog')) return
    const n = Math.max(0, Math.min(PARTS.length, has.length + (e.key === '-' ? -1 : 1))); chose = n < has.length; kept('chose', chose ? '1' : null); show(order().slice(0, n))
  })
}

// ---- designs

// The clothes of a design: its rules, and then its letters. A face that comes into the page makes the browser set all of its words again,
// so the letters are fetched apart, and are given to the page together with the design (`lettered`).
const clothes = new Map([[wants, Promise.resolve()]]), letters = new Map(), faces = new Map()
const face = (family, weight, style) => [family.replace(/["']/g, ''), weight === 'normal' ? '400' : weight, style || 'normal'].join()
export function fetchDesign(id) {
  if (!clothes.has(id)) clothes.set(id, fetch(new URL(`d/${id}.css?${MARK}`, BASE)).then(r => r.ok ? r.text() : Promise.reject(Error(r.status))).then(css => {
    if (!faces.size) for (const f of document.fonts) faces.set(face(f.family, f.weight, f.style), f)
    const mine = [], near = t => t.replaceAll('url(../', `url(${BASE}`)
    css = css.replace(/@font-face\{([^}]*)\}/g, (_, rule) => {
      const { 'font-family': family, 'font-weight': weight = '400', 'font-style': style = 'normal', src } = Object.fromEntries(rule.split(';').map(l => [l.slice(0, l.indexOf(':')).trim(), l.slice(l.indexOf(':') + 1).trim()])), k = face(family, weight, style)
      if (!faces.has(k)) faces.set(k, new FontFace(family, near(src), { weight, style, display: 'swap' }))
      mine.push(faces.get(k)); return ''
    })
    // Its drawings are small documents of their own, and take a while to read: each is read by itself, before it is needed.
    const art = [...new Set([...css.matchAll(/url\("(data:image[^"]*)"\)/g)].map(m => m[1]))], l = { mine, art: [], sheet: Object.assign(document.createElement('style'), { textContent: near(css) }) }
    const read = async () => { for (const src of art) { await sleep(0); const i = new Image(); i.src = src; l.art.push(i); await i.decode().catch(() => {}) } }
    l.come = Promise.all([...mine.map(f => f.load().catch(() => {})), read()]); letters.set(id, l)
  }).catch(() => { clothes.delete(id) }))
  return clothes.get(id)
}
// Only the rules of the design that is worn are in the page: the browser goes through all that it has.
const ruled = id => { const l = letters.get(id); if (l && !l.sheet.isConnected) document.head.append(l.sheet) }
const unruled = () => { for (const [id, l] of letters) if (id !== wants && id !== root.dataset.design) l.sheet.remove() }
const lettered = (id, all) => { const l = letters.get(id)?.mine; if (l && (all || l.every(f => f.status === 'loaded'))) for (const f of l) if (!document.fonts.has(f)) document.fonts.add(f) }
const picture = (id, tall) => new URL(`shots/styles/${dressOf(id)}-${scene}${tall ? '-phone' : ''}.webp`, BASE).href
function address() { if (!front) return; const at = new URL(location); if (wants === FIRST) at.searchParams.delete('design'); else at.searchParams.set('design', wants); if (has.length) at.searchParams.set('depth', has.length); else at.searchParams.delete('depth'); if (at.href !== location.href) history.replaceState(history.state, '', at) }

export async function choose(id, from) {
  if (wants === id) return
  wants = id
  // What was pressed shows it at once, the page a moment later.
  for (const t of tiles) if (t.dataset.designIs === id) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current')
  await new Promise(f => requestAnimationFrame(() => setTimeout(f))); if (wants !== id) return
  // Choices that come quickly go straight over: a movement that is cut off again and again would only flicker.
  const quick = performance.now() - last < 420; last = performance.now()
  more('style'); const come = Promise.all([drawn(id), live?.wear(dressOf(id), quick), fetchDesign(id).then(() => letters.get(id)?.come)]), place = from?.isConnected && from.getBoundingClientRect()
  const [way] = await Promise.race([Promise.all([ways(tile(id)?.dataset.arrives), fetchDesign(id)]), sleep(3000).then(() => [])])
  if (wants !== id) return
  stop(); ruled(id)
  const change = () => [...put(id), () => live?.draw(), () => live?.bare()]
  if (!way || calm.matches || quick || document.hidden) { await Promise.race([come, sleep(live ? 600 : 160)]); if (wants === id) { for (const f of change()) f(); settle() } return }
  // The pieces close at once; what the page needs to be shown in the new design comes meanwhile.
  live?.moves(true); if (way.default.letters) lettered(id)
  const t = moving = way.arrive({ put: change, way: kept('weak') ? way.plain : way.default, id, name: tile(id)?.textContent.trim() ?? '', from: place, ready: Promise.race([come, sleep(live ? 900 : 300)]) })
  t.finished.then(() => {
    // A device that could not follow has a simpler way from then on.
    if (t.slow) kept('weak', '1')
    if (moving === t) { stop(); settle() } unfoldRest()
  })
}
const sleep = ms => new Promise(f => setTimeout(f, ms))
// How a design arrives is fetched with it.
const came = new Map()
function ways(name) {
  if (!name || calm.matches) return
  if (!came.has(name)) came.set(name, Promise.all([import('./arrive.js'), import(`./arrive/${name}.js`)]).then(([a, w]) => ({ ...a, default: w.default }), () => null))
  return came.get(name)
}
// Its pictures too, so that the frames change with the rest.
const inSight = e => { const r = e.getBoundingClientRect(); return r.width && r.top < innerHeight && r.bottom > 0 }
const drawn = id => Promise.all($$('.frames .glass:not(.on)').filter(inSight).map(g => { const i = new Image(); i.src = picture(id, g.classList.contains('tall')); return i.decode().catch(() => {}) }))
// What is below the window is set aside while the design changes, and is dressed part by part when all has come to rest.
let aside = [], rests = false
const back = l => { for (const e of l) e.style.contentVisibility = e.style.containIntrinsicSize = '' }
// The same while something is tried on the page, a colour or letters: what is not seen need not follow each step.
export function rest(on) {
  if (rests === on) return
  rests = on; if (!on) return unfoldRest()
  const l = $$('main > section:not(.first), .foot').filter(e => !e.style.contentVisibility).map(e => [e, e.getBoundingClientRect()]).filter(([, r]) => r.top > innerHeight + 40)
  for (const [e, r] of l) { e.style.contentVisibility = 'hidden'; e.style.containIntrinsicSize = `auto ${Math.round(r.height)}px`; aside.unshift([e]) }
}
function setAside() {
  // A long list of cards comes six at a time.
  const cards = $$('main > section .cards > li:nth-child(n+7)'), groups = [...$$('main > section:not(.first), .foot').map(e => [e]), ...cards.flatMap((_, i) => i % 6 ? [] : [cards.slice(i, i + 6)])]
  const all = groups.filter(([e]) => !e.style.contentVisibility && !e.closest('section')?.style.contentVisibility).map(l => [l, l.map(e => e.getBoundingClientRect())]), seen = []
  for (const [l, r] of all) { l.forEach((e, i) => { e.style.contentVisibility = 'hidden'; e.style.containIntrinsicSize = `auto ${Math.round(r[i].height)}px` }); (r[0].top > innerHeight + 40 ? aside : seen).push(l) }
  // A section before its cards, also when some were left from the change before: what is in a hidden one cannot be measured cheaply.
  aside.sort((a, b) => (a[0].tagName === 'LI') - (b[0].tagName === 'LI'))
  // What is in the window, or above it, comes in a few goes, so that none of them is long. All of it is covered.
  for (const q of ['.first :is(.choose, .asks, .make)', live ? '.first .told' : '.first .frames, .first .told']) { const l = $$(q); seen.push(l); for (const e of l) e.style.contentVisibility = 'hidden' }
  return seen.map(l => () => back(l))
}
function unfoldRest() {
  // Whoever scrolls there sees them at once.
  const all = () => { for (const l of aside.splice(0)) back(l) }, next = () => { if (moving) return; if (rests) return; const l = aside.shift(); if (!l) { unruled(); return removeEventListener('scroll', all) }; back(l); requestAnimationFrame(() => setTimeout(next, 30)) }
  addEventListener('scroll', all, { once: true, passive: true }); setTimeout(next, 80)
}
function put(id) {
  // What is at the top of the window stays there, however much taller or shorter the parts above it become.
  const y = scrollY, part = y > 80 && $$('main > section, main > section .head, main > section .cards').filter(e => e.getBoundingClientRect().top < 90).at(-1), was = part && part.getBoundingClientRect()
  const steps = moving ? setAside() : [], held = document.activeElement; if (moving) root.dataset.covered = ''
  lettered(id, true); if (root.hasAttribute('style')) root.removeAttribute('style'); root.dataset.design = id; if (front) follow(); dressed()
  // Last, when all of it has its height again.
  if (part) steps.push(() => { const now = part.getBoundingClientRect(), k = was.height ? Math.max(0, Math.min(1, (40 - was.top) / was.height)) : 0; scrollTo({ top: scrollY + (now.top + now.height * k) - (was.top + was.height * k), behavior: 'instant' }) })
  kept('design', id === FIRST ? null : id); address()
  return [...steps, () => dispatchEvent(new CustomEvent('design', { detail: id })), () => { const t = tile(wants); if (t) reach(t) }, () => { delete root.dataset.covered; if (held !== document.activeElement && held?.isConnected) held.focus({ preventScroll: true }) }]
}
const START = $('.told .what')?.textContent
// As long as the row is short, only the first designs are in the page. One of the others stands before them while it is worn.
const others = strip && $('.rest', strip); let guest, spot
function seat(open) {
  const t = tile(wants)
  if (guest && (open || guest !== t)) { others.insertBefore(guest, spot); guest = null }
  if (!open && t?.parentNode === others) { const on = document.activeElement === t; spot = t.nextSibling; guest = t; strip.prepend(t); if (on) t.focus({ preventScroll: true }) }
}
function dressed() {
  const t = tile(wants)
  if (t) {
    seat(strip.parentElement.classList.contains('open'))
    for (const b of tiles) b.tabIndex = b === t ? 0 : -1
    if ($('.told .now b')) { $('.told .now b').textContent = t.textContent; $('.told .what').textContent = wants === FIRST ? START : `${t.dataset.about}.` }
    for (const b of $$('.does [data-do=copy-style], .seek [data-do=copy-style]')) b.hidden = wants === FIRST
    for (const e of $$('.dock .at')) e.textContent = t.textContent
    $('meta[name=theme-color]').content = t.style.getPropertyValue('--g').trim()
  }
  pictures()
}
const reach = t => { const a = t.offsetLeft, w = strip.clientWidth; if (a < strip.scrollLeft + 40 || a + t.offsetWidth > strip.scrollLeft + w - 40) strip.scrollTo({ left: a - w / 2 + t.offsetWidth / 2, behavior: 'instant' }) }
// The pictures of the frames, in the design that is worn.
const pictures = () => { for (const g of $$('.first .frames .glass')) { const i = $('img', g), src = picture(wants, g.classList.contains('tall')); if (i.src !== src) i.src = src } }

if (strip) {
  const shown = () => tiles.filter(t => !t.hidden && t.offsetWidth)
  for (const b of tiles) if (b.dataset.designIs === wants) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current')
  dressed(); document.fonts.ready.then(() => { const t = tile(wants); if (t) reach(t) })
  const ready = t => { fetchDesign(t.dataset.designIs); ways(t.dataset.arrives) }
  strip.addEventListener('click', e => { const t = e.target.closest('a'); if (!t || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); choose(t.dataset.designIs, t) })
  // A mouse is over it a while before it presses. Under a finger the press comes first and is answered first.
  for (const w of ['pointerover', 'focusin']) strip.addEventListener(w, e => { const t = e.target.closest('a'); if (t && e.pointerType !== 'touch' && !t.contains(e.relatedTarget)) setTimeout(() => { if (wants !== t.dataset.designIs) { ready(t); drawn(t.dataset.designIs) } }, w === 'focusin' ? 120 : 30) }, { passive: true })
  strip.addEventListener('keydown', e => {
    const rows = getComputedStyle(strip).gridTemplateRows.split(' ').length, by = { ArrowRight: rows, ArrowLeft: -rows, ArrowDown: 1, ArrowUp: -1, Home: -1e9, End: 1e9 }[e.key], list = shown(), i = list.indexOf(e.target)
    if (!by || i < 0) return
    e.preventDefault()
    const t = list[Math.max(0, Math.min(list.length - 1, i + by))]; t.tabIndex = 0; t.focus({ preventScroll: true }); reach(t); choose(t.dataset.designIs, t)
    for (const n of [by, -by]) { const near = list[list.indexOf(t) + n]; if (near) ready(near) }
  })
  strip.addEventListener('wheel', e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && e.shiftKey) { strip.scrollLeft += e.deltaY; e.preventDefault() } }, { passive: false })
  // All of them stand in their own letters, once somebody looks at all of them.
  let sampled; const samples = () => {
    if (sampled || navigator.connection?.saveData) return
    sampled = true
    // Those that have come in the meantime go in together: each time the page sets all of its words again.
    let got = [], turn = 0; const give = () => { if (moving) { turn = setTimeout(give, 300); return } turn = 0; const l = new Map(got); got = []; for (const f of l.values()) document.fonts.add(f); for (const t of tiles) if (l.has(t.dataset.face)) { const [n, w] = t.dataset.face.split(' '); t.style.cssText += `;--f:n-${n};--w:${w}` } }
    for (const k of new Set(tiles.map(t => t.dataset.face))) { const [n, w] = k.split(' '); new FontFace(`n-${n}`, `url(${new URL(`fonts/${n}-${w}.woff2`, BASE)})`, { weight: w }).load().then(f => { got.push([k, f]); turn ||= setTimeout(give, 160) }, () => {}) }
  }
  let way = '', words = ''
  const sift = () => { for (const t of tiles) { const all = `${t.textContent} ${t.dataset.about} ${t.dataset.in}`.toLowerCase(); t.hidden = !(!way || t.dataset.in.split(' ').includes(way)) || !words.split(/\s+/).every(w => all.includes(w)) } const l = shown(); strip.scrollLeft = 0; if (!l.some(t => !t.tabIndex) && l[0]) l[0].tabIndex = 0 }
  const unfold = open => { const b = $('[data-do=find]'), w = $('.ways'); if (w.hidden !== open) return; w.hidden = !open; w.parentElement.classList.toggle('open', open); seat(open); b.setAttribute('aria-expanded', open); b.textContent = open ? 'Fewer' : 'All designs'; if (open) samples(); else if (way || words) { way = words = $('input', w).value = ''; for (const o of $$('[data-way]')) o.setAttribute('aria-pressed', !o.dataset.way); sift() } reach(tile(wants) ?? tiles[0]) }
  $('.ways').addEventListener('click', e => { const b = e.target.closest('[data-way]'); if (!b) return; way = b.dataset.way; for (const o of $$('[data-way]')) o.setAttribute('aria-pressed', o === b); sift() })
  $('.ways input').addEventListener('input', e => { words = e.target.value.trim().toLowerCase(); sift() })
  $('.ways input').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === 'ArrowDown') { const t = shown()[0]; if (t) { e.preventDefault(); t.focus({ preventScroll: true }); if (e.key === 'Enter') choose(t.dataset.designIs, t) } } })
  const step = n => tiles[(tiles.findIndex(t => t.dataset.designIs === wants) + n + tiles.length) % tiles.length]
  const DO = {
    find: () => unfold($('.ways').hidden),
    surprise: b => { const seen = JSON.parse(kept('seen') ?? '[]'), l = tiles.filter(t => t.dataset.designIs !== wants && !seen.includes(t.dataset.designIs)), t = (l.length ? l : tiles)[Math.floor(Math.random() * (l.length || tiles.length))]; kept('seen', JSON.stringify([...(l.length ? seen : []), t.dataset.designIs])); choose(t.dataset.designIs, b) },
    on: b => { choose(step(1).dataset.designIs, b); ready(step(1)) }, back: b => { choose(step(-1).dataset.designIs, b); ready(step(-1)) },
    'copy-style': b => copy(`style/${wants}`, b),
    'copy-commands': b => copy({ text: $('code', b.parentElement).textContent, told: 'Copied. Paste it into a terminal.' }, b),
    // The name leads to the very start.
    start: async (b, e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); unfold(false); touched = []; chose = false; kept('chose', null); acts = grew = 0; scrollTo({ top: 0, behavior: calm.matches ? 'instant' : 'smooth' }); if (scene !== 'home') setScene('home'); chose = true; if (wants !== FIRST) { has = []; await choose(FIRST, b) } else await show([]); chose = false; if (live && !$('.asks [data-do=again]').hidden) DO.again($('.asks [data-do=again]')) },
    again: async b => { b.hidden = true; await (live ?? await live_()).again() },
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b) DO[b.dataset.do]?.(b, e) })
  const setScene = (id, quiet) => { scene = id; for (const o of $$('[data-scene]')) o.setAttribute('aria-pressed', o.dataset.scene === id); pictures(); if (!quiet) live?.scene(id) }
  $('.scenes').addEventListener('click', e => { const b = e.target.closest('[data-scene]'); if (b) { setScene(b.dataset.scene); used('app') } })
  // Vampi itself comes when somebody presses it.
  $('.first .frames').addEventListener('click', async e => { const b = e.target.closest('.touch'); if (!b) return; if (!touched.includes('app')) touched.push('app'); try { (live ?? await live_()).start(b.closest('.glass')) } catch { tell(await renew('')) } })
  // A sentence, and what an agent did with it.
  document.addEventListener('click', async e => { const b = e.target.closest('[data-run]'); if (!b) return
    b.dataset.busy = ''
    try { const l = live ?? await live_(); if (!has.includes('ask')) { touched.push('ask'); await show([...has, 'ask']) } l.run(b.dataset.run) } catch { const why = await renew(b.dataset.run); delete b.dataset.busy; tell(why) }
  })
  // Whoever goes to one of the sentences will most likely press it, so what it needs is on its way by then, unless the line is slow or dear.
  document.addEventListener('pointerover', e => { const c = navigator.connection; if (e.pointerType === 'mouse' && e.target.closest('[data-run]') && !(c?.saveData || /2g|3g/.test(c?.effectiveType ?? ''))) live_().then(m => m.start(), () => {}) }, { passive: true })
  const then = kept('then'); if (then) { kept('then', null); $(`[data-run="${CSS.escape(then)}"]`)?.click() }
  new IntersectionObserver(([e]) => { $('.dock').hidden = e.isIntersecting || e.boundingClientRect.top > 0 }).observe($('.first'))
  addEventListener('scene', e => setScene(e.detail, true))
}

// What there is for the system of whoever looks stands out.
const os = /Android/.test(navigator.userAgent) ? 'android' : mac ? 'mac' : /Win/.test(navigator.platform) ? 'windows' : /Linux|X11/.test(navigator.userAgent) ? 'linux' : ''
if (os) for (const l of $$('.gets li')) if (l.dataset.os !== os) $('a', l).className = 'lined'

// ---- pictures and cards

const eager = new IntersectionObserver(l => { for (const { isIntersecting, target: i } of l) if (isIntersecting) { eager.unobserve(i); i.src = i.dataset.tall && innerWidth <= 700 ? i.dataset.tall : i.dataset.src } }, { rootMargin: '240px 0px' })
export const lazily = at => { for (const i of $$('img[data-src]', at)) eager.observe(i) }
lazily(document)
for (const w of ['pointerover', 'focusin']) document.addEventListener(w, e => { const c = e.target.closest?.('[data-copy]'); if (c) for (const w of c.dataset.copy.split(' ')) textOf(w).catch(() => {}) }, { passive: true })
document.addEventListener('click', e => {
  const c = e.target.closest('[data-copy]'); if (c) return copy(c.dataset.copy, c)
  const a = e.target.closest('.card[data-app] > a'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return
  e.preventDefault(); import('./view.js').then(m => m.open(a.parentElement.dataset.app, a))
})
if (document.body.dataset.app) for (const b of $$('.touch, [data-do=open]')) b.addEventListener('click', () => import('./view.js').then(m => m.here(document.body.dataset.app)))
if ($('.find')) { const wake = e => { if (e.target.closest?.('.find')) import('./list.js').then(m => m.wake()) }; for (const w of ['pointerover', 'focusin', 'touchstart']) document.addEventListener(w, wake, { passive: true }) }
if ($('#rest')) import('./list.js').then(m => m.rest())
if (document.body.classList.contains('show')) import('./show.js')
if ($('.edit')) { const e = $('.edit').parentElement, wake = () => import('./edit.js').then(m => m.wake()); for (const w of ['pointerdown', 'focusin']) e.addEventListener(w, wake, { once: true }) }
