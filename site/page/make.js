// A design of one's own. Each control changes a line in the file of the design that is worn; the page and the live app follow it.
import { drop, shade } from './pick.js'
import { $, $$, BASE, FIRST, copy, dressOf, now, root, textOf } from './site.js'
const host = $('#make'), front = () => import('./front.js'), mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), hex = c => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join(''), rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))
const bright = c => { const [r, g, b] = c.map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b }, contrast = (a, b) => { const [x, y] = [bright(a), bright(b)].sort((p, q) => q - p); return (x + .05) / (y + .05) }
const DARK = [18, 16, 15], LIGHT = [252, 250, 247], on = g => contrast(g, LIGHT) > contrast(g, DARK) ? LIGHT : DARK, legible = (c, to, g) => { for (let k = 0; k <= 1; k += .05) if (contrast(mix(c, to, k), g) >= 4.6) return mix(c, to, k); return to }
const ACCENTS = ['#c61b36', '#e8662a', '#e2b52c', '#2f8f63', '#2b6be0', '#7d4fd1'], GROUNDS = ['#0c0b0b', '#13233f', '#10362c', '#f5efe2', '#dfe8ee', '#ffffff']
const LETTERS = { sans: ['Plain', 600], grotesk: ['Grotesque', 600], geo: ['Round and even', 700], rounded: ['Soft', 800], condensed: ['Narrow', 600], black: ['Heavy', 400], serif: ['Book', 600], didone: ['Fashion', 700], slab: ['Slab', 600], mono: ['Code', 600], type: ['Typewriter', 700], hand: ['Handwriting', 600], terminal: ['Screen', 400] }
const SHADES = { accent: '--accent', ground: '--ground' }
let source, base, made = {}, file, timer, begun, letters, its

// ---- the file: `key` of `part` in `export const style = { … }`, and `null` for a key of the style itself

function span(text, from) {
  let deep = 0
  for (let i = from; i < text.length; i++) { const c = text[i]; if (c === "'" || c === '"' || c === '`') { for (i++; text[i] !== c; i++) if (text[i] === '\\') i++ } else if (c === '/' && text[i + 1] === '/') i = text.indexOf('\n', i); else if ('{['.includes(c)) deep++; else if ('}]'.includes(c) && !--deep) return [from, i + 1] }
}
function put(text, part, key, value) {
  const [a, b] = span(text, text.indexOf('{', text.indexOf('export const style'))), body = text.slice(a, b), printed = typeof value === 'string' ? `'${value}'` : value
  if (part) {
    const m = new RegExp(`\\b${part}: \\{`).exec(body); if (!m) return `${text.slice(0, a)}{\n  ${part}: { ${key}: ${printed} },${body.slice(1)}${text.slice(b)}`
    const [c, d] = span(body, m.index + m[0].length - 1), inner = body.slice(c, d), had = new RegExp(`(\\b${key}: )('[^']*'|[^,\\s}]+)`)
    return text.slice(0, a) + body.slice(0, c) + (had.test(inner) ? inner.replace(had, (_, k) => k + printed) : `{ ${key}: ${printed},${inner.slice(1)}`) + body.slice(d) + text.slice(b)
  }
  const had = new RegExp(`(\\n  |, )(${key}: )('(?:[^'\\\\]|\\\\.)*'|[^,\\s}]+)`)
  return text.slice(0, a) + (had.test(body) ? body.replace(had, (_, s, k) => s + k + printed) : `{\n  ${key}: ${printed},${body.slice(1)}`) + text.slice(b)
}
const COLORS = { bg: 'bg', surface: 'surface', raised: 'raised', line: 'line', text: 'text', muted: 'muted', accent: 'accent', onAccent: 'on' }
function palette() {
  const c = {}
  if (made.ground) { const g = rgb(made.ground), t = on(g); Object.assign(c, { bg: made.ground, surface: hex(mix(g, t, .035)), raised: hex(mix(g, t, .09)), line: hex(mix(g, t, .2)), text: hex(t), muted: hex(legible(mix(g, t, .55), t, mix(g, t, .09))) }) }
  if (made.accent) Object.assign(c, { accent: made.accent, onAccent: hex(on(rgb(made.accent))) })
  return c
}
function build() {
  let t = put(base, null, 'title', `${name()}, mine`)
  for (const [k, v] of Object.entries(palette())) t = put(t, 'colors', k, v)
  if (made.ground) t = put(t, null, 'dark', on(rgb(made.ground)) === LIGHT)
  if (made.letters) { t = put(t, 'fonts', 'title', made.letters); t = put(t, 'weights', 'title', LETTERS[made.letters][1]) }
  if (made.corners !== undefined) { t = put(t, 'radius', 'control', made.corners); t = put(t, 'radius', 'card', Math.round(made.corners * 1.5)); t = put(t, 'radius', 'pill', made.corners < 3 ? made.corners : 999) }
  if (made.space !== undefined) { const k = made.space; t = put(t, 'control', 'h', 34 + k * 5); t = put(t, 'control', 'pad', 14 + k * 4); t = put(t, 'card', 'pad', 18 + k * 7) }
  if (made.lines !== undefined) t = put(t, null, 'line', made.lines)
  return t
}

// ---- the page

const set = (k, v) => root.style.setProperty(`--${k}`, v)
const read = () => { const s = getComputedStyle(root), v = k => s.getPropertyValue(`--${k}`).trim(); return { ground: v('ground'), letters: ['display', 'heavy', 'fit', 'fit2'].map(v) } }
function wearColors() {
  const first = now().design === FIRST, c = palette()
  // What the design says itself is read once: to ask for it again after each change would make the browser work out the page twice.
  its ??= read()
  const g = first ? null : rgb(made.ground ?? its.ground)
  for (const [k, v] of Object.entries(c)) set(COLORS[k], v)
  // The first design is one colour from edge to edge, so there that colour is what changes.
  if (first && (made.accent || made.ground)) { const g = rgb(made.ground ?? made.accent), t = on(g); set('red', hex(g)); set('deep', hex(mix(g, DARK, .14))); for (const [k, v] of Object.entries({ bg: g, ground: g, text: t, muted: legible(mix(g, t, .75), t, g), line: mix(g, t, .4), surface: mix(g, DARK, .1), raised: mix(g, DARK, .2) })) set(k, hex(v)) }
  else if (made.ground) set('ground', made.ground)
  if (made.accent && g) set('tint', hex(legible(rgb(made.accent), on(g), g)))
}
function wearShapes() {
  if (made.corners !== undefined) { set('corner', `${made.corners}px`); set('card', `${Math.round(made.corners * 1.5)}px`); set('pill', made.corners < 3 ? `${made.corners}px` : '99px') }
  if (made.space !== undefined) set('tall', `${42 + made.space * 4}px`)
  if (made.lines !== undefined) set('stroke', `${made.lines}px`)
}
const faces = new Map(), faceOf = f => { if (!faces.has(f)) { const w = LETTERS[f][1], face = new FontFace(`m-${f}`, `url(${new URL(`fonts/${f}-${w}.woff2`, BASE)})`, { weight: w }); faces.set(f, face.load().then(() => document.fonts.add(face), () => faces.delete(f))) } return faces.get(f) }
// Letters are tried where they are seen, on the headline and what else is set in them. The whole page has them once they are chosen: first
// all of it is told, and then those few let go of theirs, so that nothing is set anew.
const HEADED = '.name, .top nav a, .first :is(h1, .label, .now b, .lead, .acts > *, figcaption)', KEYS = ['display', 'heavy', 'fit', 'fit2']
let headed
const give = (e, l) => { for (const [i, k] of KEYS.entries()) if (l) e.style.setProperty(`--${k}`, l[i]); else e.style.removeProperty(`--${k}`) }
async function wearLetters(f = made.letters, tried) {
  headed = f; if (f) await faceOf(f); if (headed !== f) return
  const k = f && fits(f), l = f && [`m-${f}, sans-serif`, LETTERS[f][1], Math.min(1, .92 * k.fit).toFixed(4), (.92 * k.fit2).toFixed(4)], own = () => { for (const e of $$(HEADED)) give(e, tried && (l ?? from)) }
  // Tried again as they are: those of the design.
  const from = tried && !f && its.letters; if (tried) return own()
  give(root, l); requestAnimationFrame(() => setTimeout(() => { if (headed === f) own() }))
}
// How large the headline may be in other letters, from how wide it is in them.
function fits(f) {
  const c = document.createElement('canvas').getContext('2d'); c.font = `${LETTERS[f][1]} 100px m-${f}`; const up = getComputedStyle(root).getPropertyValue('--case').trim() === 'uppercase', w = s => c.measureText(up ? s.toUpperCase() : s).width / 100
  return { fit: Math.min(.2, 1 / w('Software you change by asking')), fit2: Math.min(.2, 1 / Math.max(w('Software you'), w('change by asking'))) }
}
const live = async text => { const f = await front(); say('…'); const why = await f.dress('styles/mine', text); say(why ? why.replace(/^.*?: /, '') : 'styles/mine, live on the page and in the app.'); return !why }
const say = words => { const s = $('.make output'); if (s) s.textContent = words }
// The page follows at once, the file and the app when it has come to rest for a moment.
function after() { $('.make .back').hidden = false; clearTimeout(timer); timer = setTimeout(settle, 140) }
const settle = () => { clearTimeout(timer); timer = 0; source = file.value = build(); live(source) }
function change(k, v) { made[k] = v; if (k === 'letters') wearLetters(v); else if (k in SHADES) wearColors(); else wearShapes(); after() }
// One of them as it was before, or not set at all.
function put_(k, v) { if (v !== undefined) return change(k, v); delete made[k]; root.removeAttribute('style'); wearColors(); wearShapes(); wearLetters(); after() }

// ---- the controls

const name = () => $(`[data-design-is="${now().design}"]`)?.textContent ?? 'Vampi', dots = (k, l, words) => `<fieldset><legend>${words}</legend>${l.map(c => `<button type="button" class="dot" data-set="${k}" value="${c}" style="--c:${c}" aria-label="${words} ${c}"></button>`).join('')}</fieldset>`, range = (k, words, min, max, v, step = 1) => `<label class="slide">${words}<input type="range" data-set="${k}" min="${min}" max="${max}" step="${step}" value="${v}"></label>`
async function base_() { const id = dressOf(now().design); base = (await textOf(`style/${id}`)).split('\n').slice(3, -2).join('\n') + '\n'; source = base; if (file) file.value = base }
export async function open() {
  if (begun) return
  begun = true
  host.innerHTML = `<h2 class="label">Make it yours</h2><div class="set">${dots('accent', ACCENTS, 'Colour')}${dots('ground', GROUNDS, 'Ground')}<div class="slide">Letters</div>${range('corners', 'Corners', 0, 24, 8)}${range('space', 'Room', -1, 2, 0)}${range('lines', 'Lines', 0, 3, 1)}</div><p class="does"><button class="solid" data-mine>Copy my style</button><button class="plain back" hidden>As it was</button><output></output></p><details><summary>The file this makes</summary><textarea spellcheck="false" autocapitalize="off" aria-label="The file of the style, to change by hand"></textarea></details>`
  file = $('textarea', host)
  for (const [k, words] of [['accent', 'Colour'], ['ground', 'Ground']]) { let had; const b = shade({ label: `${words}: any colour`, value: () => (had = made[k]) ?? getComputedStyle(root).getPropertyValue(SHADES[k]).trim(), change: (c, back) => back ? put_(k, had) : change(k, c) }); $(`[data-set=${k}]`, host).parentElement.append(b) }
  // Each stands in its own letters, which are drawn: thirteen faces would be a lot to fetch for one list.
  letters = drop({ label: 'Letters', list: Object.entries({ '': ['As they are'], ...LETTERS }).map(([value, [title]]) => ({ value, title })), art: () => fetch(new URL('letters.json', BASE)).then(r => r.json()), test: v => { if (v === null) return wearLetters(); its ??= read(); wearLetters(v || null, true) }, choose: v => put_('letters', v || undefined) }); $('div.slide', host).append(letters)
  host.addEventListener('click', e => { const d = e.target.closest('button[data-set]'); if (d) change(d.dataset.set, d.value); if (e.target.closest('[data-mine]')) take(e.target.closest('[data-mine]')); if (e.target.closest('.back')) back() })
  host.addEventListener('input', e => { const k = e.target.dataset?.set; if (k) change(k, +e.target.value); if (e.target === file) { source = file.value; clearTimeout(timer); timer = setTimeout(() => live(source), 300) } })
  for (const w of ['pointerenter', 'focusin']) host.addEventListener(w, () => { front(); import(new URL('copy.js', BASE)) }, { once: true })
  addEventListener('design', reset); await base_()
}
const take = async b => { if (timer) settle(); const m = await import(new URL('copy.js', BASE)), title = m.titleOf(source, 'style'); copy({ text: m.write({ modules: [{ kind: 'style', id: m.named(title), source }] }) }, b) }
function reset() {
  clearTimeout(timer); timer = 0; its = undefined
  if (Object.keys(made).length) { made = {}; root.removeAttribute('style'); $('.make .back').hidden = true; letters.value = '' }
  if ($('.make output')?.textContent) say(''); base_()
}
async function back() { reset(); (await front()).undress(dressOf(now().design)) }
