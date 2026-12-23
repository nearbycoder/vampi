// Turns the pages of docs/PAGES.md into the tree of nodes a client draws. It is plain JavaScript and runs inside
// psychoscript in every client, beside the page's own code. The lab runs the same file on Node.
const set = s => new Set(s.trim().split(/\s+/))
const FONTS = new Set('sans serif mono grotesk geo rounded didone slab display black condensed type hand script pixel terminal'.split(' '))
const BOX = 'w h minW maxW minH maxH grow gap pad align justify bg color border borderW borders radius shadow opacity frost clip x y hover press motion enter label tip cursor onPress onDrag onHover'
const EVENTS = set('onPress onDrag onHover onChange onEnter onClose onSize')
const PRIMS = new Map(Object.entries({
  Col: BOX, Row: BOX + ' wrap', Grid: BOX + ' cols minCol', Stack: BOX, Scroll: BOX + ' dir stick',
  List: BOX + ' items item itemH stick', Layer: BOX + ' place dim onClose',
  Text: 'size weight font color bg italic underline strike upper lines align leading track w minW maxW grow opacity x y select label onPress hover tip mono',
  Entry: 'value onChange onEnter placeholder label type lines focus w h minW maxW grow size font color bg border borderW radius pad align weight off',
  Icon: 'name size color label opacity x y stroke spin tip onPress',
  Image: 'src w h minW maxW grow radius fit label opacity x y onPress',
  Draw: 'w h minW maxW minH maxH grow view label opacity x y bg radius onPress onDrag onHover cursor clip',
  Markdown: 'text w maxW grow size font color', Code: 'text lang lines w maxW grow size bg radius stick',
  Space: 'w h', Outlet: 'w h page params keys radius border borderW shadow label', Preview: 'page w h view style radius border borderW label x y', Trusted: 'do kind w label size icon off',
}).map(([k, v]) => [k, set(v)]))
const INK = 'fill stroke strokeW cap dash opacity motion onPress'
const SHAPES = new Map(Object.entries({
  Path: INK + ' d', Circle: INK + ' cx cy r', Rect: INK + ' x y w h r', Line: INK + ' x1 y1 x2 y2', Arc: INK + ' cx cy r from to',
  Poly: INK + ' points closed', Label: 'x y size weight font color anchor base opacity italic track',
}).map(([k, v]) => [k, set(v)]))
const HOOKS = set('useState useSaved useRef useMemo useEffect useInterval useNow useKey useRecords useRecord useStyle useScreen')
const WORDS = set('Text Entry Markdown Label'), own = '$own'
function stage({ load: source, kits, page, style = 'night', records = {}, size: given = {}, saved = {}, now = 0, app = {}, previews = 2 }) {
  const size = { width: 1200, height: 800, ...given }
  let clock = now, acts = [], uid = 0
  const screen = { width: size.width, height: size.height, narrow: size.width < 720 }
  const slots = new Map(), kept = new Map(), effects = new Map(), timers = new Map(), keys = [], sizes = new Map()
  let db = {}; for (const [k, l] of Object.entries(records)) db[k] = l.map(r => ({ ...r }))
  const modules = new Map()
  let frame = null // the component being drawn: { path, scope, n }
  let handlers = []

  // ---- the names every page can use
  const KIT = name => ({ token: name })
  const hook = f => { const g = (...a) => f(null, ...a); g.as = name => (...a) => f(name, ...a); return g }
  const slot = name => `${need().path}|${name ?? '#' + need().n++}`
  const need = () => { if (!frame) throw Error('A hook runs only while a component is drawn'); return frame }
  const mine = kind => kind.startsWith('./') ? `${need().home}/${kind.slice(2)}` : kind
  const rowsOf = kind => db[kind] ??= []
  // Rows are never changed in place, so what a question gave stays right until its kind changes.
  const versions = new Map(), asked = new Map(), bump = kind => versions.set(kind, (versions.get(kind) ?? 0) + 1)
  const holds = (r, words) => { const all = [r.title, r.name, r.about, r.words, r.text].filter(Boolean).join(' ').toLowerCase(); return words.every(w => all.includes(w)) }
  const answer = (kind, q) => {
    const key = `${kind} ${JSON.stringify(q)}`, l = rowsOf(kind), had = asked.get(key)
    if (had && had.from === l && had.n === l.length && had.version === versions.get(kind)) return had.rows
    let rows = l; const words = (q.find ?? '').toLowerCase().split(/\s+/).filter(Boolean)
    if (words.length) rows = rows.filter(r => holds(r, words))
    if (q.where) rows = rows.filter(r => same(r, q.where))
    if (q.sort) rows = table(kind)([...rows]).by(q.sort)
    if (q.limit !== undefined) rows = q.limit < 0 ? rows.slice(q.limit) : rows.slice(0, q.limit)
    if (asked.size > 200) asked.clear()
    asked.set(key, { from: l, n: l.length, version: versions.get(kind), rows })
    return rows
  }
  // A long list is made once and handed out as it is, so a draw does not copy it. It cannot be sorted in place.
  const longs = new WeakMap(), long = (kind, rows) => { let l = longs.get(rows); if (!l) longs.set(rows, l = Object.freeze(table(kind)([...rows]))); return l }
  const same = (r, w) => Object.entries(w).every(([k, v]) => v === undefined ? true : Array.isArray(v) ? v.includes(r[k]) : r[k] === v)
  const table = kind => {
    const change = (what, id, fields) => { bump(kind); acts.push({ [what]: `${kind}/${id}`, fields }); state.dirty = true }
    const api = l => {
      const add = (n, f) => Object.defineProperty(l, n, { value: f, enumerable: false })
      add('where', w => api(l.filter(r => same(r, w))))
      add('by', f => { const down = f[0] === '-', k = down ? f.slice(1) : f; return api([...l].sort((a, b) => ((a[k] ?? '') > (b[k] ?? '') ? 1 : (a[k] ?? '') < (b[k] ?? '') ? -1 : 0) * (down ? -1 : 1))) })
      add('get', id => l.find(r => r.id === id))
      add('add', f => { const id = String(f.id ?? `n${++uid}`), r = { ...f, id }; rowsOf(kind).push(r); change('add', id, f); return id })
      add('put', (id, f) => { const t = rowsOf(kind), i = t.findIndex(r => r.id === id); if (i < 0) t.push({ ...f, id }); else t[i] = { ...t[i], ...f }; change('put', id, f) })
      add('remove', id => { const t = rowsOf(kind), i = t.findIndex(r => r.id === id); if (i >= 0) t.splice(i, 1); change('del', id) })
      return l
    }
    return api
  }
  const state = { dirty: false }
  const hooks = {
    useState: hook((name, first) => { const k = slot(name); if (!slots.has(k)) slots.set(k, typeof first === 'function' ? first() : first); return [slots.get(k), v => { slots.set(k, typeof v === 'function' ? v(slots.get(k)) : v); state.dirty = true }] }),
    useSaved: hook((_, key, first) => { const k = mine(key.startsWith('./') ? key : './' + key); if (typeof first === 'function') { const f = `first ${k}`; if (!slots.has(f)) slots.set(f, first()); first = slots.get(f) } return [k in saved ? saved[k] : first, v => { saved[k] = typeof v === 'function' ? v(k in saved ? saved[k] : first) : v; state.dirty = true }] }),
    useRef: hook((name, first) => { const k = slot(name); if (!kept.has(k)) kept.set(k, { current: first }); return kept.get(k) }),
    useMemo: hook((name, f, deps) => { const k = slot(name), had = kept.get(k); if (had && deps && had.deps.length === deps.length && had.deps.every((d, i) => Object.is(d, deps[i]))) return had.value; const value = f(); kept.set(k, { value, deps }); return value }),
    useEffect: hook((name, f, deps) => { effects.set(slot(name), { f, deps }) }),
    useInterval: hook((name, f, ms) => { if (ms != null && ms !== false) timers.set(slot(name), { f, ms: Math.max(16, ms) }) }),
    useNow: hook((name, ms = 1000) => { timers.set(slot(name), { f: () => { state.dirty = true }, ms: Math.max(16, ms) }); return clock }),
    useKey: hook((_, key, f) => { need(); for (const k of [key].flat()) keys.push([k, f]) }),
    useRecords: hook((_, kind, q = {}) => { kind = mine(kind); const rows = answer(kind, q); return rows.length > 1000 ? long(kind, rows) : table(kind)([...rows]) }),
    useRecord: hook((_, kind, id) => { kind = mine(kind); const r = rowsOf(kind).find(r => r.id === id); return r && { ...r } }),
    useStyle: hook(() => need().scope.style),
    useScreen: hook(() => screen),
  }
  const act = (name, ...args) => { acts.push({ app: name, args }); state.dirty = true }
  const appApi = { page: { id: page, title: '' }, params: {}, pages: [], person: 'You', open: (id, params) => act('open', id, params), back: () => act('back'), ask: (text, o) => act('ask', text, o), copy: t => act('copy', t), link: u => act('link', u), notify: t => act('notify', t), do: (...a) => act('do', ...a), setStyle: s => act('setStyle', s), ...app }
  const pad = n => String(n).padStart(2, '0')
  // Dates are as in JavaScript: `getHours` and `today` are in the person's own time zone.
  const box = {
    ...hooks, app: appApi, screen,
    $el: (type, props, ...kids) => ({ [own]: 1, type, props: props ?? {}, kids }), Fragment: 'fragment',
    today: (days = 0) => { const d = new Date(clock); d.setDate(d.getDate() + days); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` },
    now: () => clock, useStyle: hooks.useStyle, Styled: { styled: true },
  }
  for (const p of PRIMS.keys()) box[p] = { prim: p }
  for (const s of SHAPES.keys()) box[s] = { shape: s }

  // ---- modules
  // `source(path)` gives a module as a function of (module, exports, require), or undefined.
  const load = path => {
    if (modules.has(path)) return modules.get(path)
    const run = source(path)
    if (!run) throw Error(`There is no module "${path}"`)
    const m = { path, exports: {} }, mod = { exports: m.exports }
    modules.set(path, m)
    run(mod, mod.exports, name => load(name).exports)
    m.exports = mod.exports
    for (const f of Object.values(m.exports)) if (typeof f === 'function') home.set(f, path)
    // A style replaces a part of the screens by its name, as it does with the kit's.
    if (path.startsWith('screens/')) for (const [n, f] of Object.entries(m.exports)) if (typeof f === 'function') part.set(f, n === 'default' ? f.name : n)
    return m
  }
  const home = new Map(), part = new Map()
  const instead = (f, scope) => { const n = part.get(f), g = n && scope.parts[n]; return g && g !== f ? { f: g, scope: { ...scope, parts: { ...scope.parts, [n]: undefined } } } : { f, scope } }
  // `kits` says which parts each file of the kit has: { 'kit/show': ['Badge', …] }.
  const kit = {}
  for (const n of Object.values(kits).flat()) if (!(n in box)) box[n] = KIT(n)
  const loadKit = () => { for (const p of Object.keys(kits)) for (const [n, f] of Object.entries(load(p).exports)) kit[n] = f }

  // ---- styles: a scope is a style laid over the one around it, with the parts it replaces
  const merge = (a, b) => { const o = { ...a }; for (const [k, v] of Object.entries(b ?? {})) o[k] = v && typeof v === 'object' && !Array.isArray(v) && a?.[k] && typeof a[k] === 'object' ? { ...a[k], ...v } : v; return o }
  const scopeOf = (over, s) => {
    if (!s) return over
    const found = typeof s === 'string' ? load(s.includes('/') ? s : `styles/${s}`).exports : null
    const { style: st = {}, ...parts } = found ?? { style: s }
    const base = found ? scopes.base : over
    const { default: _, ...rest } = parts
    // A style named by its id starts afresh; an object only changes what is around it.
    // A page that turns light or dark and names no colours for good and bad gets ones that can be read there.
    const turned = typeof st.dark === 'boolean' && st.dark !== base.style.dark && base.style.colors
    const own = turned ? { ...st, colors: { ...(st.dark ? { good: '#7fb394', warn: '#d6a65a', bad: '#ee7f76' } : { good: '#2f6b47', warn: '#855a0a', bad: '#b3261e' }), ...st.colors } } : st
    return { style: merge(base.style, own), parts: found ? { ...rest } : over.parts }
  }
  const scopes = { base: { style: {}, parts: {} } }
  let root = scopes.base

  const inkOf = (c, st, where) => {
    if (c == null || c === false || c === 'none') return undefined
    if (typeof c === 'object') { if (c.from) return { from: inkOf(c.from, st, where), ...(c.via ? { via: inkOf(c.via, st, where) } : {}), to: inkOf(c.to, st, where), angle: c.angle ?? 180 }; throw Error(`${where}: a colour is a name, "#rrggbb" or { from, to, angle }`) }
    const [n, part] = String(c).split('/'), base = st.colors[n] ?? n
    if (typeof base === 'object') return inkOf(base, st, where)
    let hex = base[0] === '#' ? base : null; if (!hex) throw Error(`${where}: there is no colour "${c}"`)
    if (hex.length === 4) hex = '#' + [...hex.slice(1)].map(x => x + x).join('')
    if (!/^#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$/.test(hex)) throw Error(`${where}: "${c}" is not a colour`)
    if (part !== undefined) hex = hex.slice(0, 7) + Math.round(Math.max(0, Math.min(100, +part)) * 2.55).toString(16).padStart(2, '0')
    return hex.toLowerCase()
  }
  const lookOf = (p, st, where) => {
    const o = {}
    for (const [k, v] of Object.entries(p)) {
      if (v === undefined || v === null || k === 'key' || k === 'children') continue
      if (['bg', 'color', 'border', 'fill', 'stroke'].includes(k) && !(k === 'stroke' && typeof v === 'number')) { const c = inkOf(v, st, where); if (c !== undefined) o[k] = c }
      else if (k === 'hover' || k === 'press') o[k] = lookOf(v, st, where)
      else if (k === 'size') o[k] = typeof v === 'number' ? v : st.sizes[v] ?? (() => { throw Error(`${where}: there is no size "${v}"`) })()
      else if (k === 'font') { const f = st.fonts[v] ?? v; if (!FONTS.has(f)) throw Error(`${where}: there is no font "${f}"`); o[k] = f }
      else if (k === 'radius') o[k] = typeof v === 'string' ? st.radius[v] ?? (() => { throw Error(`${where}: there is no radius "${v}"`) })() : v
      else if (k === 'shadow') { const s = typeof v === 'string' ? st.shadow[v] : v === true ? st.shadow.card : v; if (s) o[k] = { x: 0, y: 4, blur: 12, ...s, color: inkOf(s.color ?? '#00000055', st, where) } }
      else if (k === 'weight') o[k] = typeof v === 'string' ? { light: 300, normal: 400, medium: 500, semibold: 600, bold: 700, black: 900 }[v] ?? 400 : v
      else if (!EVENTS.has(k)) o[k] = v
    }
    return o
  }

  // ---- drawing
  let count = 0
  const words = x => typeof x === 'number' ? String(x) : x
  const inside = (kids, path, scope, at, home, up) => {
    const out = []; let run = null
    const add = (x, i) => {
      if (x == null || x === true || x === false || x === '') return
      if (Array.isArray(x)) { x.forEach((y, j) => add(y, y?.props?.key !== undefined ? `${i}` : `${i}.${j}`)); return }
      if (typeof x === 'string' || typeof x === 'number') { if (run) run.text += words(x); else out.push(run = { bare: true, text: words(x) }); return }
      if (typeof x === 'function') throw Error(`${path}: a function cannot be shown; call it or give it to a component`)
      if (!x[own]) throw Error(`${path}: an object cannot be shown: ${JSON.stringify(x).slice(0, 60)}`)
      run = null
      out.push(...one(x, `${path}/${x.props.key ?? i}`, scope, home, up))
    }
    kids.forEach(add)
    return out
  }
  const component = (f, props, path, scope, h) => {
    const was = frame, name = f.name || 'Part'; frame = { path: `${path}:${name}`, scope, n: 0, home: h }
    if (++depth > 200) throw Error(`${path}: components are nested too deeply`)
    try { const made = f(props); frame = null; return inside([made], `${path}:${name}`, scope, 0, h) } finally { frame = was; depth-- }
  }
  let depth = 0
  const homeOf = (f, h) => { const p = home.get(f); return p?.startsWith('apps/') || p?.startsWith('pages/') ? p.split('/')[1] : h }
  const one = (el, path, scope, h, up) => {
    if (++count > 20000) throw Error('The page draws more than 20000 parts')
    const { type, props } = el, kids = el.kids.length ? el.kids : props.children === undefined ? [] : [props.children]
    if (type === 'fragment') return inside(kids, path, scope, 0, h, up)
    if (type === undefined || type === null) throw Error(`${path}: this component does not exist`)
    if (typeof type === 'string') throw Error(`${path}: <${type}> is an HTML tag; use the components of the guide`)
    if (typeof type === 'function') { const use = instead(type, scope); return component(use.f, kids.length ? { ...props, children: kids.length === 1 ? kids[0] : kids } : props, path, use.scope, homeOf(type, h)) }
    if (type.token) {
      const f = scope.parts[type.token] ?? kit[type.token]; if (!f) throw Error(`${path}: there is no <${type.token}>`)
      return component(f, kids.length ? { ...props, children: kids.length === 1 ? kids[0] : kids } : props, `${path}`, scope, h)
    }
    if (type.styled) for (const k of Object.keys(props)) if (k !== 'with' && k !== 'key' && k !== 'children') throw Error(`<Styled> has no property "${k}"; give it with={…}`)
    if (type.styled) return inside(kids, path, scopeOf(scope, props.with), 0, h, up)
    const name = type.prim ?? type.shape, st = scope.style, where = `<${name}>`
    const known = (type.prim ? PRIMS : SHAPES).get(name)
    for (const k of Object.keys(props)) if (!known.has(k) && k !== 'key' && k !== 'children') throw Error(`${where} has no property "${k}"`)
    const n = { t: name.toLowerCase(), k: path, ...lookOf(props, st, where) }
    // Words inside a page or preview with its own style cannot rely on what the whole screen is set in.
    if (st !== root.style && up !== 'text' && WORDS.has(name)) { n.font ??= st.fonts.body; n.size ??= st.sizes.md }
    for (const e of EVENTS) if (props[e] !== undefined && props[e] !== null && props[e] !== false) { if (typeof props[e] !== 'function') throw Error(`${where}: ${e} takes a function`); (n.on ??= {})[e.slice(2).toLowerCase()] = handlers.push(props[e]) - 1 }
    if (name === 'Text') { const bits = inside(kids, path, scope, 0, h, 'text'); if (bits.every(b => b.bare)) n.text = bits.map(b => b.text).join(''); else n.runs = bits.flatMap(b => b.bare ? { text: b.text } : b.runs ? b.runs.map(({ ...r }) => { const { runs, t, k, ...look } = b; return { ...look, ...r, on: r.on ?? b.on } }) : b); return [n] }
    if (name === 'Outlet') return [outletNode(n, props, path, kids, scope, h)]
    if (name === 'Preview') return [previewNode(n, props, path, kids, scope, h)]
    if (name === 'Trusted') { const [bg, ink, line] = { primary: ['accent', 'onAccent'], danger: ['bad/15', 'bad'], quiet: [null, 'muted'], outline: [null, 'text', 'line'], off: ['muted/15', 'muted'] }[n.off ? 'off' : n.kind] ?? ['raised', 'text', 'line']; n.skin = { bg: inkOf(bg, st, where) ?? 'transparent', color: inkOf(ink, st, where), border: inkOf(line ?? bg, st, where) ?? 'transparent', line: st.line, radius: st.radius.control, h: (screen.narrow ? 40 : st.control.h) - (props.size === 'sm' ? 6 : 0), pad: st.control.pad, size: st.sizes.sm, weight: st.weights.label }; delete n.size; return [n] }
    if (name === 'Label') { if (n.anchor === 'middle') n.anchor = 'center'; if (n.base === 'center') n.base = 'middle' }
    if (name === 'Label' || name === 'Markdown' || name === 'Code') {
      if (kids.length) n.text = inside(kids, path, scope, 0, h, 'text').map(b => { if (!b.bare) throw Error(`${where} holds words only`); return b.text }).join('')
      return [n]
    }
    if (name === 'List') {
      const items = typeof props.items === 'number' ? { length: props.items, slice: (a, b) => Array.from({ length: Math.max(0, Math.min(b, props.items) - a) }, (_, i) => a + i) } : props.items ?? [], high = props.itemH ?? 44, view = Math.min(60, Math.ceil((sizes.get(path)?.h ?? (typeof props.h === 'number' ? props.h : screen.height)) / high) + 4), from = Math.max(0, Math.min(items.length - view, (sizes.get(path)?.from ?? 0)))
      delete n.items; delete n.item; n.count = items.length; n.from = from; n.itemH = high
      n.kids = items.slice(from, from + view).flatMap((x, i) => inside([props.item(x, from + i)], `${path}/${x?.id ?? from + i}`, scope, 0, h))
      return [n]
    }
    if (name === 'Draw') {
      const real = sizes.get(path), sz = real ? { w: real.w / (still?.s ?? 1), h: real.h / (still?.s ?? 1) } : { w: typeof props.w === 'number' ? props.w : 320, h: typeof props.h === 'number' ? props.h : 160 }
      const f = kids.length === 1 && typeof kids[0] === 'function' ? kids[0] : null; if (f) { n.sized = true; still?.sized.push([path, real?.w, real?.h]) } if (still) n.was = [sz.w, sz.h]
      n.kids = inside(f ? [f(sz)] : kids, path, scope, 0, h).filter(k => { if (k.bare) throw Error('<Draw> holds shapes; put words in <Label>'); return true })
      return [n]
    }
    const made = inside(kids, path, scope, 0, h)
    for (const b of made) if (b.bare) { b.t = 'text'; b.k = path + '/words'; delete b.bare }
    if (made.length) n.kids = made
    return [n]
  }
  let outlet = null

  // ---- pages inside other things
  // What a page sees as `screen` is the room it has, not the window.
  const inRoom = (w, h, f) => { const was = { ...screen }; Object.assign(screen, { width: w, height: h, narrow: w < 720 }); try { return f() } finally { Object.assign(screen, was) } }
  const inPage = (page, params, f) => { const was = [appApi.page, appApi.params]; appApi.page = page; appApi.params = params; try { return f() } finally { [appApi.page, appApi.params] = was } }
  const pageOf = (path, over) => { const m = load(path), f = m.exports.default, meta = m.exports.page ?? {}, use = instead(f, scopeOf(over, meta.style)); return { ...use, home: homeOf(f, path), page: { id: path, title: meta.title ?? '' }, samples: m.exports.samples } }
  const outletNode = (n, props, path, kids, scope, h) => {
    let o = outlet
    // A page whose code is not here yet shows what stands inside the Outlet until it is.
    if (props.page) try { o = pageOf(props.page, root) } catch (e) { const st = root.style; return { w: 'fill', h: 'fill', ...n, t: 'scroll', params: undefined, keys: undefined, page: props.page, clip: true, bg: inkOf('bg', st, 'page'), color: inkOf('text', st, 'page'), kids: inside(kids, path, scope, 0, h).filter(b => !b.bare) } }
    if (!o) return n
    const num = (v, or) => typeof v === 'number' ? v : or, st = o.scope.style
    const draw = () => component(o.f, {}, `${path}/${o.page.id}`, o.scope, o.home)
    // A page beside others does not hear the keys, and one that fails says so in its own place: the frame stays.
    const heard = keys.length, inIt = () => inRoom(num(props.w, screen.width), num(props.h, screen.height), () => props.page ? inPage(o.page, props.params ?? {}, draw) : draw())
    let made; if (!props.page) made = inIt(); else try { made = inIt() } catch (e) { made = [{ t: 'text', k: path + '/failed', text: e.message, size: st.sizes.sm }] }
    if (props.keys === false) keys.length = heard
    n.kids = made.map(b => b.bare ? { t: 'text', k: path + '/words', text: b.text } : b)
    return { w: 'fill', h: 'fill', ...n, t: 'scroll', params: undefined, keys: undefined, page: o.page.id, clip: true, bg: inkOf('bg', st, 'page'), color: inkOf('text', st, 'page') }
  }
  // A picture of a page made of its own code: drawn as if it had `view` points, then made small. Nothing in it
  // answers, runs or sends. An app of the library shows its samples and a page of the person what is in it.
  const stills = new Map()
  const LONG = set('w h minW maxW minH maxH gap pad radius borderW x y size track itemH frost')
  const smaller = (n, s) => {
    if (n.t === 'layer') return null
    const o = {}, num = v => typeof v === 'number' ? v * s : Array.isArray(v) ? v.map(num) : v
    for (const [k, v] of Object.entries(n)) if (!['on', 'kids', 'hover', 'press', 'runs', 'enter', 'motion', 'focus'].includes(k)) o[k] = LONG.has(k) ? num(v) : v
    if (n.t === 'icon') o.size ??= 18 * s
    if (n.t === 'code') o.size ??= 13 * s
    if (n.shadow) o.shadow = { ...n.shadow, x: n.shadow.x * s, y: n.shadow.y * s, blur: n.shadow.blur * s }
    if (n.border && n.borderW === undefined) o.borderW = s
    if (n.t === 'draw') { o.view = n.view ?? n.was; delete o.was; o.kids = n.kids; return o }
    if (n.runs) o.runs = n.runs.map(r => ({ ...r, on: undefined, size: num(r.size), track: num(r.track) }))
    if (n.kids) o.kids = n.kids.map(k => smaller(k, s)).filter(Boolean)
    return o
  }
  let made = 0, still = null
  const previewNode = (n, props, path, kids, scope, h) => {
    const view = props.view ?? [1200, 800], w = props.w, high = props.h ?? Math.round(w * view[1] / view[0]), s = w / view[0], id = props.page
    const mineToo = id.startsWith('pages/'), key = `${id} ${w} ${view} ${typeof props.style === 'object' ? JSON.stringify(props.style) : props.style ?? style}`
    const had = stills.get(key), fresh = had && !mineToo && had.sized.every(([k, a, b]) => { const z = sizes.get(k); return !z || z.w === a && z.h === b })
    let pic = fresh ? had : null
    if (!pic && !still && made < previews) {
      made++
      const was = { db, handlers, effects: new Map(effects), timers: new Map(timers), keys: [...keys] }
      try {
        const o = pageOf(id, props.style ? scopeOf(scopes.base, props.style) : root)
        still = { s, sized: [] }
        if (!mineToo) { db = {}; asked.clear(); seed(o.samples, o.home) }
        const kids = inRoom(view[0], view[1], () => inPage(o.page, {}, () => component(o.f, {}, `still:${key}`, o.scope, o.home)))
        const text = o.scope.style.fonts.body, size = o.scope.style.sizes.md
        const fill = b => { if (['text', 'entry', 'markdown'].includes(b.t)) { b.font ??= text; b.size ??= size } b.kids?.forEach(fill); return b }
        pic = { kids: kids.filter(b => !b.bare).map(b => smaller(fill(b), s)).filter(Boolean), sized: still.sized, bg: inkOf('bg', o.scope.style, 'page'), color: inkOf('text', o.scope.style, 'page') }
        if (stills.size > 300) stills.delete(stills.keys().next().value)
        stills.set(key, pic)
      } catch (e) { pic = { failed: e.message }; stills.set(key, { ...pic, sized: [] }) }
      finally { still = null; if (!mineToo) { db = was.db; asked.clear() } handlers = was.handlers; effects.clear(); timers.clear(); for (const [k, v] of was.effects) effects.set(k, v); for (const [k, v] of was.timers) timers.set(k, v); keys.length = 0; keys.push(...was.keys) }
    }
    pic ??= had
    if (!pic && !still) timers.set('stills', { f: () => { state.dirty = true }, ms: 16 })
    const box = { t: 'col', k: path, w, h: high, clip: true, still: id }
    for (const k of ['x', 'y', 'radius', 'border', 'borderW', 'label']) if (n[k] !== undefined) box[k] = n[k]
    if (pic && !pic.failed) return { ...box, bg: pic.bg, color: pic.color, kids: pic.kids }
    return { ...box, kids: inside(kids, path, scope, 0, h).filter(b => !b.bare) }
  }
  const seed = (samples, h) => { for (const [k, l] of Object.entries(samples ?? {})) { const kind = k.startsWith('./') ? `${h}/${k.slice(2)}` : k; if (!rowsOf(kind).length) { db[kind] = l.map((r, i) => ({ id: String(r.id ?? `s${i + 1}`), ...r })); bump(kind) } } }
  const engine = {
    names: box, get db() { return db }, slots, saved, acts, sizes, page: null, meta: null,
    // Called once the names above are in reach of the modules, and again after an edit.
    begin(s = style) { style = s; modules.clear(); home.clear(); part.clear(); stills.clear(); loadKit(); scopes.base = scopeOf({ style: {}, parts: {} }, load('styles/night').exports.style); root = scopeOf(scopes.base, style); return engine },
    forget(paths) { stills.clear(); for (const p of paths) modules.delete(p) },
    draw() {
      handlers = []; made = 0; keys.length = 0; effects.clear(); timers.clear(); count = 0; state.dirty = false
      const m = load(page), P = m.exports.default; engine.meta = m.exports.page ?? {}
      if (typeof P !== 'function') throw Error(`${page}: export default a component`)
      if (!engine.seeded) { engine.seeded = true; seed(m.exports.samples, homeOf(P, page)); if (engine.shell) seed(load('screens/shell').exports.samples, 'shell') }
      const { f: Now, scope } = instead(P, scopeOf(root, engine.meta.style))
      const h0 = homeOf(P, page)
      appApi.page = { id: page, title: engine.meta.title ?? '', ...app.page }
      let tree
      if (engine.shell) { outlet = { f: Now, scope, home: h0, page: appApi.page }; const s = root.parts.Shell ?? kit.Shell ?? load('screens/shell').exports.default; tree = component(s, {}, 'shell', root, 'shell') }
      else tree = component(Now, {}, 'page', scope, h0)
      engine.scope = engine.shell ? root : scope
      // Effects run once the screen is there, and draw again when they changed something.
      const ran = engine.ran ??= new Map()
      for (const [k, e] of effects) { const had = ran.get(k); if (had && e.deps && had.deps && had.deps.length === e.deps.length && had.deps.every((d, i) => Object.is(d, e.deps[i]))) continue; had?.stop?.(); const stop = e.f(); ran.set(k, { deps: e.deps, stop: typeof stop === 'function' ? stop : null }) }
      for (const [k, e] of ran) if (!effects.has(k)) { e.stop?.(); ran.delete(k) }
      if (state.dirty && (engine.again = (engine.again ?? 0) + 1) < 25) return engine.draw()
      if (engine.again >= 25) throw Error('The page changes its own state every time it is drawn')
      engine.again = 0
      return engine.tree = { style: { bg: inkOf('bg', engine.scope.style, 'page'), text: inkOf('text', engine.scope.style, 'page'), accent: inkOf('accent', engine.scope.style, 'page'), font: engine.scope.style.fonts.body, size: engine.scope.style.sizes.md }, kids: tree.map(b => b.bare ? { t: 'text', k: 'words', text: b.text } : b) }
    },
    // Runs what a person did: `n.on.press` and so on hold the number of what to run.
    fire(id, ...args) { const f = handlers[id]; if (!f) return; f(...args); return state.dirty },
    key(k) { for (const [q, f] of [...keys]) if (q === k || q === '*') f(k); return state.dirty },
    pass(ms) { const end = clock + ms, due = new Map([...timers].map(([k, t]) => [k, clock + t.ms])); while (true) { const next = [...due].sort((a, b) => a[1] - b[1])[0]; if (!next || next[1] > end) break; clock = next[1]; const t = timers.get(next[0]); if (t) { t.f(); due.set(next[0], clock + t.ms) } else due.delete(next[0]); if (state.dirty) engine.draw() } clock = end },
    resize(w, h) { size.width = screen.width = w; size.height = screen.height = h; screen.narrow = w < 720 },
  }
  return engine
}
