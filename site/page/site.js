// What every page of the site does: it wears a design, and changes to another when somebody chooses one. All else is fetched
// when it is wanted.
const root = document.documentElement, $ = (q, at = document) => at.querySelector(q), $$ = (q, at = document) => [...at.querySelectorAll(q)]
const BASE = new URL('.', import.meta.url), MARK = import.meta.url.split('?')[1] ?? '', calm = matchMedia('(prefers-reduced-motion: reduce)')
const strip = $('.strip'), tiles = strip ? $$('a', strip) : [], tile = id => tiles.find(t => t.dataset.designIs === id)
let scene = 'home', wants = root.dataset.design, last = 0, moving

// The clothes of a design: its rules, and then its faces, so that nothing is ever half dressed.
const clothes = new Map([[wants, Promise.resolve()]])
export function fetchDesign(id) {
  if (!clothes.has(id)) clothes.set(id, new Promise(done => {
    const l = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: new URL(`d/${id}.css?${MARK}`, BASE) })
    l.onload = () => { const t = tile(id)?.dataset.face.split(' '); done(t && Promise.race([document.fonts.load(`${t[1]} 20px f-${t[0]}`), new Promise(f => setTimeout(f, 250))])) }
    l.onerror = done; document.head.append(l)
  }))
  return clothes.get(id)
}
const picture = (id, tall) => new URL(`shots/styles/${id}-${scene}${tall ? '-phone' : ''}.webp`, BASE).href

export async function choose(id, from) {
  if (wants === id) return
  wants = id
  // What was pressed shows it at once, the page a moment later.
  for (const t of tiles) t.toggleAttribute('aria-current', t.dataset.designIs === id) || t.dataset.designIs !== id || t.setAttribute('aria-current', 'true')
  const way = (await Promise.race([Promise.all([ways(tile(id)?.dataset.arrives), fetchDesign(id), Promise.race([drawn(id), new Promise(f => setTimeout(f, 160))])]), new Promise(f => setTimeout(f, 3000))]))?.[0]
  if (wants !== id) return
  // Choices that come quickly go straight over: a movement that is cut off again and again would only flicker.
  const quick = performance.now() - last < 420; last = performance.now()
  moving?.skipTransition(); moving = null
  if (!way || calm.matches || quick || document.hidden) return put(id)
  const t = moving = way.arrive(() => put(id), way.default, from?.isConnected && from.getBoundingClientRect())
  t.finished.finally(() => { if (moving === t) moving = null })
}
// How a design arrives is fetched with it.
const came = new Map()
function ways(name) {
  if (!name || calm.matches || !document.startViewTransition) return
  if (!came.has(name)) came.set(name, Promise.all([import('./arrive.js'), import(`./arrive/${name}.js`)]).then(([a, w]) => ({ arrive: a.arrive, default: w.default }), () => null))
  return came.get(name)
}
// Its pictures too, so that the frames change with the rest.
const drawn = id => Promise.all($$('.frames .glass:not(.on)').filter(g => g.getBoundingClientRect().top < innerHeight && g.getBoundingClientRect().bottom > 0).map(g => { const i = new Image(); i.src = picture(id, g.classList.contains('tall')); return i.decode().catch(() => {}) }))
function put(id) {
  // What is at the top of the window stays there, however much taller or shorter the parts above it become.
  const y = scrollY, part = y > 80 && $$('main > section, main > section .head, main > section .cards').filter(e => e.getBoundingClientRect().top < 90).at(-1), was = part && part.getBoundingClientRect()
  root.dataset.design = id
  const t = tile(id)
  if (t) {
    $('.told .now b').textContent = t.textContent; $('.told .now span').textContent = t.dataset.about
    $('meta[name=theme-color]').content = getComputedStyle(root).getPropertyValue('--ground')
    for (const b of tiles) b.tabIndex = b === t ? 0 : -1
    reach(t)
  }
  for (const e of $$('.dock .at')) e.textContent = t?.textContent ?? id
  show()
  if (part) { const now = part.getBoundingClientRect(), k = was.height ? Math.max(0, Math.min(1, (40 - was.top) / was.height)) : 0; scrollTo({ top: scrollY + (now.top + now.height * k) - (was.top + was.height * k), behavior: 'instant' }) }
  try { sessionStorage.design = id } catch {}
  const at = new URL(location); at.searchParams.set('design', id); history.replaceState(history.state, '', at)
  dispatchEvent(new CustomEvent('design', { detail: id }))
}
const reach = t => { const a = t.offsetLeft, w = strip.clientWidth; if (a < strip.scrollLeft + 40 || a + t.offsetWidth > strip.scrollLeft + w - 40) strip.scrollTo({ left: a - w / 2 + t.offsetWidth / 2, behavior: 'instant' }) }

// The pictures of the frames, in the design that is worn.
function show() {
  for (const g of $$('.frames .glass')) { const i = $('img', g), src = picture(wants, g.classList.contains('tall')); if (i.src !== src) i.src = src }
}
if (strip) {
  const shown = () => tiles.filter(t => !t.hidden)
  if (tile(wants)) { for (const b of tiles) { b.tabIndex = b.dataset.designIs === wants ? 0 : -1; if (b.tabIndex) b.removeAttribute('aria-current'); else b.setAttribute('aria-current', 'true') } const t = tile(wants); if (t !== tiles[0]) { $('.told .now b').textContent = t.textContent; $('.told .now span').textContent = t.dataset.about; for (const e of $$('.dock .at')) e.textContent = t.textContent; show(); reach(t) } }
  strip.addEventListener('click', e => { const t = e.target.closest('a'); if (!t || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); choose(t.dataset.designIs, t) })
  for (const w of ['pointerover', 'focusin', 'touchstart']) strip.addEventListener(w, e => { const t = e.target.closest('a'); if (t) { fetchDesign(t.dataset.designIs); ways(t.dataset.arrives); if (e.type !== 'touchstart') drawn(t.dataset.designIs); letters() } }, { passive: true })
  strip.addEventListener('keydown', e => {
    const by = { ArrowRight: 2, ArrowLeft: -2, ArrowDown: 1, ArrowUp: -1, Home: -1e9, End: 1e9 }[e.key], list = shown(), i = list.indexOf(e.target)
    if (!by || i < 0) return
    e.preventDefault()
    const t = list[Math.max(0, Math.min(list.length - 1, i + by))]; t.tabIndex = 0; t.focus({ preventScroll: true }); reach(t); choose(t.dataset.designIs, t)
    for (const n of [by, -by]) { const near = list[list.indexOf(t) + n]; if (near) { fetchDesign(near.dataset.designIs); ways(near.dataset.arrives) } }
  })
  strip.addEventListener('wheel', e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && e.shiftKey) { strip.scrollLeft += e.deltaY; e.preventDefault() } })
  // Names stand in their own letters once somebody is here to look at them.
  let lettered; const letters = () => {
    if (lettered || navigator.connection?.saveData) return
    lettered = true
    const faces = new Set(tiles.map(t => t.dataset.face))
    for (const f of faces) { const [n, w] = f.split(' '), face = new FontFace(`n-${n}`, `url(${new URL(`fonts/${n}-${w}.woff2`, BASE)})`, { weight: w }); face.load().then(() => { document.fonts.add(face); for (const t of tiles) if (t.dataset.face === f) t.style.cssText += `;--f:n-${n};--w:${w}` }, () => {}) }
  }
  strip.addEventListener('scroll', letters, { once: true, passive: true })

  let way = '', words = ''
  const sift = () => { for (const t of tiles) { const all = `${t.textContent} ${t.dataset.about} ${t.dataset.in}`.toLowerCase(); t.hidden = !(!way || t.dataset.in.split(' ').includes(way)) || !words.split(/\s+/).every(w => all.includes(w)) } const l = shown(); strip.scrollLeft = 0; if (!l.some(t => !t.tabIndex) && l[0]) l[0].tabIndex = 0 }
  $('.ways').addEventListener('click', e => { const b = e.target.closest('[data-way]'); if (!b) return; way = b.dataset.way; for (const o of $$('[data-way]')) o.setAttribute('aria-pressed', o === b); sift() })
  $('.ways input').addEventListener('input', e => { words = e.target.value.trim().toLowerCase(); sift() })
  $('.ways input').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === 'ArrowDown') { const t = shown()[0]; if (t) { e.preventDefault(); t.focus({ preventScroll: true }); if (e.key === 'Enter') choose(t.dataset.designIs, t) } } })
  const step = n => { const l = tiles, i = l.findIndex(t => t.dataset.designIs === wants); return l[(i + n + l.length) % l.length] }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-do]'), what = b?.dataset.do
    if (what === 'surprise') { const seen = JSON.parse(sessionStorage.seen ?? '[]'), l = tiles.filter(t => t.dataset.designIs !== wants && !seen.includes(t.dataset.designIs)), t = (l.length ? l : tiles)[Math.floor(Math.random() * (l.length || tiles.length))]; sessionStorage.seen = JSON.stringify([...(l.length ? seen : []), t.dataset.designIs]); choose(t.dataset.designIs, b) }
    if (what === 'on' || what === 'back') { choose(step(what === 'on' ? 1 : -1).dataset.designIs, b); fetchDesign(step(what === 'on' ? 1 : -1).dataset.designIs) }
  })
  $('.scenes').addEventListener('click', e => { const b = e.target.closest('[data-scene]'); if (!b) return; scene = b.dataset.scene; for (const o of $$('[data-scene]')) o.setAttribute('aria-pressed', o === b); show(); dispatchEvent(new CustomEvent('scene', { detail: scene })) })
  new IntersectionObserver(([e]) => { $('.dock').hidden = e.isIntersecting || e.boundingClientRect.top > 0 }).observe($('.choose'))
}
