// What drops down: a list to choose from, and a field to choose a colour in. Both are drawn by the site, in the design that is worn,
// and lie over everything in the top layer. On a phone they come from below.
//
//   const b = drop({ label: 'Letters', list: [{ value: 'mono', title: 'Code' }], choose: v => …, test: v => … })    b.value is what is chosen
//   const c = shade({ label: 'Colour: any colour', value: '#c61b36', change: hex => … })
import { $, $$, calm, rest } from './site.js'

const CSS = `
.over { position: fixed; inset: 0; width: auto; height: auto; max-width: none; max-height: none; margin: 0; padding: 0; border: 0; background: none; color: var(--text); overflow: clip; display: block; z-index: 100; font: 400 15px/1.3 var(--body) }
.over::backdrop { display: none }
.over.low.dim::before { content: ""; position: absolute; inset: 0; background: rgb(0 0 0 / .4) }
.panel { --at: color-mix(in srgb, var(--text) 11%, transparent); position: absolute; display: flex; flex-direction: column; min-width: 190px; max-width: calc(100vw - 16px); padding: 5px; border: var(--rule); border-radius: min(var(--card), 14px); background: linear-gradient(var(--surface), var(--surface)), var(--ground); box-shadow: var(--pop), 0 10px 34px rgb(0 0 0 / .2); will-change: transform, opacity; user-select: none; -webkit-user-select: none }
.panel .says { display: none }
.rows { position: relative; flex: 1 1 auto; min-height: 0; overflow: hidden auto; overscroll-behavior: contain; scrollbar-width: thin; scrollbar-color: color-mix(in srgb, var(--text) 38%, transparent) transparent }
.row { content-visibility: auto; position: relative; display: flex; align-items: center; gap: 11px; height: 36px; padding: 0 38px 0 11px; border-radius: min(var(--corner), 9px); white-space: nowrap; cursor: pointer }
.row[hidden], .kind[hidden] { display: none }
.row > span { overflow: hidden; text-overflow: ellipsis } .row > svg { flex: none; height: 27px; overflow: visible; fill: currentColor }
.row.at { background: var(--at); color: var(--over, inherit) }
.row[aria-selected=true] { font-weight: var(--strong) }
.row[aria-selected=true]::after { content: ""; position: absolute; right: 15px; top: 50%; width: 6px; height: 12px; margin-top: -8px; border: solid; border-width: 0 2px 2px 0; rotate: 42deg }
.three { flex: none; width: 34px; height: 16px; border-radius: min(var(--corner), 5px); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--text) 38%, transparent); background: linear-gradient(90deg, var(--a) 40%, var(--b) 40% 70%, var(--c) 70%) }
.kind { padding: 10px 11px 5px; font-size: 13px; color: var(--muted) } .rows > :first-child .kind { padding-top: 6px }
.none { padding: 12px 11px; color: var(--muted) }
.panel .asked { flex: none; width: 100%; height: 38px; margin: 0 0 5px; padding: 0 11px; border: 1px solid color-mix(in srgb, var(--text) 45%, var(--line)); border-radius: min(var(--corner), 9px); background: var(--ground); color: var(--text); font: inherit; outline-offset: -1px; user-select: auto; -webkit-user-select: auto }
.panel .asked::placeholder { color: var(--muted); opacity: 1 }
.low .panel { left: 0; right: 0; bottom: 0; max-width: none; max-height: calc(100% - 16px); padding: 0 8px calc(8px + env(safe-area-inset-bottom)); border-width: max(1px, var(--stroke)) 0 0; border-radius: min(var(--card), 18px) min(var(--card), 18px) 0 0; font-size: 17px; touch-action: none }
.low .panel .says { flex: none; display: block; position: relative; padding: 23px 12px 11px; font: var(--heavy) 21px/1.1 var(--display) } .low .panel .says::before { content: ""; position: absolute; left: 50%; top: 9px; width: 40px; height: 4px; margin-left: -20px; border-radius: 4px; background: color-mix(in srgb, var(--text) 32%, transparent) }
.low.dim .panel { height: 660px; max-height: min(100% - 16px, 660px) } .low.tries .panel:not(.shade) { height: 600px; max-height: max(58%, min(100% - 16px, 340px)) } .low .rows { touch-action: pan-y } .low .row { height: 48px; padding-inline: 12px 44px } .low .row > svg { height: 32px } .low .panel .asked { height: 46px; margin-bottom: 8px; font-size: 17px } .low .three { width: 42px; height: 20px }
.shade { width: 264px; padding: 12px; gap: 12px }
.shade .plane { position: relative; height: 168px; border-radius: min(var(--corner), 9px); background: linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent), hsl(var(--h) 100% 50%); cursor: crosshair; touch-action: none }
.shade .hue { position: relative; height: 18px; border-radius: min(var(--corner), 9px); background: linear-gradient(to right, #f00, #ff0 16.67%, #0f0 33.33%, #0ff 50%, #00f 66.67%, #f0f 83.33%, #f00); cursor: ew-resize; touch-action: none }
.shade .plane, .shade .hue { box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--text) 30%, transparent) }
.shade i { position: absolute; left: 0; top: 0; width: 18px; height: 18px; margin: -9px; border: 2px solid #fff; border-radius: 50%; box-shadow: 0 0 0 1px rgb(0 0 0 / .55), inset 0 0 0 1px rgb(0 0 0 / .35); background: var(--is); will-change: transform; pointer-events: none } .shade .hue i { top: 50%; width: 10px; height: 24px; margin: -12px -5px; border-radius: 5px; background: hsl(var(--h) 100% 50%) }
.shade .ends { display: flex; gap: 8px } .shade .ends b { flex: none; width: 38px; border-radius: min(var(--corner), 9px); background: var(--is); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--text) 30%, transparent) } .shade .ends .asked { flex: 1; min-width: 0; margin: 0; font-family: var(--mono); font-size: 15px } .shade .ends .asked[aria-invalid=true] { border-style: dashed }
.shade .ends button { flex: none; display: grid; place-items: center; width: 38px; height: 38px; padding: 0; border: 1px solid color-mix(in srgb, var(--text) 45%, var(--line)); border-radius: min(var(--corner), 9px); background: none; color: inherit; cursor: pointer } .shade .ends svg { width: 18px; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round }
.low .shade { width: auto; padding-inline: 16px; padding-bottom: calc(18px + env(safe-area-inset-bottom)); gap: 16px } .low .shade .says { padding-inline: 0; margin-bottom: -14px } .low .shade .plane { height: 190px } .low .shade .hue { height: 28px } .low .shade i { width: 26px; height: 26px; margin: -13px } .low .shade .hue i { width: 14px; height: 36px; margin: -18px -7px; border-radius: 7px } .low .shade .ends > * { height: 46px } .low .shade .ends button { width: 46px }
`
const rules = Object.assign(document.createElement('style'), { textContent: CSS.replace(/\n/g, ' ') }), narrow = matchMedia('(max-width: 700px)')
const el = (tag, cls, a = {}) => { const e = document.createElement(tag); e.className = cls; for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); return e }
const esc = s => s.replace(/[&<"]/g, c => `&#${c.charCodeAt(0)};`), printed = e => e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey
let over = null, count = 0

// ---- what both have: a panel at a button, over everything, until something else is pressed

// `keys` is given every key and says whether it was for it. `shut(kept)` is told when it closes: `kept` is false after Escape.
function float(button, panel, { label, keys, shut, dim, still }) {
  over?.close(false)
  if (!rules.isConnected) document.head.append(rules)
  const low = narrow.matches, host = el('div', `over${low ? ' low' : ''}${dim ? ' dim' : ' tries'}`, { popover: 'manual' }), stop = new AbortController(), on = (at, w, f, o) => at.addEventListener(w, f, { signal: stop.signal, ...o })
  panel.prepend(Object.assign(el('p', 'says', { 'aria-hidden': true }), { textContent: label }))
  host.append(panel); (button.closest('dialog') ?? document.body).append(host); host.showPopover?.()
  let up = false; const most = still ? 440 : 530
  const place = () => {
    const v = self.visualViewport
    if (low) return Object.assign(host.style, { top: `${v?.offsetTop ?? 0}px`, height: `${v?.height ?? innerHeight}px` })
    const r = button.getBoundingClientRect(), w = document.documentElement.clientWidth, h = innerHeight, below = h - r.bottom - 14, above = r.top - 14, s = panel.style
    Object.assign(s, { minWidth: `${Math.max(still ? 272 : 190, Math.round(r.width))}px`, height: '', maxHeight: `${most}px` })
    const wide = panel.offsetWidth, tall = panel.offsetHeight; up = tall > below && above > below
    Object.assign(s, { maxHeight: `${Math.min(most, up ? above : below)}px`, left: `${Math.round(Math.max(8, Math.min(r.left, w - wide - 8)))}px`, top: up ? 'auto' : `${Math.round(r.bottom + 6)}px`, bottom: up ? `${Math.round(h - r.top + 6)}px` : 'auto', transformOrigin: up ? '30% 100%' : '30% 0' })
    // One that is searched keeps its size, however little is found.
    if (still) Object.assign(s, { width: `${wide}px`, height: `${Math.min(tall, up ? above : below)}px` })
  }
  const away = low ? 'translateY(100%)' : `translateY(${up ? 6 : -6}px) scale(.985)`, ease = 'cubic-bezier(.2, .8, .2, 1)'
  const move = open => {
    if (calm.matches) return Promise.resolve()
    const from = { transform: away, ...(!low && { opacity: 0 }) }, m = panel.animate(open ? [from, {}] : [{}, from], { duration: open ? low ? 160 : 140 : low ? 120 : 80, easing: open ? ease : 'ease-in', fill: open ? 'none' : 'forwards' })
    if (low && dim) host.animate(open ? [{ opacity: 0 }, {}] : [{}, { opacity: 0 }], { duration: open ? 160 : 120, fill: open ? 'none' : 'forwards', pseudoElement: '::before' })
    return m.finished.catch(() => {})
  }
  const me = { button, host, low, place, close(kept, leave) {
    if (over !== me) return
    over = null; stop.abort(); button.setAttribute('aria-expanded', 'false')
    if (host.contains(document.activeElement) || leave) button.focus({ preventScroll: true })
    host.inert = true; host.style.pointerEvents = 'none'; shut(!!kept); move(false).then(() => { host.remove(); if (!dim && !over) rest(false) })
  } }
  over = me; button.setAttribute('aria-expanded', 'true'); button.focus({ preventScroll: true }); place()

  on(document, 'keydown', e => {
    if (e.isComposing) return
    e.stopPropagation()
    if (e.key === 'Escape') { e.preventDefault(); me.close(false) } else if (keys(e)) e.preventDefault()
  }, { capture: true })
  let down; on(host, 'pointerdown', e => { down = e.target }); on(host, 'click', e => { e.stopPropagation(); if (e.target === host && down === host) me.close(true) })
  // The page behind stays where it is.
  const rolls = t => { const l = t.closest?.('.rows'); return l && l.scrollHeight > l.clientHeight && l }
  on(host, 'wheel', e => { if (!e.ctrlKey && !rolls(e.target)) e.preventDefault() }, { passive: false })
  on(self, 'resize', () => low === narrow.matches ? place() : me.close(false)); on(self, 'design', () => me.close(false)); on(self, 'popstate', () => me.close(false))
  if (self.visualViewport) for (const w of ['resize', 'scroll']) on(visualViewport, w, () => { if (low) place() })
  if (low) {
    // Pushed down with a finger, it goes.
    let from, last, moves
    on(panel, 'touchstart', e => { const t = e.touches[0]; from = e.touches.length > 1 || e.target.closest('.plane, .hue, input') || (rolls(e.target)?.scrollTop ?? 0) > 0 ? null : { x: t.clientX, y: t.clientY }; last = [e.timeStamp, 0]; moves = false }, { passive: true })
    on(panel, 'touchmove', e => {
      if (!from) return e.target.closest('.rows') || e.preventDefault()
      const t = e.touches[0], y = t.clientY - from.y, x = Math.abs(t.clientX - from.x)
      if (!moves && (y < 0 || x > y)) { if (y < -4 || x > 8) from = null; return }
      if (e.cancelable) e.preventDefault(); moves = true; const now = [e.timeStamp, y]; me.speed = (y - last[1]) / Math.max(1, now[0] - last[0]); last = now; panel.style.transform = `translateY(${Math.max(0, y)}px)`
    }, { passive: false })
    on(panel, 'touchend', () => { if (!moves) return; if (last[1] > 90 || me.speed > .5) return me.close(true); const at = panel.style.transform; panel.style.transform = ''; if (!calm.matches) panel.animate([{ transform: at }, {}], { duration: 140, easing: ease }) })
  }
  move(true); if (!dim) requestAnimationFrame(() => setTimeout(() => { if (over === me) rest(true) }))
  return me
}

// ---- a list

// `list`: { value, title, said, colors, about, group }, or a promise of them. `said` is what the closed button says, `colors` three
// colours. `art` fetches drawings by value that stand in the place of the words, once somebody is near it. Ten or more can be searched, as in
// the app (kit/controls.jsx, which this follows: the same keys, the same mark, from below on a phone). `test` is told what is pointed at, and
// `null` when nothing of it was wanted.
export function drop({ label, value = '', list, art, search, order = l => l, choose, test }) {
  const id = `drop${++count}`, b = el('button', 'drop', { type: 'button', role: 'combobox', 'aria-haspopup': 'listbox', 'aria-expanded': 'false', 'aria-label': label }), says = b.appendChild(document.createElement('span'))
  let at = value, all = [], drawn = {}, near, opening = false
  const say = () => { const o = all.find(o => o.value === at); says.textContent = o?.said ?? o?.title ?? '' }
  b.known = Promise.resolve(list).then(l => { all = l; say() })
  Object.defineProperty(b, 'value', { get: () => at, set: v => { at = v; say() } })

  const come = () => near ??= art?.().then(d => { drawn = d }, () => { near = undefined })
  async function open(key) {
    if (opening || over?.button === b) return
    // The button turns at once. The rows are made first, and shown a moment later, so that neither takes long.
    opening = true; b.setAttribute('aria-expanded', 'true'); await b.known; await Promise.race([come(), new Promise(f => setTimeout(f, 60))])
    const panel = el('div', 'panel'), rows = el('div', 'rows', { role: 'listbox', id, 'aria-label': label }), field = !(search ?? all.length > 9) ? null : el('input', 'asked', { type: 'text', role: 'combobox', 'aria-expanded': 'true', 'aria-controls': id, 'aria-autocomplete': 'list', 'aria-label': `Search: ${label}`, placeholder: 'Search', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', enterkeyhint: 'done' })
    const sorted = order(all), groups = []; for (const o of sorted) { const g = groups.at(-1); if (g && g.name === o.group) g.l.push(o); else groups.push({ name: o.group, l: [o] }) }
    let n = 0; const word = o => drawn[o.value] ? `<svg viewBox="${drawn[o.value][0]}" role="img" aria-label="${esc(o.title)}"><path d="${drawn[o.value][1]}"/></svg>` : `<span>${esc(o.title)}</span>`, row = o => `<div class="row" role="option" id="${id}-${n}" data-n="${n++}" aria-selected="${o.value === at}">${o.colors ? `<i class="three" style="--a:${o.colors[0]};--b:${o.colors[1]};--c:${o.colors[2]}"></i>` : ''}${word(o)}</div>`
    rows.innerHTML = groups.map(g => g.name ? `<div role="group" aria-label="${g.name}"><p class="kind" aria-hidden="true">${g.name}</p>${g.l.map(row).join('')}</div>` : g.l.map(row).join('')).join('') + '<p class="none" hidden>Nothing has that in its name.</p>'
    if (field) panel.append(field); panel.append(rows)
    const lines = $$('.row', rows), names = sorted.map(o => o.title.toLowerCase()), whole = sorted.map(o => `${o.title} ${o.about ?? ''}`.toLowerCase()); let shown = lines, active, tried = at, wait, typed = '', typing
    const of = l => sorted[+l.dataset.n]
    const tries = (v, ms) => { if (!test) return; clearTimeout(wait); wait = setTimeout(() => { if (v !== tried) { tried = v; test(v) } }, ms) }
    const point = (l, by) => {
      if (l === active || !l) return
      active?.classList.remove('at'); active = l; l.classList.add('at'); for (const e of [b, field]) e?.setAttribute('aria-activedescendant', l.id)
      if (by !== 'mouse') { const y = l.offsetTop, h = l.offsetHeight, top = rows.scrollTop, room = rows.clientHeight; if (y < top) rows.scrollTop = l === shown[0] ? 0 : y; else if (y + h > top + room) rows.scrollTop = y + h - room }
      if (by) tries(of(l).value, by === 'mouse' ? 70 : 0)
    }
    const take = l => { if (!l) return; const v = of(l).value, new_ = v !== at; at = v; say(); clearTimeout(wait); me.taken = true; me.close(true); if (new_ || tried !== v) choose?.(v) }
    const find = c => {
      clearTimeout(typing); typing = setTimeout(() => { typed = '' }, 700); typed += c.toLowerCase()
      // The same letter again goes to the next one that starts with it.
      const same = [...typed].every(x => x === typed[0]), word = same ? typed[0] : typed, i = shown.indexOf(active), from = typed.length === 1 || same ? i + 1 : Math.max(0, i)
      point([...shown.slice(from), ...shown.slice(0, from)].find(l => names[+l.dataset.n].startsWith(word)), 'key')
    }
    // One further than the last is the first.
    const by = n => { const i = shown.indexOf(active), all = shown.length; point(shown[Math.abs(n) === 1 ? (i + n + all) % all : Math.max(0, Math.min(all - 1, i + n))], 'key') }
    const keys = e => {
      const page = Math.max(1, Math.floor(rows.clientHeight / (lines[0]?.offsetHeight || 36)) - 1)
      if (e.key === 'Tab') return me.close(false, true), false
      if (e.altKey && e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ' && !field && !typed) return take(active), true
      const n = { ArrowDown: 1, ArrowUp: -1, PageDown: page, PageUp: -page, Home: -1e9, End: 1e9 }[e.key]; if (n && !e.ctrlKey && !e.metaKey) return by(n), true
      if (!field && printed(e)) return find(e.key), true
      if (field && printed(e) && document.activeElement !== field) field.focus({ preventScroll: true })
      return false
    }
    await new Promise(f => setTimeout(f)); opening = false; if (!b.isConnected) return
    const me = float(b, panel, { label, keys, dim: !test, still: !!field, shut: () => { clearTimeout(wait); b.removeAttribute('aria-activedescendant'); b.removeAttribute('aria-controls'); if (!me.taken && tried !== at) test?.(null) } })
    b.setAttribute('aria-controls', id)
    // Drawings that come late take the place of the words; the rows stay as high as they are.
    if (art && !Object.keys(drawn).length) near?.then(() => { for (const l of lines) if (drawn[of(l).value]) l.innerHTML = word(of(l)) })
    const mine = lines.find(l => of(l).value === at) ?? lines[0]; if (mine) { point(mine); rows.scrollTop = Math.max(0, mine.offsetTop - (rows.clientHeight - mine.offsetHeight) / 2) }
    let x, y; rows.addEventListener('pointermove', e => { if (e.pointerType === 'touch' || e.screenX === x && e.screenY === y) return; x = e.screenX; y = e.screenY; point(e.target.closest('.row'), 'mouse') }, { passive: true })
    rows.addEventListener('click', e => take(e.target.closest('.row')))
    if (field) {
      field.addEventListener('input', () => {
        const words = field.value.trim().toLowerCase().split(/\s+/)
        shown = lines.filter((l, i) => !(l.hidden = !words.every(w => whole[i].includes(w)))); const any = !!words[0]
        // What starts with it is meant first.
        for (const k of $$('.kind', rows)) k.hidden = any; $('.none', rows).hidden = !!shown.length; rows.scrollTop = 0
        if (!shown.length) { active?.classList.remove('at'); active = null; field.removeAttribute('aria-activedescendant') } else { const l = any ? shown.find(l => names[+l.dataset.n].startsWith(words[0])) ?? shown[0] : mine; active?.classList.remove('at'); active = null; point(l, any && 'key') }
      })
      if (!me.low) field.focus({ preventScroll: true })
      if (key && field) { field.value = key; field.dispatchEvent(new Event('input')) }
    } else if (key) find(key)
  }
  for (const w of ['pointerenter', 'focus']) b.addEventListener(w, come, { once: true, passive: true })
  b.addEventListener('click', () => open())
  b.addEventListener('keydown', e => { if (['ArrowDown', 'ArrowUp'].includes(e.key)) { e.preventDefault(); e.stopPropagation(); open() } else if (printed(e) && e.key !== ' ') { e.preventDefault(); e.stopPropagation(); open(e.key) } })
  return b
}

// ---- a colour

const toHex = (h, s, v) => { const f = n => { const k = (n + h / 60) % 6; return Math.round((v - v * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255).toString(16).padStart(2, '0') }; return `#${f(5)}${f(3)}${f(1)}` }
const from = hex => { const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255), hi = Math.max(r, g, b), d = hi - Math.min(r, g, b); return [d ? ((hi === r ? (g - b) / d + 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60) % 360 : null, hi ? d / hi : 0, hi] }
const PIPETTE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m13 6 5 5M14.500 7.500 17 5a2.500 2.500 0 0 1 3.500 3.500L18 11M15.500 8.500 6 18l-3 3 1-4 9.500-9.500"/></svg>'

export function shade({ label, value, change }) {
  const b = el('button', 'dot any', { type: 'button', 'aria-haspopup': 'dialog', 'aria-expanded': 'false', 'aria-label': label, title: 'Any colour' })
  b.addEventListener('click', () => {
    b.value = value()
    let [h, s, v] = from(b.value), is = b.value, turn = 0; h ??= 0; const was = is, touched = () => is !== was
    const panel = el('div', 'panel shade', { role: 'dialog', 'aria-label': label })
    panel.innerHTML = `<div class="plane" role="slider" tabindex="0" aria-label="Shade" aria-valuemin="0" aria-valuemax="100"><i></i></div><div class="hue" role="slider" tabindex="0" aria-label="Hue" aria-valuemin="0" aria-valuemax="360"><i></i></div><div class="ends"><b></b><input class="asked" type="text" maxlength="7" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" aria-label="The colour as a number, #rrggbb">${self.EyeDropper ? `<button type="button" aria-label="Take a colour from the screen">${PIPETTE}</button>` : ''}</div>`
    const plane = $('.plane', panel), hue = $('.hue', panel), field = $('input', panel), size = {}
    const paint = () => {
      panel.style.setProperty('--h', h.toFixed(1)); panel.style.setProperty('--is', is)
      plane.firstChild.style.transform = `translate(${s * size.w}px, ${(1 - v) * size.h}px)`; hue.firstChild.style.transform = `translateX(${h / 360 * size.w}px)`
      if (document.activeElement !== field) { field.value = is; field.removeAttribute('aria-invalid') }
      plane.setAttribute('aria-valuenow', Math.round(v * 100)); plane.setAttribute('aria-valuetext', `Strength ${Math.round(s * 100)}, brightness ${Math.round(v * 100)}`); hue.setAttribute('aria-valuenow', Math.round(h))
    }
    // However many moves there are, the page follows once for each picture of the screen.
    const set = () => { is = toHex(h, s, v); turn ||= requestAnimationFrame(() => { turn = 0; paint(); if (is !== b.value) { b.value = is; change(is) } }) }
    const flush = () => { if (turn) { cancelAnimationFrame(turn); turn = 0 } if (is !== b.value) { b.value = is; change(is) } }
    const keys = e => {
      if (e.key === 'Tab') { const l = $$('[tabindex], input, button', panel), i = l.indexOf(document.activeElement); l[(i + (e.shiftKey ? -1 : 1) + l.length) % l.length].focus(); return true }
      if (e.key === 'Enter' && document.activeElement?.tagName !== 'BUTTON') return me.close(true), true
      const n = e.shiftKey ? 10 : 1, a = document.activeElement, x = { ArrowRight: n, ArrowLeft: -n }[e.key] ?? 0, y = { ArrowUp: n, ArrowDown: -n, PageUp: 10, PageDown: -10 }[e.key] ?? 0, end = { Home: 0, End: 1 }[e.key], in_ = k => Math.max(0, Math.min(1, k))
      if (a === plane && (x || y || end !== undefined)) { s = end ?? in_(s + x / 100); v = in_(v + y / 100); return set(), true }
      if (a === hue && (x || y || end !== undefined)) { h = end === undefined ? Math.max(0, Math.min(359.9, h + x + y)) : end * 359.9; return set(), true }
      return false
    }
    const me = float(b, panel, { label: label.split(':')[0], keys, shut: kept => { if (kept) flush(); else if (touched()) { cancelAnimationFrame(turn); is = was; b.value = was; change(was, true) } } })
    const r = plane.getBoundingClientRect(), k = r.width / plane.offsetWidth; size.w = r.width / k; size.h = plane.offsetHeight; paint(); if (!me.low) plane.focus({ preventScroll: true })
    for (const e of [plane, hue]) {
      let box; const to = ev => { const x = Math.max(0, Math.min(1, (ev.clientX - box.left) / box.width)); if (e === hue) h = x * 359.9; else { s = x; v = 1 - Math.max(0, Math.min(1, (ev.clientY - box.top) / box.height)) } set() }
      e.addEventListener('pointerdown', ev => { if (ev.button) return; box = e.getBoundingClientRect(); e.setPointerCapture(ev.pointerId); if (document.activeElement === field) field.blur(); e.focus({ preventScroll: true }); to(ev); ev.preventDefault() })
      e.addEventListener('pointermove', ev => { if (e.hasPointerCapture(ev.pointerId)) to(ev) })
    }
    field.addEventListener('input', () => { const t = field.value.trim().replace(/^#?/, '#'), full = /^#[\da-f]{3}$/i.test(t) ? '#' + [...t.slice(1)].map(c => c + c).join('') : t, ok = /^#[\da-f]{6}$/i.test(full); if (ok) { const [a, c, d] = from(full); h = a ?? h; s = c; v = d; set() } if (ok) field.removeAttribute('aria-invalid'); else field.setAttribute('aria-invalid', 'true') })
    field.addEventListener('blur', paint); field.addEventListener('focus', () => field.select())
    $('button', panel)?.addEventListener('click', () => new EyeDropper().open().then(({ sRGBHex: c }) => { const [a, p, q] = from(c); h = a ?? h; s = p; v = q; set() }, () => {}))
  })
  return b
}
