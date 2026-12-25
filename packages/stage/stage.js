// Turns the pages of docs/PAGES.md into the tree of nodes a client draws. It is plain JavaScript and runs inside
// psychoscript in every client, beside the page's own code. The lab runs the same file on Node.
//
// `fast` is what Blood does in the clients (vendor/psychoscript/src/page/fast.blood): it makes nodes, picks records
// and tells whether a component was given the same as before. Then only what changed is drawn again. On Node there is
// no `fast`: everything is drawn every time, which gives the same tree and is what the engine is compared with.
const set = s => new Set(s.trim().split(/\s+/))
const FONTS = new Set('sans serif mono grotesk geo rounded didone slab display black condensed type hand script pixel terminal'.split(' '))
const BOX = 'w h minW maxW minH maxH grow gap pad align justify bg color border borderW borders radius shadow opacity frost clip x y hover press motion enter label tip cursor onPress onDrag onHover onWheel'
const EVENTS = set('onPress onDrag onHover onChange onEnter onClose onSize onWheel')
const PRIMS = new Map(Object.entries({
  Col: BOX, Row: BOX + ' wrap', Grid: BOX + ' cols minCol', Stack: BOX, Scroll: BOX + ' dir stick to',
  List: BOX + ' items item itemH stick to', Layer: BOX + ' place dim onClose',
  Text: 'size weight font color bg italic underline strike upper lines align leading track w minW maxW minH grow pad opacity x y turn select label onPress hover tip mono',
  Entry: 'value onChange onEnter placeholder label type lines focus w h minW maxW grow size font color bg border borderW borders radius pad align weight italic leading track mono off',
  Icon: 'name size color label opacity x y stroke spin tip onPress',
  Image: 'src w h minW maxW grow radius fit label opacity x y onPress',
  Draw: 'w h minW maxW minH maxH grow view label opacity x y bg radius onPress onDrag onHover onWheel cursor clip',
  Markdown: 'text w maxW grow size font color', Code: 'text lang lines w maxW grow size bg radius stick',
  Space: 'w h', Outlet: 'w h page params keys radius border borderW shadow label', Embed: 'page params w h minW maxW minH maxH grow radius border borderW shadow bg pad label keys', Preview: 'page w h view style frame radius border borderW label x y', Trusted: 'do kind w label size icon off',
}).map(([k, v]) => [k, set(v)]))
const INK = 'fill stroke strokeW cap dash opacity motion turn onPress'
const SHAPES = new Map(Object.entries({
  Path: INK + ' d evenodd', Circle: INK + ' cx cy r', Rect: INK + ' x y w h r', Line: INK + ' x1 y1 x2 y2', Arc: INK + ' cx cy r from to',
  Poly: INK + ' points closed evenodd', Label: 'x y size weight font color anchor base opacity italic track turn', Group: 'x y turn clip',
}).map(([k, v]) => [k, set(v)]))
const HOOKS = set('useState useSaved useRef useMemo useEffect useInterval useNow useKey useRecords useRecord useStyle useScreen useWindowButtons useAudio')
const WORDS = set('Text Entry Markdown Label'), own = '$own'
function stage({ load: source, kits, page, style = 'night', records = {}, size: given = {}, saved = {}, now = 0, app = {}, previews = 2, fast = null, hosted = false }) {
  const size = { width: 1200, height: 800, ...given }
  let clock = now, acts = [], uid = 0
  const screen = { width: size.width, height: size.height, narrow: size.width < 720, phone: size.width < 720 }
  const slots = new Map(), kept = new Map(), sizes = new Map()
  let db = {}; for (const [k, l] of Object.entries(records)) db[k] = l.map(r => ({ ...r }))
  const modules = new Map()

  // ---- what is drawn
  // Every component on the screen has a record: what it was given (`f`, `scope`, `home`, `room`), what it asked for
  // (`asked`, `saved`, `clock`), what it set up (`effects`, `timers`, `keys`), the components in it and the nodes it
  // made. When none of that changed, its nodes are used again.
  let comps = new Map(), top = null, frame = null, owner = null // `frame` while its function runs, `owner` while its nodes are made
  let draws = 0, ids = 0, whole = true, drawn = [], gone = [], always = false, place = '', room = ''
  const byId = new Map(), spare = [], sized = new Map(), busy = new Set(), leads = new Map() // `busy` have something that can change without them, `leads` leave room for the buttons of the window
  const NONE = Object.freeze({ w: 0, h: 0 }); let buttons = NONE
  const record = (at, up) => ({ id: 0, at, up, kids: [], effects: [], timers: [], keys: [], asked: [], saved: [], mine: [], pics: [], layer: null, page: false, seen: 0, stale: false, always: false })
  const stale = c => { for (; c && !c.stale; c = c.up) c.stale = true }
  const drop = c => { for (const k of c.kids) if (k.seen !== draws) drop(k); for (const e of c.effects) gone.push(e[0]); busy.delete(c); leads.delete(c); if (comps.get(c.at) === c) comps.delete(c.at); if (c.id) { byId.delete(c.id); fast.drop(c.id); spare.push(c.id) } }
  const each = (c, what, out) => { if (c.deaf && what === 'keys') return out; for (const x of c[what]) out.push(x); for (const k of c.kids) each(k, what, out); return out }
  const roomed = () => { room = `${place} ${screen.width} ${screen.height} ${buttons.w}` }

  // ---- the names every page can use
  // What pages have in common no page can change. The stage changes some of it itself, with `changed`.
  const shut = o => fast ? fast.shut(o) : o, changed = (o, more) => { fast?.open(o); Object.assign(o, more); return shut(o) }
  const KIT = name => shut({ token: name })
  const hook = f => { const g = (...a) => f(null, ...a); g.as = name => (...a) => f(name, ...a); g.named = f; return g }
  // Two pages may both call their component `App`: what one keeps is not the other's. In the shell the path has the page.
  const slot = name => `${engine.shell ? '' : page + '>'}${need().path}|${name ?? '#' + need().n++}`
  // Who hears key `k`. The frame has its own keys before any page. Another is for what is in the layer in front, or for all when there is none.
  const frameKeys = (c, k, out) => { if (c.page || c.deaf) return out; for (const e of c.keys) if (e[0] === k) out.push(e); for (const x of c.kids) frameKeys(x, k, out); return out }
  const front = (c, best) => { if (c.layer) best = c; for (const x of c.kids) best = front(x, best); return best }
  const framed = k => top && engine.shell && k.startsWith('mod+') ? frameKeys(top, k, []) : []
  const heard = k => {
    if (!top) return []
    const own = framed(k); if (own.length) return own
    let c = front(top, null)
    const only = c => Array.isArray(c.out) && c.out.length === 1 && c.out[0]?.t === 'layer'
    // A component that is nothing but the layer is part of it, as `Search` is of its dialog.
    // One that draws more is under it, but for what stands in the layer.
    const l = []
    if (!c) each(top, 'keys', l)
    else if (!only(c)) for (const x of c.kids.slice(...c.layer)) each(x, 'keys', l)
    else { while (c.up && c.up !== top && only(c.up)) c = c.up; each(c, 'keys', l) }
    return l.filter(([q]) => q === k || q === '*')
  }
  // Whoever was told that a key went down is told that it came up, with what its component has by then.
  const holding = new Map()
  const hit = (k, l) => { if (l.length) acted = true; const had = holding.get(k) ?? [], up = l.filter(e => e[2] && !had.some(h => h[0] === e[3].at && h[1] === e[4])).map(e => [e[3].at, e[4]]); if (up.length) holding.set(k, [...had, ...up]); for (const e of l) e[1]?.(k); return l.length > 0 }
  const lift = k => { const l = holding.get(k) ?? []; holding.delete(k); if (l.length) acted = true; for (const [at, i] of l) comps.get(at)?.keys[i]?.[2]?.(k); return l.length > 0 }
  const need = () => { if (!frame) throw Error('A hook runs only while a component is drawn'); return frame }
  const mine = kind => kind.startsWith('./') ? `${need().home}/${kind.slice(2)}` : kind
  const rowsOf = kind => db[kind] ??= []
  // Rows are never changed in place, so what a question gave stays right until its kind changes.
  let changes = 0
  const versions = new Map(), asked = new Map(), foreignIdx = new Map()
  const revOf = kind => versions.get(kind) ?? 0
  const bump = kind => { changes++; versions.set(kind, (versions.get(kind) ?? 0) + 1) }
  const EMPTY_PROPS = Object.freeze({}), EMPTY_PARAMS = Object.freeze({}), EMPTY_ARR = Object.freeze([])
  const holds = (r, words) => { const all = [r.title, r.name, r.about, r.words, r.text].filter(Boolean).join(' ').toLowerCase(); return words.every(w => all.includes(w)) }
  const getPath = (r, path) => { if (!r || !path) return undefined; if (path in r) return r[path]; if (!path.includes('.')) return undefined; let cur = r; for (const p of path.split('.')) { if (cur == null || typeof cur !== 'object') return undefined; cur = cur[p] } return cur }
  const foreignIndexOf = (kind, target) => {
    const foreign = rowsOf(kind), rev = revOf(kind), k = `${kind}\0${target}`, had = foreignIdx.get(k)
    if (had && had.rev === rev && had.from === foreign && had.n === foreign.length) return had.map
    const byTarget = new Map()
    for (const f of foreign) {
      const tv = getPath(f, target); if (tv === undefined || tv === null) continue
      const ks = Array.isArray(tv) ? tv.map(String) : [String(tv)]
      for (const tk of ks) { let l = byTarget.get(tk); if (!l) byTarget.set(tk, l = []); l.push(f) }
    }
    if (foreignIdx.size >= 64) foreignIdx.delete(foreignIdx.keys().next().value)
    foreignIdx.set(k, { rev, from: foreign, n: foreign.length, map: byTarget })
    return byTarget
  }
  const joinLocal = (rows, include) => {
    if (!include || !rows.length) return rows
    let out = rows
    for (const [alias, raw] of Object.entries(include)) {
      const spec = typeof raw === 'string' ? { kind: raw, field: `${alias}_id`, target: 'id', many: false } : { kind: raw?.kind, field: raw?.field || `${alias}_id`, target: raw?.target || 'id', many: !!raw?.many }
      if (!spec.kind) continue
      const byTarget = foreignIndexOf(spec.kind, spec.target)
      out = out.map(r => {
        let fk = getPath(r, spec.field)
        if ((fk === undefined || fk === null) && spec.field === `${alias}_id` && r[alias] !== undefined && r[alias] !== null) fk = r[alias]
        let attached = spec.many ? [] : null
        if (fk !== undefined && fk !== null) {
          if (Array.isArray(fk) && !spec.many && spec.target === 'id') attached = fk.map(id => byTarget.get(String(id))?.[0]).filter(Boolean)
          else { const hits = byTarget.get(String(fk)) ?? []; attached = spec.many ? hits : (hits[0] ?? null) }
        }
        return { ...r, [alias]: attached }
      })
    }
    return out
  }
  const aggLocal = (rows, groupBy, agg) => {
    const gfs = !groupBy ? [] : Array.isArray(groupBy) ? groupBy.filter(Boolean) : [groupBy]
    const specs = agg ? Object.entries(agg) : []
    if (!gfs.length && !specs.length) return rows
    const buckets = [], byKey = new Map()
    if (!gfs.length) buckets.push({ id: 'all', vals: [], rows })
    else for (const r of rows) {
      const vals = gfs.map(f => { const v = getPath(r, f); return v === undefined ? null : v })
      const key = vals.map(v => JSON.stringify(v)).join('\u001f')
      let b = byKey.get(key)
      if (!b) { byKey.set(key, b = { id: vals.map(v => v === null ? 'null' : String(v)).join('|'), vals, rows: [] }); buckets.push(b) }
      b.rows.push(r)
    }
    return buckets.map(b => {
      const o = { id: b.id }
      for (let i = 0; i < gfs.length; i++) o[gfs[i]] = b.vals[i]
      if (!specs.length) o.count = b.rows.length
      else for (const [name, s] of specs) {
        const op = typeof s === 'string' ? s.toLowerCase() : Array.isArray(s) ? String(s[0] ?? '').toLowerCase() : String(s?.op ?? '').toLowerCase()
        const f = Array.isArray(s) ? s[1] : s?.field
        if (op === 'count') o[name] = f ? b.rows.filter(r => { const v = getPath(r, f); return v !== undefined && v !== null }).length : b.rows.length
        else if (op === 'sum') { let sum = 0; for (const r of b.rows) { const v = getPath(r, f); if (typeof v === 'number' && !Number.isNaN(v)) sum += v } o[name] = sum }
        else if (op === 'avg') { let sum = 0, n = 0; for (const r of b.rows) { const v = getPath(r, f); if (typeof v === 'number' && !Number.isNaN(v)) { sum += v; n++ } } o[name] = n ? sum / n : null }
        else if (op === 'min' || op === 'max') {
          let best = null
          for (const r of b.rows) {
            const v = getPath(r, f); if (v === undefined || v === null) continue
            if (best === null || (op === 'max' ? v > best : v < best)) best = v
          }
          o[name] = best
        }
      }
      return o
    })
  }
  const stableStr = v => {
    if (v === null || typeof v !== 'object') return JSON.stringify(v)
    if (Array.isArray(v)) return '[' + v.map(stableStr).join(',') + ']'
    const ks = Object.keys(v).sort()
    let s = '{'
    for (let i = 0; i < ks.length; i++) {
      const k = ks[i], val = v[k]
      if (val === undefined) continue
      if (s.length > 1) s += ','
      s += JSON.stringify(k) + ':' + stableStr(val)
    }
    return s + '}'
  }
  const querySig = (kind, q) => {
    if (!q || (q.where === undefined && q.find === undefined && q.sort === undefined && q.limit === undefined && q.groupBy === undefined && q.agg === undefined && q.include === undefined)) return kind
    return `${kind}\0${stableStr(q)}`
  }
  const watchedKindsOf = (kind, include) => {
    if (!include) return [kind]
    const list = [kind]
    for (const s of Object.values(include)) {
      const ik = typeof s === 'string' ? s : s?.kind
      if (ik && !list.includes(ik)) list.push(ik)
    }
    return list
  }
  const answer = (kind, q) => {
    if (wired && !LOCAL.has(kind)) return shown(question(kind, q))
    const key = querySig(kind, q), l = rowsOf(kind), had = asked.get(key)
    if (had && had.from === l && had.n === l.length) {
      let fresh = true
      const ks = had.kinds, rs = had.revs
      for (let i = 0; i < ks.length; i++) if (revOf(ks[i]) !== rs[i]) { fresh = false; break }
      if (fresh) {
        asked.delete(key); asked.set(key, had)
        return had.rows
      }
    }
    const words = (q.find ?? '').toLowerCase().split(/\s+/).filter(Boolean)
    const grouped = !!(q.groupBy || q.agg)
    let rows = l
    if (fast && !grouped && !q.include) rows = fast.pick(l, q.where, words, q.sort, q.limit)
    else {
      if (words.length) rows = rows.filter(r => holds(r, words))
      if (q.where) rows = rows.filter(r => same(r, q.where))
      if (q.include) rows = joinLocal(rows, q.include)
      if (grouped) rows = aggLocal(rows, q.groupBy, q.agg)
      if (q.sort) rows = by(rows, q.sort)
      if (q.limit !== undefined) rows = q.limit < 0 ? rows.slice(q.limit) : rows.slice(0, q.limit)
    }
    const kinds = watchedKindsOf(kind, q.include), revs = kinds.map(revOf)
    if (asked.size >= 256) asked.delete(asked.keys().next().value)
    asked.set(key, { from: l, n: l.length, kinds, revs, rows })
    return rows
  }
  // A long list is made once and handed out as it is, so a draw does not copy it. It cannot be sorted in place.
  const longs = new WeakMap(), long = (kind, rows) => { let l = longs.get(rows); if (!l) { longs.set(rows, l = Object.freeze(table(kind)(rows.slice()))); fast?.fixed(l) } return l }
  const same = (r, w) => Object.entries(w).every(([k, v]) => v === undefined ? true : Array.isArray(v) ? v.includes(r[k]) : r[k] === v)
  const by = (l, f) => { const down = f[0] === '-', k = down ? f.slice(1) : f; return [...l].sort((a, b) => ((a[k] ?? '') > (b[k] ?? '') ? 1 : (a[k] ?? '') < (b[k] ?? '') ? -1 : 0) * (down ? -1 : 1)) }
  // The lists of one kind share what they can do, through their prototype.
  const tables = new Map()
  const table = kind => {
    const had = tables.get(kind); if (had) return had
    const far = wired && !LOCAL.has(kind)
    const change = (what, id, fields, was) => { if (far) layers.push({ step: 0, what, kind, id, fields }); bump(kind); acts.push({ [what]: `${kind}/${id}`, fields, ...(engine.hosted ? { n: far || LOCAL.has(kind) ? 0 : wait(what, kind, id, fields, was), kind, id } : {}) }); state.dirty = true }
    const can = Object.create(Array.prototype), api = l => fast ? fast.as(l, can) : Object.setPrototypeOf(l, can)
    const add = (n, f) => Object.defineProperty(can, n, { value: f, enumerable: false })
    add('where', function (w) { return api(fast ? fast.pick(this, w, [], undefined, undefined) : [...this].filter(r => same(r, w))) })
    add('by', function (f) { return api(fast ? fast.pick(this, undefined, [], f, undefined) : by(this, f)) })
    add('get', function (id) { return this.find(r => r.id === id) })
    add('add', f => { const id = String(f.id ?? `n${engine.mark ?? ''}${++uid}`), r = { ...f, id }; if (!far) rowsOf(kind).push(r); change('add', id, f); return id })
    if (far) { add('put', (id, f) => change('put', id, f)); add('remove', id => change('del', id)) }
    else add('put', (id, f) => { const t = rowsOf(kind), i = find(t, id), was = t[i]; if (i < 0) t.push({ ...f, id }); else t[i] = { ...was, ...f }; change('put', id, f, was) })
    if (!far) add('remove', id => { const t = rowsOf(kind), i = find(t, id), was = t[i]; if (i >= 0) t.splice(i, 1); change('del', id, undefined, was) })
    Object.freeze(can); tables.set(kind, api)
    return api
  }
  const state = { dirty: false }, setters = new Map()
  const hooks = {
    useState: hook((name, first) => {
      const k = slot(name), c = frame
      if (!slots.has(k)) slots.set(k, typeof first === 'function' ? first() : first)
      let set = setters.get(k); if (!set) setters.set(k, set = v => { slots.set(k, typeof v === 'function' ? v(slots.get(k)) : v); stale(set.of); state.dirty = true })
      set.of = c
      const v = slots.get(k); if (typeof v === 'object') c.mine.push(v)
      return [v, set]
    }),
    useSaved: hook((_, key, first) => { const k = mine(key.startsWith('./') ? key : './' + key); frame.saved.push(k); if (typeof first === 'function') { const f = `first ${k}`; if (!slots.has(f)) slots.set(f, first()); first = slots.get(f) } return [k in saved ? saved[k] : first, v => { saved[k] = typeof v === 'function' ? v(k in saved ? saved[k] : first) : v; engine.savedNow(k); if (wired) { const [home, name] = parted(k); layers.push({ step: 0, what: 'put', kind: 'kept', id: home, fields: { [name]: saved[k] } }); bump('kept') } acts.push({ saved: k, value: saved[k] }); state.dirty = true }] }),
    useRef: hook((name, first) => { const k = slot(name); if (!kept.has(k)) kept.set(k, { current: first }); frame.mine.push(kept.get(k)); return kept.get(k) }),
    useMemo: hook((name, f, deps) => { const k = slot(name), had = kept.get(k); if (had && deps && had.deps.length === deps.length && had.deps.every((d, i) => Object.is(d, deps[i]))) return had.value; const value = f(); kept.set(k, { value, deps }); return value }),
    useEffect: hook((name, f, deps) => { if (!deps) always = true; frame.effects.push([slot(name), { f, deps }]) }),
    useInterval: hook((name, f, ms) => { const k = slot(name); if (ms != null && ms !== false) frame.timers.push([k, { f, ms: Math.max(16, ms) }]) }),
    useNow: hook((name, ms = 1000) => { const c = frame; c.clock = clock; c.timers.push([slot(name), { f: () => { stale(c); state.dirty = true }, ms: Math.max(16, ms) }]); return clock }),
    useKey: hook((_, key, f, up) => { need(); for (const k of [key].flat()) frame.keys.push([k, f, up, frame, frame.keys.length]) }),
    useRecords: hook((_, kind, q = {}) => { kind = mine(kind); if (q.include && typeof q.include === 'object') { const inc = {}; for (const [k, v] of Object.entries(q.include)) inc[k] = typeof v === 'string' ? mine(v) : v && typeof v === 'object' && typeof v.kind === 'string' ? { ...v, kind: mine(v.kind) } : v; q = { ...q, include: inc } } const rows = answer(kind, q); frame.asked.push([kind, q, rows]); return rows.length > 1000 ? long(kind, rows) : table(kind)([...rows]) }),
    useRecord: hook((_, kind, id) => { kind = mine(kind); if (wired && !LOCAL.has(kind)) { const r = known(kind, id); frame.asked.push([kind, id, r]); return r && { ...r } } const l = rowsOf(kind), r = l[find(l, id)]; frame.asked.push([kind, id, r]); return r && { ...r } }),
    useStyle: hook(() => need().scope.style),
    useScreen: hook(() => screen),
    // The room that the buttons of the window take at the top left, for a frame that leaves it: `share` is how much of that this component
    // does, and together they have to come to 1. Else everything stands under a strip for the buttons, and this is 0.
    useWindowButtons: hook((_, share = 1) => { need(); if (!share || still || place || !engine.shell) return NONE; leads.set(frame, share); return buttons }),
    useAudio: hook(() => { need(); return shut({
      playSound: presetOrSpec => act('do', 'audio_play', typeof presetOrSpec === 'string' ? { preset: presetOrSpec } : (presetOrSpec ?? {})),
      speak: (text, opts) => act('do', 'audio_speak', { text: String(text ?? ''), ...(opts ?? {}) }),
      stop: () => act('do', 'audio_stop', {}),
      listen: opts => act('do', 'voice_start', opts ?? {}),
      stopListening: () => act('do', 'voice_stop', {}),
    }) }),
  }
  const act = (name, ...args) => { acts.push({ app: name, args }); state.dirty = true }
  const appApi = { page: { id: page, title: '' }, params: {}, pages: [], person: 'You', open: (id, params) => act('open', id, params), back: () => act('back'), ask: (text, o) => { if (!wired) return act('ask', text, o); const chat = o?.chat ?? fresh(); act('ask', text, { ...o, chat }); prompted(String(text), chat, o ?? {}); return chat }, copy: t => act('copy', t), link: u => act('link', u), notify: t => act('notify', t), playSound: presetOrSpec => act('do', 'audio_play', typeof presetOrSpec === 'string' ? { preset: presetOrSpec } : (presetOrSpec ?? {})), speak: (text, opts) => act('do', 'audio_speak', { text: String(text ?? ''), ...(opts ?? {}) }), do: (...a) => engine.hosted && a[0] && typeof a[0] === 'object' ? act('do', '', a[0]) : act('do', ...a), setStyle: s => act('setStyle', s), scan: (mode = 'photo', opts) => act('do', 'scan', { mode: String(mode || 'photo'), ...(opts && typeof opts === 'object' ? opts : {}) }), ...app }
  const pad = n => String(n).padStart(2, '0'), dayOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  // Dates are as in JavaScript: `getHours` and `today` are in the person's own time zone.
  const box = {
    ...hooks, app: appApi, screen,
    $el: fast ? fast.el : (type, props, ...kids) => ({ [own]: 1, type, props: props ?? {}, kids }), Fragment: 'fragment',
    today: (days = 0) => { const at = new Date(clock); if (owner) owner.day = dayOf(at); if (days) at.setDate(at.getDate() + days); return dayOf(at) },
    now: () => { if (owner) owner.clock = clock; return clock }, useStyle: hooks.useStyle, Styled: { styled: true },
  }
  // Blood's lowering writes `useState.as('open')(false)` as `$useState('open', false)`.
  for (const h of HOOKS) box['$' + h] = hooks[h].named
  for (const p of PRIMS.keys()) box[p] = { prim: p }
  for (const s of SHAPES.keys()) box[s] = { shape: s }
  if (fast) for (const v of Object.values(box)) shut(v)

  // ---- modules
  // `source(path)` gives a module as a function of (module, exports, require), or undefined.
  const wanted = new Set() // what was asked for and is not there: a client gets it and draws again
  const load = path => {
    if (modules.has(path)) return modules.get(path)
    const run = source(path)
    if (!run) { wanted.add(path); throw Error(`There is no module "${path}"`) }
    const m = { path, exports: {} }, mod = { exports: m.exports }
    modules.set(path, m)
    const from = fast?.mark()
    try { run(mod, mod.exports, name => load(name).exports) } catch (e) { modules.delete(path); throw e } finally { fast?.loaded(from) }
    m.exports = shut(mod.exports)
    for (const f of Object.values(m.exports)) if (typeof f === 'function') home.set(f, path)
    // A style replaces a part of the screens by its name, as it does with the kit's.
    if (path.startsWith('screens/')) for (const [n, f] of Object.entries(m.exports)) if (typeof f === 'function') part.set(f, n === 'default' ? f.name : n)
    return m
  }
  const home = new Map(), part = new Map()
  const instead = (f, scope) => { const n = part.get(f), g = n && scope.parts[n]; return g && g !== f ? { f: g, scope: (scope.without ??= {})[n] ??= { ...scope, without: undefined, parts: { ...scope.parts, [n]: undefined } } } : { f, scope } }
  // `kits` says which parts each file of the kit has: { 'kit/show': ['Badge', …] }.
  const kit = {}
  for (const n of Object.values(kits).flat()) if (!(n in box)) box[n] = KIT(n)
  // The files of the kit are all there is under `kit/`. A name the engine has itself stays the engine's.
  const loadKit = () => { for (const p of Object.keys(kits)) for (const [n, f] of Object.entries(load(p).exports)) { kit[n] = f; if (!(n in box)) box[n] = KIT(n) } }

  // ---- styles: a scope is a style laid over the one around it, with the parts it replaces
  const merge = (a, b) => { const o = { ...a }; for (const [k, v] of Object.entries(b ?? {})) o[k] = v && typeof v === 'object' && !Array.isArray(v) && a?.[k] && typeof a[k] === 'object' ? { ...a[k], ...v } : v; return o }
  // The same style over the same one gives the same scope, so what is drawn in it can stay.
  const scopeOf = (over, s) => {
    if (!s) return over
    const key = typeof s === 'string' ? s : JSON.stringify(s), laid = over.laid ??= new Map()
    if (laid.has(key)) return laid.get(key)
    const found = typeof s === 'string' ? load(s.includes('/') ? s : `styles/${s}`).exports : null
    const { style: st = {}, ...parts } = found ?? { style: s }
    const base = found ? scopes.base : over
    const { default: _, ...rest } = parts
    // A style named by its id starts afresh; an object only changes what is around it.
    // A page that turns light or dark and names no colours for good and bad gets ones that can be read there.
    const turned = typeof st.dark === 'boolean' && st.dark !== base.style.dark && base.style.colors
    const own = turned ? { ...st, colors: { ...(st.dark ? { good: '#7fb394', warn: '#d6a65a', bad: '#ee7f76' } : { good: '#2f6b47', warn: '#855a0a', bad: '#b3261e' }), ...st.colors } } : st
    const made = { style: merge(base.style, own), parts: found ? { ...rest } : over.parts }
    if (fast) fast.fixed(made.style)
    if (laid.size > 50) laid.clear()
    laid.set(key, made)
    return made
  }
  const scopes = { base: { style: {}, parts: {} } }
  let root = scopes.base

  const inks = new Map() // of each style, the colours it was asked for
  const inkOf = (c, st, where) => {
    if (c == null || c === false || c === 'none') return undefined
    if (typeof c === 'string') { let had = inks.get(st); if (!had) { if (inks.size > 60) inks.clear(); inks.set(st, had = new Map()) } let ink = had.get(c); if (ink === undefined) { ink = inkIn(c, st, where); if (had.size < 300) had.set(c, ink) } return ink }
    return inkIn(c, st, where)
  }
  // Two to six colours along a line, or with `round` from the middle out to the sides, or so far: each has its place between 0 and 1.
  const ramp = (c, st, where) => {
    const l = c.stops ?? (c.via ? [c.from, c.via, c.to] : [c.from, c.to]), plain = c => { const k = inkOf(c, st, where); return typeof k === 'object' ? k.from ?? k.stops[0][0] : k ?? '#00000000' }
    if (!Array.isArray(l) || l.length < 2 || l.length > 6) throw Error(`${where}: a gradient has two to six colours`)
    let last = 0
    return { stops: l.map((x, i) => { const [ink, at = i / (l.length - 1)] = Array.isArray(x) ? x : [x]; return [plain(ink), last = Math.max(last, Math.min(1, +at || 0))] }), angle: c.angle ?? 180, ...(c.round ? { round: c.round === true ? 0.5 : +c.round || 0, at: c.at ?? [0.5, 0.5] } : {}) }
  }
  const inkIn = (c, st, where) => {
    if (typeof c === 'object') { if (c.stops || c.round) return ramp(c, st, where); if (c.from) return { from: inkOf(c.from, st, where), ...(c.via ? { via: inkOf(c.via, st, where) } : {}), to: inkOf(c.to, st, where), angle: c.angle ?? 180 }; throw Error(`${where}: a colour is a name, "#rrggbb" or { from, to, angle } or { stops, angle }`) }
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
  const loose = (x, where, out) => { throw Error(typeof x === 'function' ? `${where}: a function cannot be shown; call it or give it to a component` : `${where}: an object cannot be shown: ${JSON.stringify(x).slice(0, 60)}`) }
  let run = null // the words before, which more words join
  const add = (x, i, out, path, scope, home, up) => {
    if (x == null || x === true || x === false || x === '') return
    if (typeof x === 'string' || typeof x === 'number') { if (run) run.text += x; else out.push(run = { bare: true, text: String(x) }); return }
    if (Array.isArray(x)) { for (let j = 0; j < x.length; j++) add(x[j], x[j]?.props?.key !== undefined ? i : `${i}.${j}`, out, path, scope, home, up); return }
    if (typeof x === 'function' || !x[own]) loose(x, path)
    run = null
    const made = one(x, `${path}/${x.props.key ?? i}`, scope, home, up)
    run = null
    if (Array.isArray(made)) for (const n of made) out.push(n); else out.push(made)
  }
  const inside = (kids, path, scope, home, up) => {
    if (++nested > 600) throw Error('The page puts boxes in each other too deeply')
    const out = [], was = run; run = null
    for (let i = 0; i < kids.length; i++) add(kids[i], i, out, path, scope, home, up)
    run = was; nested--
    return out
  }
  const component = (f, props, path, scope, h) => {
    const name = f.name || 'Part', at = `${path}:${name}`, over = owner ?? top
    let c = comps.get(at)
    const twin = c && c.seen === draws; if (twin) c = undefined
    if (c && c.id && !whole && !c.stale && !c.always && c.f === f && c.scope === scope && c.home === h && c.room === room && fast.same(c.id, props)) { c.seen = draws; c.up = over; over.kids.push(c); count += c.count; return c.out }
    const had = c, before = had ? had.kids : [], from = count, wasFrame = frame, wasOwner = owner, wasAlways = always, wasNested = nested
    c = record(at, over); c.f = f; c.scope = scope; c.home = h; c.room = room; c.path = at; c.props = props; c.n = 0; c.seen = draws
    if (++depth > 200) throw Error(`${path}: components are nested too deeply`)
    if (fast && !still) { c.id = had?.id || (spare.pop() ?? ++ids); byId.set(c.id, c) }
    if (!twin) comps.set(at, c)
    drawn.push(c); over.kids.push(c)
    if (had) { had.seen = draws; busy.delete(had); leads.delete(had); for (const e of had.effects) gone.push(e[0]) }
    try {
      frame = owner = c; always = false
      const made = f(props), saw = c.id ? fast.looked(f) : 0 // 1: it read the time, 2: it reads what its module changes
      if (saw & 1) c.clock = clock
      if (saw & 2) always = true
      frame = null
      c.out = inside([made], at, scope, h)
      for (const k of before) if (k.seen !== draws) drop(k)
      // Twins share their state, and an effect without a list runs every time: such a component is never kept.
      c.always = always || twin || c.kids.some(k => k.always); c.count = count - from
      if (twin) { const first = comps.get(at); for (let k = first; k; k = k.up) k.always = true }
      if (c.id) {
        fast.hold(c.id, props, c.mine)
        if (c.asked.length || c.saved.length || c.timers.length || c.clock !== undefined || c.day !== undefined || c.stills) busy.add(c)
      }
      return c.out
    } catch (e) {
      // An Outlet goes on without it: it is drawn again each time, and what it had is gone.
      c.stale = c.always = true; for (const k of before) if (k.seen !== draws) drop(k)
      throw e
    } finally { frame = wasFrame; owner = wasOwner; always = wasAlways; nested = wasNested; depth-- }
  }
  let depth = 0, nested = 0
  const nodeOf = (name, path, props, st) => {
    const known = PRIMS.get(name) ?? SHAPES.get(name), where = `<${name}>`
    for (const k of Object.keys(props)) if (!known.has(k) && k !== 'key' && k !== 'children') throw Error(`${where} has no property "${k}"`)
    const n = { t: name.toLowerCase(), k: path, ...lookOf(props, st, where) }
    for (const e of EVENTS) if (props[e] !== undefined && props[e] !== null && props[e] !== false) { if (typeof props[e] !== 'function') throw Error(`${where}: ${e} takes a function`); (n.on ??= {})[e.slice(2).toLowerCase()] = fast ? props[e] : handlers.push(props[e]) - 1 }
    return n
  }
  if (fast) { for (const l of [PRIMS, SHAPES]) for (const [n, has] of l) fast.known(n, [...has]); fast.helps(nodeOf) }
  const homeOf = (f, h) => { const p = home.get(f); return p?.startsWith('apps/') || p?.startsWith('pages/') ? p.split('/')[1].split('@')[0] : h.split('/').pop() }
  const shapes = (kids, path, scope, h) => inside(kids, path, scope, h).filter(k => { if (k.bare) throw Error('<Draw> holds shapes; put words in <Label>'); return true })
  // Where `to` is: a number of points, or by its `key` something in it, as the way there from node to node. What is in sight stays where it is, but `[place, n]` goes there for each new `n`.
  const goal = (n, props, list) => {
    const [to, more] = Array.isArray(props.to) ? props.to : [props.to]
    delete n.to; if (to === undefined || to === null || to === false) return
    const from = n.k.length, word = `/${to}`
    const seek = l => { for (let i = 0; i < (l?.length ?? 0); i++) { const k = l[i].k ?? '', at = k.indexOf(word, from), next = at < 0 ? 'x' : k[at + word.length]; if (next === undefined || next === '/' || next === ':') return [i]; const way = seek(l[i].kids); if (way) return [i, ...way] } }
    const way = typeof to === 'number' ? to : list ? list(to) : seek(n.kids)
    if (way !== undefined) { n.to = more === undefined ? `${to}` : `!${more} ${to}`; n.goal = way }
  }
  const one = (el, path, scope, h, up) => {
    if (++count > 20000) throw Error('The page draws more than 20000 parts')
    const { type, props } = el, kids = el.kids.length ? el.kids : props.children === undefined ? [] : [props.children]
    if (type === 'fragment') return inside(kids, path, scope, h, up)
    if (type === undefined || type === null) throw Error(`${path}: this component does not exist`)
    if (typeof type === 'string') throw Error(`${path}: <${type}> is an HTML tag; use the components of the guide`)
    if (typeof type === 'function') { const use = instead(type, scope); return component(use.f, kids.length ? { ...props, children: kids.length === 1 ? kids[0] : kids } : props, path, use.scope, homeOf(type, h)) }
    if (type.token) {
      const f = scope.parts[type.token] ?? kit[type.token]; if (!f) throw Error(`${path}: there is no <${type.token}>`)
      return component(f, kids.length ? { ...props, children: kids.length === 1 ? kids[0] : kids } : props, `${path}`, scope, h)
    }
    if (type.styled) for (const k of Object.keys(props)) if (k !== 'with' && k !== 'key' && k !== 'children') throw Error(`<Styled> has no property "${k}"; give it with={…}`)
    if (type.styled) return inside(kids, path, scopeOf(scope, props.with), h, up)
    const name = type.prim ?? type.shape, st = scope.style, where = `<${name}>`
    const n = fast ? fast.node(name, path, props, st) : nodeOf(name, path, props, st)
    // Words inside a page or preview with its own style cannot rely on what the whole screen is set in.
    if (st !== root.style && up !== 'text' && WORDS.has(name)) { n.font ??= st.fonts.body; n.size ??= st.sizes.md }
    if (name === 'Text') { const bits = inside(kids, path, scope, h, 'text'); if (bits.every(b => b.bare)) n.text = bits.map(b => b.text).join(''); else n.runs = bits.flatMap(b => b.bare ? { text: b.text } : b.runs ? b.runs.map(({ ...r }) => { const { runs, t, k, ...look } = b; return { ...look, ...r, on: r.on ?? b.on } }) : b); return n }
    if (name === 'Outlet') return outletNode(n, props, path, kids, scope, h)
    if (name === 'Embed') return embedNode(n, props, path, kids, scope, h)
    if (name === 'Preview') return previewNode(n, props, path, kids, scope, h)
    if (name === 'Trusted') { const [bg, ink, line] = { primary: ['accent', 'onAccent'], danger: ['bad/15', 'bad'], quiet: [null, 'muted'], outline: [null, 'text', 'line'], off: ['muted/15', 'muted'] }[n.off ? 'off' : n.kind] ?? ['raised', 'text', 'line']; n.skin = { bg: inkOf(bg, st, where) ?? 'transparent', color: inkOf(ink, st, where), border: inkOf(line ?? bg, st, where) ?? 'transparent', line: st.line, radius: st.radius.control, h: (screen.narrow ? 40 : st.control.h) - (props.size === 'sm' ? 6 : 0), pad: st.control.pad, size: st.sizes.sm, weight: st.weights.label }; delete n.size; return n }
    if (name === 'Label') { if (n.anchor === 'middle') n.anchor = 'center'; if (n.base === 'center') n.base = 'middle' }
    if (name === 'Label' || name === 'Markdown' || name === 'Code') {
      if (kids.length) n.text = inside(kids, path, scope, h, 'text').map(b => { if (!b.bare) throw Error(`${where} holds words only`); return b.text }).join('')
      return n
    }
    if (name === 'List') {
      sized.set(path, (still?.owner ?? owner)?.at)
      const items = typeof props.items === 'number' ? { length: props.items, slice: (a, b) => Array.from({ length: Math.max(0, Math.min(b, props.items) - a) }, (_, i) => a + i) } : props.items ?? [], high = props.itemH ?? 44, view = Math.min(60, Math.ceil((sizes.get(path)?.h ?? (typeof props.h === 'number' ? props.h : screen.height)) / high) + (high < 80 ? 4 : high < 160 ? 2 : 1)), from = Math.max(0, Math.min(items.length - view, (sizes.get(path)?.from ?? 0)))
      delete n.items; delete n.item; n.count = items.length; n.from = from; n.itemH = high
      n.kids = items.slice(from, from + view).flatMap((x, i) => inside([props.item(x, from + i)], `${path}/${x?.id ?? from + i}`, scope, h))
      if (props.to !== undefined) goal(n, props, id => { const i = Array.isArray(items) ? find(items, id) : -1; return i < 0 ? undefined : [i] })
      return n
    }
    if (name === 'Draw') {
      sized.set(path, (still?.owner ?? owner)?.at)
      const real = sizes.get(path), sz = real ? { w: real.w / (still?.s ?? 1), h: real.h / (still?.s ?? 1) } : { w: typeof props.w === 'number' ? props.w : 320, h: typeof props.h === 'number' ? props.h : 160 }
      const f = kids.length === 1 && typeof kids[0] === 'function' ? kids[0] : null; if (f) { n.sized = true; still?.sized.push([path, sz.w * still.s, sz.h * still.s]) } if (still) n.was = [sz.w, sz.h]
      n.kids = shapes(f ? [f(sz)] : kids, path, scope, h)
      return n
    }
    if (name === 'Group') { n.kids = shapes(kids, path, scope, h); return n }
    const over = name === 'Layer' && !still && (props.onClose || props.dim) ? owner : null, from = over?.kids.length
    const made = inside(kids, path, scope, h)
    if (over) over.layer = [from, over.kids.length]
    if (made.length) n.kids = made.some(b => b.bare) ? made.map(b => b.bare ? { t: 'text', k: path + '/words', text: b.text } : b) : made
    if (name === 'Scroll' && props.to !== undefined) goal(n, props)
    return n
  }
  let outlet = null
  const MAX_EMBED_DEPTH = 3
  let embedStack = []
  const seededEmbeds = new Set()

  // ---- pages inside other things
  // What a page sees as `screen` is the room it has, not the window.
  // `undo` puts back what stands for the time of `f`, also when a limit stops the page in the middle of it.
  const undo = [], within = (back, f) => { undo.push(back); try { return f() } finally { undo.pop()() } }
  const inRoom = (w, h, f) => { const was = { ...screen }; return within(() => { changed(screen, was); roomed() }, () => { changed(screen, { width: w, height: h, narrow: w < 720 }); roomed(); return f() }) }
  const inPage = (page, params, f) => { const was = { page: appApi.page, params: appApi.params }, there = place; return within(() => { changed(appApi, was); place = there; roomed() }, () => { changed(appApi, { page, params }); place = JSON.stringify([page.id, params]); roomed(); return f() }) }
  const pageCache = new Map(), embedScopes = new Map()
  const pageOf = (path, over) => {
    if (!still) {
      const hit = pageCache.get(over)?.get(path)
      if (hit) return hit
    }
    const m = load(path), f = m.exports.default, meta = m.exports.page ?? {}, use = instead(f, scopeOf(over, meta.style))
    const made = { ...use, home: homeOf(f, path), page: { id: path, title: meta.title ?? '' }, samples: m.exports.samples }
    if (!still) {
      let byPath = pageCache.get(over)
      if (!byPath) { if (pageCache.size > 32) pageCache.clear(); pageCache.set(over, byPath = new Map()) }
      byPath.set(path, made)
    }
    return made
  }
  const embedParamsKey = params => {
    if (!params || params === EMPTY_PARAMS) return '{}'
    const ks = Object.keys(params)
    if (!ks.length) return '{}'
    try { return stableStr(params) } catch { return null }
  }
  const embedWatched = c => {
    const list = each(c, 'asked', [])
    if (!list.length) return EMPTY_ARR
    const out = []
    for (const [k, q] of list) {
      if (!out.includes(k)) out.push(k)
      if (q && typeof q === 'object' && q.include) {
        for (const raw of Object.values(q.include)) {
          const ik = typeof raw === 'string' ? raw : raw?.kind
          if (ik && !out.includes(ik)) out.push(ik)
        }
      }
    }
    return out
  }
  const tryInk = (names, st) => { for (const c of names) if (st.colors?.[c]) return inkOf(c, st, 'embed'); return undefined }
  const embedError = (n, path, st, msg, target) => ({
    w: 'fill', ...n, t: 'col', params: undefined, keys: undefined, page: target || undefined, clip: true,
    pad: n.pad ?? 12, bg: n.bg ?? tryInk(['surface', 'raised', 'bg'], st), border: n.border ?? tryInk(['line'], st),
    borderW: n.borderW ?? st.line ?? 1, radius: n.radius ?? st.radius?.card ?? 12,
    kids: [{ t: 'text', k: path + '/embed-error', text: msg, size: st.sizes.sm, color: tryInk(['warn', 'bad', 'muted', 'text'], st) }],
  })
  const embedNode = (n, props, path, kids, scope, h) => {
    const st = scope.style, target = typeof props.page === 'string' ? props.page.trim() : ''
    if (!target) return embedError(n, path, st, 'Embed requires a page path', '')
    const chain = embedStack.length ? embedStack : [appApi.page.id]
    if (chain.includes(target)) return embedError(n, path, st, `Cannot embed "${target}": circular page reference`, target)
    if (chain.length > MAX_EMBED_DEPTH) return embedError(n, path, st, `Cannot embed "${target}": max embed depth (${MAX_EMBED_DEPTH}) reached`, target)
    let o
    try { o = pageOf(target, root) } catch (e) {
      if (owner) owner.stills = true
      const fallback = inside(kids, path, scope, h).filter(b => !b.bare)
      return fallback.length
        ? { w: 'fill', ...n, t: 'col', params: undefined, keys: undefined, page: target, clip: true, kids: fallback }
        : embedError(n, path, st, `Page "${target}" is not available`, target)
    }
    if (!engine.hosted && !still && o.samples && !seededEmbeds.has(o.page.id)) { seededEmbeds.add(o.page.id); seed(o.samples, o.home) }
    sized.set(path, (still?.owner ?? owner)?.at)
    const real = sizes.get(path), ost = o.scope.style
    const ew = real?.w ?? (typeof props.w === 'number' ? props.w : screen.width)
    const eh = real?.h ?? (typeof props.h === 'number' ? props.h : typeof props.maxH === 'number' ? props.maxH : screen.height)
    const params = props.params ?? EMPTY_PARAMS, paramsKey = embedParamsKey(params), allowKeys = props.keys === true
    const over = owner ?? top
    const prev = !still ? embedScopes.get(path) : null
    if (prev && paramsKey !== null && prev.target === target && prev.o === o && prev.ew === ew && prev.eh === eh && prev.paramsKey === paramsKey && prev.buttonsW === buttons.w) {
      const c = prev.child
      if (c && c.id && !whole && !c.stale && !c.always && c.seen !== draws && comps.get(c.at) === c) {
        let sameKinds = true
        for (let i = 0; i < prev.watched.length; i++) if (revOf(prev.watched[i]) !== prev.revs[i]) { sameKinds = false; break }
        if (sameKinds) {
          c.seen = draws; c.up = over; over.kids.push(c); count += c.count
          c.page = true; c.deaf = !allowKeys
          const out = { w: 'fill', ...n, t: 'scroll', params: undefined, keys: undefined, page: o.page.id, clip: true, bg: n.bg ?? prev.bg, color: prev.color, kids: prev.children }
          if (out.border && out.borderW === undefined) out.borderW = prev.borderW
          if (typeof props.w !== 'number' || (typeof props.h !== 'number' && typeof props.maxH !== 'number')) out.sized = true
          return out
        }
      }
    }
    const useParams = prev && paramsKey !== null && prev.paramsKey === paramsKey ? prev.params : params
    const childPath = prev && prev.target === target ? prev.childPath : `${path}/${o.page.id}`
    const draw = () => component(o.f, EMPTY_PROPS, childPath, o.scope, o.home)
    const from = over.kids.length, wasStack = embedStack
    const inIt = () => within(() => { embedStack = wasStack }, () => {
      embedStack = [...chain, target]
      return inRoom(ew, eh, () => inPage(o.page, useParams, draw))
    })
    let made, failed = false
    try { made = inIt() } catch (e) {
      failed = true
      made = [{ t: 'text', k: path + '/failed', text: e.message, size: ost.sizes.sm, color: tryInk(['bad', 'text'], ost) }]
    }
    const addedKids = over.kids.slice(from)
    for (const k of addedKids) { k.page = true; if (!allowKeys) k.deaf = true }
    const children = prev && prev.made === made ? prev.children : made.map(b => b.bare ? { t: 'text', k: path + '/words', text: b.text } : b)
    const bg = prev && prev.ost === ost ? prev.bg : inkOf('bg', ost, 'page')
    const color = prev && prev.ost === ost ? prev.color : inkOf('text', ost, 'page')
    const borderW = ost.line ?? st.line ?? 1
    if (!still && !failed && paramsKey !== null && addedKids.length === 1) {
      const child = addedKids[0], watched = embedWatched(child), revs = watched.map(revOf)
      if (embedScopes.size >= 128) embedScopes.delete(embedScopes.keys().next().value)
      embedScopes.set(path, { target, o, ost, childPath, ew, eh, paramsKey, params: useParams, buttonsW: buttons.w, child, made, children, watched, revs, bg, color, borderW })
    }
    const out = { w: 'fill', ...n, t: 'scroll', params: undefined, keys: undefined, page: o.page.id, clip: true, bg: n.bg ?? bg, color, kids: children }
    if (out.border && out.borderW === undefined) out.borderW = borderW
    if (typeof props.w !== 'number' || (typeof props.h !== 'number' && typeof props.maxH !== 'number')) out.sized = true
    return out
  }
  const outletNode = (n, props, path, kids, scope, h) => {
    let o = outlet
    // A page whose code is not here yet shows what stands inside the Outlet until it is.
    if (props.page) try { o = pageOf(props.page, root) } catch (e) { if (owner) owner.stills = true; const st = root.style; return { w: 'fill', h: 'fill', ...n, t: 'scroll', params: undefined, keys: undefined, page: props.page, clip: true, bg: inkOf('bg', st, 'page'), color: inkOf('text', st, 'page'), kids: inside(kids, path, scope, h).filter(b => !b.bare) } }
    if (!o) return n
    const num = (v, or) => typeof v === 'number' ? v : or, st = o.scope.style
    const draw = () => component(o.f, {}, `${path}/${o.page.id}`, o.scope, o.home)
    // A page beside others does not hear the keys, and one that fails says so in its own place: the frame stays.
    const from = (owner ?? top).kids.length, inIt = () => inRoom(num(props.w, screen.width), num(props.h, screen.height), () => props.page ? inPage(o.page, props.params ?? {}, draw) : draw())
    let made; if (!props.page) made = inIt(); else try { made = inIt() } catch (e) { made = [{ t: 'text', k: path + '/failed', text: e.message, size: st.sizes.sm }] }
    for (const k of (owner ?? top).kids.slice(from)) k.page = true
    if (props.keys === false) for (const k of (owner ?? top).kids.slice(from)) k.deaf = true
    n.kids = made.map(b => b.bare ? { t: 'text', k: path + '/words', text: b.text } : b)
    return { w: 'fill', h: 'fill', ...n, t: 'scroll', params: undefined, keys: undefined, page: o.page.id, clip: true, bg: inkOf('bg', st, 'page'), color: inkOf('text', st, 'page') }
  }
  // A picture of a page made of its own code: drawn as if it had `view` points, then made small. Nothing in it
  // answers, runs or sends. A page of the person shows what is in it. Any other shows its samples, and so does everything that was only
  // pasted yet (`…@paste1`): code in there sees no record, nothing that was kept and no list of pages.
  const stills = new Map(), timedIn = c => c.clock !== undefined || c.day !== undefined || c.kids.some(timedIn)
  const LONG = set('w h minW maxW minH maxH gap pad radius borderW x y size track itemH frost')
  const mute = k => k.kids ? { ...k, kids: k.kids.map(mute) } : k.on ? { ...k, on: undefined } : k
  const smaller = (n, s) => {
    if (n.t === 'layer') return null
    // The client's own button is one only on the page itself: here it asks for no words and takes no press.
    if (n.t === 'trusted') { const { bg, color, border, line, radius, h, pad, size, weight } = n.skin; return { t: 'row', k: n.k, w: typeof n.w === 'number' ? n.w * s : n.w, minW: n.label ? undefined : 96 * s, h: h * s, align: 'center', justify: 'center', pad: [pad * s, 0], radius: radius * s, bg, color, border, borderW: line * s, kids: n.label ? [{ t: 'text', k: n.k + '/words', text: n.label, size: size * s, weight, color, lines: 1 }] : [] } }
    const o = {}, num = v => typeof v === 'number' ? v * s : Array.isArray(v) ? v.map(num) : v
    for (const [k, v] of Object.entries(n)) if (!['on', 'kids', 'hover', 'press', 'runs', 'enter', 'motion', 'focus'].includes(k)) o[k] = LONG.has(k) ? num(v) : v
    if (n.t === 'icon') o.size ??= 18 * s
    if (n.t === 'code') o.size ??= 13 * s
    if (n.shadow) o.shadow = { ...n.shadow, x: n.shadow.x * s, y: n.shadow.y * s, blur: n.shadow.blur * s, ...(n.shadow.spread ? { spread: n.shadow.spread * s } : {}) }
    if (typeof n.goal === 'number') o.goal = n.goal * s
    if (n.border && n.borderW === undefined) o.borderW = s
    if (n.t === 'draw') { o.view = n.view ?? n.was; delete o.was; o.kids = n.kids?.map(mute); return o }
    if (n.runs) o.runs = n.runs.map(r => ({ ...r, on: undefined, size: num(r.size), track: num(r.track) }))
    if (n.kids) o.kids = n.kids.map(k => smaller(k, s)).filter(Boolean)
    return o
  }
  // A page of the person's own is drawn again when records of the kinds it reads changed, or a minute after it read the time.
  const still_ = p => (!p.kinds || p.stuck || (p.timed === undefined || clock - p.timed < 60000) && p.kinds.every(([k, v]) => versions.get(k) === v)) && p.sized.every(([k, a, b]) => { const z = sizes.get(k); return !z || Math.abs(z.w - a) < 1 && Math.abs(z.h - b) < 1 })
  const putStill = (key, pic) => { const had = stills.get(key); if (had?.kept) fast.unkeep(had.kept); stills.delete(key); if (pic) stills.set(key, pic) }
  const noStills = () => { for (const k of [...stills.keys()]) putStill(k) }
  // Finished pictures that are not on the screen go, the oldest first, when there are many.
  const fewer = () => {
    let n = 0; for (const p of stills.values()) n += p.n ?? 0
    if (stills.size <= 300 && n <= 30000) return
    const on = new Set(top ? each(top, 'pics', []) : [])
    for (const [k, p] of stills) { if (stills.size <= 200 && n <= 20000) break; if (!on.has(k)) { n -= p.n ?? 0; putStill(k) } }
  }
  // Two in a draw, or with `apart` none: then `picture` draws them one by one, each within limits of its own.
  let made = 0, still = null, apart = false, doing = null
  const todo = new Map()
  const previewNode = (n, props, path, kids, scope, h) => {
    const view = props.view ?? [1200, 800], w = props.w, high = props.h ?? Math.round(w * view[1] / view[0]), s = w / view[0], id = props.page
    const foreign = id.includes('@paste') || typeof props.style === 'string' && props.style.includes('@paste')
    const mineToo = id.startsWith('pages/') && !foreign && !props.frame, key = `${id} ${w} ${view} ${props.frame ? 'frame ' : ''}${typeof props.style === 'object' ? JSON.stringify(props.style) : props.style ?? style}`
    if (owner) { owner.stills = true; owner.pics.push(key) }
    const had = stills.get(key), fresh = had && still_(had)
    let pic = fresh ? had : null
    const read = () => mineToo ? [...new Set(each(owner, 'asked', []).map(a => a[0]))].map(k => [k, versions.get(k)]) : null
    const make = () => {
      const was = { db, handlers, comps, drawn, gone, frame, owner, top, always, wired, saved, outlet, root }, did = acts.length, laid = layers.length, facts = { pages: appApi.pages, picking: appApi.picking, picked: appApi.picked }
      // A picture does nothing: what it wanted done while it was drawn is dropped.
      undo.push(() => { still = null; acts.length = did; layers.length = laid; if (!mineToo) { db = was.db; asked.clear(); changed(appApi, facts) } ({ handlers, comps, drawn, gone, frame, owner, top, always, wired, saved, outlet, root } = was); if (!mineToo) tables.clear() })
      try {
        // First of all: what goes wrong from here on is told of this picture, also when its page is not here yet.
        comps = new Map(); drawn = []; gone = []; top = owner = record('still', null)
        const over = props.style ? scopeOf(scopes.base, props.style) : root, o = pageOf(id, over)
        still = { s, sized: [], owner: was.owner }
        if (!mineToo) { db = {}; saved = {}; wired = false; tables.clear(); asked.clear(); changed(appApi, { pages: [], picking: false, picked: [] }); seed(o.samples, o.home) }
        // With the frame around it: that of the style, and what stands in it are samples too.
        let F = null
        if (props.frame) { const m = load('screens/shell').exports; seed(m.samples, 'shell'); root = over; outlet = { f: o.f, scope: o.scope, home: o.home, page: o.page }; F = over.parts.Shell ?? kit.Shell ?? m.default }
        const face = F ? over.style : o.scope.style
        const kids = inRoom(view[0], view[1], () => inPage(o.page, {}, () => F ? component(F, {}, `still:${key}`, over, 'shell') : component(o.f, {}, `still:${key}`, o.scope, o.home)))
        const asks = mineToo ? each(owner, 'asked', []) : [], text = face.fonts.body, size = face.sizes.md
        let n = 0
        const fill = b => { n++; if (['text', 'entry', 'markdown'].includes(b.t)) { b.font ??= text; b.size ??= size } b.kids?.forEach(fill); return b }
        const small = kids.filter(b => !b.bare).map(b => smaller(fill(b), s)).filter(Boolean)
        pic = { kinds: read(), timed: mineToo && timedIn(owner) ? clock : undefined, asks, n, ...(apart ? { kept: fast.keep(small) } : { kids: small }), sized: still.sized, bg: inkOf('bg', face, 'page'), color: inkOf('text', face, 'page') }
        putStill(key, pic)
      } catch (e) { pic = { failed: e.message, kinds: read(), sized: [] }; putStill(key, pic) }
      finally { undo.pop()() }
      return pic
    }
    if (!pic && !still) if (apart) todo.set(key, make); else if (made < previews) { made++; make() }
    pic ??= had
    if (!apart && (!pic || !fresh && fast && pic === had) && !still) { always = true; owner?.timers.push(['stills', { f: () => { state.dirty = true }, ms: 16 }]) }
    const box = { t: 'col', k: path, w, h: high, clip: true, still: id }
    for (const k of ['x', 'y', 'radius', 'border', 'borderW', 'label']) if (n[k] !== undefined) box[k] = n[k]
    if (pic && !pic.failed && !(still && pic.kept)) return { ...box, bg: pic.bg, color: pic.color, ...(pic.kept ? { kept: pic.kept } : { kids: pic.kids }) }
    return { ...box, kids: inside(kids, path, scope, h).filter(b => !b.bare) }
  }
  const seed = (samples, h) => { for (const [k, l] of Object.entries(samples ?? {})) { const kind = k.startsWith('./') ? `${h}/${k.slice(2)}` : k; if (!rowsOf(kind).length) { db[kind] = l.map((r, i) => ({ id: String(r.id ?? `s${i + 1}`), ...r })); bump(kind) } } }

  // ---- records from outside
  // `db` is what the page sees. A change shows at once; what lies under it is kept until the server has answered.
  const under = new Map(), waiting = []
  const find = (l, id) => fast ? fast.find(l, id) : l.findIndex(r => r.id === id)
  const lay = (kind, id, row) => { const l = rowsOf(kind), i = find(l, id); if (row === undefined) { if (i >= 0) l.splice(i, 1) } else if (i < 0) l.push(row); else l[i] = row; bump(kind); state.dirty = true }
  const over = (row, w) => w.what === 'del' ? undefined : { ...row, ...w.fields, id: w.id }
  const seen = (kind, id) => { let row = under.get(`${kind}/${id}`); for (const w of waiting) if (w.kind === kind && w.id === id) row = over(row, w); lay(kind, id, row) }
  const wait = (what, kind, id, fields, was) => { const at = `${kind}/${id}`, n = ++sent; if (!under.has(at)) under.set(at, was); waiting.push({ n, what, kind, id, fields }); return n }
  let sent = 0

  // ---- a server
  // A client with a server keeps what that answered, question by question. `rows` are the server's; what this device
  // changed since, `layers`, lies over them until the server says that its rows have it, or refuses it.
  // Two components that ask the same thing share a question. Docs: docs/WIRE.md.
  let wired = false, names = 0, turn = 0, look = null
  const LOCAL = set('session environments notices pasted scans conflicts attachments'), PIECE = 60
  const questions = new Map(), named = new Map(), layers = []
  const fresh = () => `n${engine.mark ?? ''}${(++uid).toString(36)}`
  const parted = k => { const at = k.lastIndexOf('/'); return [k.slice(0, at), k.slice(at + 1)] }
  const question = (kind, q) => {
    const want = { kind }
    if (q.where && Object.values(q.where).some(v => v !== undefined)) want.where = q.where
    if (q.find) want.find = String(q.find)
    if (q.sort) want.sort = q.sort
    if (q.limit !== undefined) want.limit = q.limit
    if (q.groupBy !== undefined && q.groupBy !== null && q.groupBy !== '') want.groupBy = q.groupBy
    if (q.agg && Object.keys(q.agg).length) want.agg = q.agg
    if (q.include && Object.keys(q.include).length) want.include = q.include
    const key = JSON.stringify(want)
    let a = questions.get(key)
    if (!a) questions.set(key, a = { key, kind, want: JSON.parse(key), name: '', rows: null, count: 0, part: false, old: false, known: null, shown: null, at: -1, last: 0 })
    return a
  }
  // A row that is here from any question.
  const known = (kind, id) => {
    let row
    for (const a of questions.values()) if (a.kind === kind && a.rows) { const i = find(a.rows, id); if (i >= 0) { row = a.rows[i]; break } }
    for (const l of layers) if (l.kind === kind && l.id === id) row = l.what === 'del' ? undefined : (l.over && l.over[0] === row ? l.over : l.over = [row, laid(row, l)])[1]
    return row
  }
  const laid = (row, l) => { const o = { ...row, ...l.fields, id: l.id }; for (const k in l.fields) if (o[k] === null) delete o[k]; return o }
  const picked = (rows, q) => { const words = (q.find ?? '').toLowerCase().split(/\s+/).filter(Boolean); return fast ? fast.pick(rows, q.where, words, q.sort, q.limit) : rows }
  const shown = a => {
    const at = versions.get(a.kind) ?? 0
    if (a.at === at && a.shown) return a.shown
    a.at = at
    if (a.want.groupBy || a.want.agg || a.want.include) return a.shown = a.rows ?? []
    let rows = a.rows
    // Not answered yet: what other answers know, which is often all of it.
    if (!rows) {
      const all = new Map()
      if (a.kind !== 'found' && !a.want.find) for (const b of questions.values()) if (b.kind === a.kind && b.rows) for (const r of b.rows) if (r && !all.has(r.id)) all.set(r.id, r)
      rows = picked([...all.values()], a.want)
    }
    const mine = layers.filter(l => l.kind === a.kind)
    if (mine.length) {
      rows = rows.slice()
      const { where, sort, limit } = a.want, field = sort?.[0] === '-' ? sort.slice(1) : sort
      for (const l of mine) {
        const i = find(rows, l.id)
        if (l.what === 'del') { if (i >= 0) rows.splice(i, 1); continue }
        const from = i >= 0 ? rows[i] : l.what === 'add' ? undefined : known(a.kind, l.id)
        if (!l.made || l.from !== from) { l.from = from; l.made = i < 0 && from ? from : laid(from, l) }
        const row = l.made
        if (picked([row], { where, find: a.want.find }).length === 0) { if (i >= 0) rows.splice(i, 1); continue }
        if (i >= 0 && !(field && field in l.fields)) { rows[i] = row; continue }
        if (i >= 0) rows.splice(i, 1)
        let to = rows.length
        if (field) for (to = 0; to < rows.length; to++) if (rows[to] && picked([rows[to], row], { sort })[0] === row) break
        rows.splice(to, 0, row)
      }
      if (limit !== undefined && rows.length > Math.abs(limit)) rows = limit < 0 ? rows.slice(limit) : rows.slice(0, limit)
    }
    // A list that is only partly here has its whole length, and says which of its rows somebody read.
    return a.shown = rows
  }
  // The prompt and its chat show before the server has them.
  const prompted = (text, chat, o) => {
    const had = known('chats', chat), at_ms = clock, n = 1e12 + ++uid
    if (o.instead) return
    layers.push({ step: 0, what: 'put', kind: 'chats', id: chat, fields: had ? { at_ms, ...(had.status === 'running' ? {} : { status: 'running', started_ms: at_ms }) } : { title: text.split('\n')[0].slice(0, 80), status: 'running', at_ms, started_ms: at_ms } })
    layers.push({ step: 0, what: 'add', kind: 'messages', id: fresh(), fields: { chat, n, role: 'user', status: had?.status === 'running' && !o.now ? 'queued' : 'sent', text, at_ms } })
    bump('chats'); bump('messages')
  }
  // `saved` is what `useSaved` reads: the rows of the kind `kept`, taken apart.
  const keptNow = () => {
    for (const a of questions.values()) if (a.kind === 'kept' && (a.rows || layers.some(l => l.kind === 'kept'))) {
      const home = a.want.where?.id, row = shown(a)[0] ?? {}
      if (home === undefined) continue
      for (const k of Object.keys(saved)) if (parted(k)[0] === home && !(parted(k)[1] in row)) { delete saved[k]; engine.savedNow(k) }
      for (const f in row) if (f !== 'id') { const k = `${home}/${f}`; if (!(k in saved) || JSON.stringify(saved[k]) !== JSON.stringify(row[f])) { saved[k] = row[f]; engine.savedNow(k) } }
    }
  }
  const changedBy = (a, ops) => {
    const rows = a.rows.slice(), out = i => rows.splice(i, 1)
    for (const op of ops) {
      const id = op.del ?? op.id ?? op.put?.id, i = find(rows, id), at = Math.min(op.at ?? 0, rows.length)
      if (op.del !== undefined) { if (i >= 0) out(i); else if (a.part && op.was < rows.length) out(op.was) }
      else if (op.put) { if (i >= 0) out(i); else if (a.part && op.was < rows.length) out(op.was); rows.splice(Math.min(op.at ?? rows.length, rows.length), 0, op.put) }
      else if (i >= 0) {
        const row = { ...rows[i], ...op.set }
        for (const f of op.cut ?? []) delete row[f]
        for (const f in op.edit ?? {}) { const [from, gone, words] = op.edit[f]; row[f] = fast.edit(row[f] ?? '', from, gone, words) }
        rows[i] = row
        if (op.at !== undefined && at !== i) { out(i); rows.splice(at, 0, row) }
      }
      if (a.part && op.set === undefined) a.known.clear()
    }
    return rows
  }

  // ---- one draw
  let handlers = [], acted = false, dues = new Map(), again = 0, checked = 0
  const ran = new Map()
  const equal = (a, b) => a === b || a.length === b.length && a.length <= 1000 && a.every((r, i) => r === b[i])
  const refresh = () => {
    // What reads the time with `now()` follows it after a press or a timer; when only records came, a second late will do.
    const day = dayOf(new Date(clock)), news = checked !== changes, late = acted ? 0 : 1000
    acted = false
    for (const c of busy) if (!c.stale) {
      if (c.clock !== undefined && c.clock !== clock && clock - c.clock >= late || c.day !== undefined && c.day !== day || c.stills && c.pics.some(k => { const p = stills.get(k); return p && !still_(p) })) stale(c)
      else if (news) for (const a of c.asked) {
        if (typeof a[1] !== 'object') { const l = rowsOf(a[0]); if ((wired && !LOCAL.has(a[0]) ? known(a[0], a[1]) : l[find(l, a[1])]) !== a[2]) { stale(c); break } }
        else { const rows = answer(a[0], a[1]); if (!equal(rows, a[2])) { stale(c); break } a[2] = rows }
      }
    }
    checked = changes
    for (const id of fast.moved()) stale(byId.get(id))
  }
  const once = () => {
    handlers = []; made = 0; count = 0; depth = 0; run = null; embedStack = []; draws++; drawn = []; gone = []; state.dirty = false
    const m = load(page), P = m.exports.default; engine.meta = m.exports.page ?? {}
    if (typeof P !== 'function') throw Error(`${page}: export default a component`)
    if (!engine.seeded) { engine.seeded = true; if (!engine.hosted) { seed(m.exports.samples, homeOf(P, page)); if (engine.shell) seed(load('screens/shell').exports.samples, 'shell') } }
    const { f: Now, scope } = instead(P, scopeOf(root, engine.meta.style)), h0 = homeOf(P, page)
    changed(appApi, { page: { id: page, title: engine.meta.title ?? '', ...app.page } }); roomed()
    if (fast?.loosened()) whole = true
    if (whole) { comps = new Map(); byId.clear(); ids = spare.length = 0; busy.clear(); leads.clear(); sized.clear(); embedScopes.clear(); fast?.clear(); checked = changes; top = null } else refresh()
    const before = top?.kids ?? []
    frame = owner = null; always = false; top = record('', null)
    let tree
    if (engine.shell) { outlet = { f: Now, scope, home: h0, page: appApi.page }; tree = component(root.parts.Shell ?? kit.Shell ?? load('screens/shell').exports.default, {}, 'shell', root, 'shell') }
    else tree = component(Now, {}, 'page', scope, h0)
    // What was pasted is asked about over everything, whatever frame a style has. A style that cannot draw it leaves it to the plain one.
    if (engine.shell && engine.hosted && db.pasted?.length) {
      const P = load('screens/paste').exports.default
      let over; try { over = component(P, {}, 'paste', root, 'paste') } catch { over = component(P, {}, 'paste plain', scopes.base, 'paste') }
      tree = [...tree, ...over]
    }
    for (const k of before) if (k.seen !== draws) drop(k)
    engine.scope = engine.shell ? root : scope
    // Effects run once the screen is there, and draw again when they changed something.
    const set = new Map(); for (const c of drawn) for (const [k, e] of c.effects) set.set(k, e)
    for (const [k, e] of set) { const had = ran.get(k); if (had && e.deps && had.deps && had.deps.length === e.deps.length && had.deps.every((d, i) => Object.is(d, e.deps[i]))) continue; had?.stop?.(); const stop = e.f(); ran.set(k, { deps: e.deps, stop: typeof stop === 'function' ? stop : null }) }
    for (const k of whole ? [...ran.keys()] : gone) if (!set.has(k)) { ran.get(k)?.stop?.(); ran.delete(k) }
    whole = !fast
    return tree
  }
  // A limit stops the engine at once: no `finally` runs. What was under way is put right before the next call.
  let going = false
  const righted = () => { while (undo.length) undo.pop()(); frame = owner = run = null; embedStack = []; depth = nested = again = 0; going = false; whole = true }
  // What was run only for a picture has done its work: its code is run again should the page be opened or change, and the state it
  // had is no one's.
  const letGo = was => {
    for (const l of [slots, kept, setters]) for (const k of [...l.keys()]) if (/^([^>|]*>)?still:/.test(k)) l.delete(k)
    for (const [p, m] of [...modules]) {
      if (was.has(p) || !/^(apps|pages|parts)\//.test(p)) continue
      modules.delete(p)
      for (const f of Object.values(m.exports)) if (typeof f === 'function') { home.delete(f); part.delete(f) }
    }
  }
  // The next preview on the screen that waits for its picture. Those whose source is not here are only asked for.
  const picture = () => {
    let any = false
    for (const key of top ? each(top, 'pics', []) : []) {
      const make = todo.get(key); if (!make) continue
      todo.delete(key); going = true; doing = key
      const asked = wanted.size, was = new Set(modules.keys()), pic = make()
      letGo(was)
      going = false; doing = null; any = true; fewer()
      for (const c of busy) if (c.pics.includes(key)) stale(c)
      state.dirty = true
      if (!(pic.failed && wanted.size > asked)) return true
    }
    if (!any) todo.clear()
    return any
  }
  // It went over a limit, and is not tried again as it is.
  const pictured = () => { const key = doing; while (undo.length) undo.pop()(); frame = owner = run = null; depth = 0; going = false; doing = null; if (key) { putStill(key, { failed: 'It takes too long', kinds: null, sized: [], stuck: true }); for (const c of busy) if (c.pics.includes(key)) stale(c); state.dirty = true } }
  let passing = null
  const timers = () => new Map(top ? each(top, 'timers', []) : [])
  const engine = {
    names: box, get db() { return db }, slots, saved, acts, sizes, page: null, meta: null,
    // Called once the names above are in reach of the modules, and again after an edit.
    begin(s, files) { style = s ?? style; if (files) { kits = {}; for (const p of files) kits[p] = [] } whole = true; modules.clear(); home.clear(); part.clear(); pageCache.clear(); embedScopes.clear(); seededEmbeds.clear(); noStills(); loadKit(); scopes.base = scopeOf({ style: {}, parts: {} }, load('styles/night').exports.style); root = scopeOf(scopeOf(scopes.base, style), look); return engine },
    // Modules that were missing have come. One that was there before needs `begin`.
    arrived() { for (const [k, p] of stills) if (p.failed && !p.stuck) putStill(k); for (const c of busy) if (c.stills) stale(c); state.dirty = true },
    wanted() { const l = [...wanted]; wanted.clear(); return l },
    apart() { apart = true }, picture, pictured, pictures() { return todo.size > 0 },
    forget(paths) { whole = true; pageCache.clear(); embedScopes.clear(); noStills(); for (const p of paths) modules.delete(p) },
    draw() {
      if (going) righted()
      going = true
      try {
        let tree = once()
        while (state.dirty) { if (++again >= 25) throw Error('The page changes its own state every time it is drawn'); tree = once() }
        const st = engine.scope.style
        return engine.tree = { style: { bg: inkOf('bg', st, 'page'), text: inkOf('text', st, 'page'), accent: inkOf('accent', st, 'page'), font: st.fonts.body, size: st.sizes.md }, kids: tree.map(b => b.bare ? { t: 'text', k: 'words', text: b.text } : b) }
      } catch (e) { whole = true; throw e } finally { again = 0; going = false }
    },
    // Runs what a person did: `n.on.press` and so on hold the number of what to run.
    fire(id, ...args) { acted = true; const f = handlers[id]; if (!f) return; f(...args); return state.dirty },
    // As `key`, but says whether somebody took it. `framed` is for the frame only.
    pressed(k) { return hit(k, heard(k)) },
    framed(k) { return hit(k, framed(k)) },
    // The key came up again; with none, all did: the window is not in front any more. Says whether somebody took it.
    released(k) { let took = false; for (const q of k == null ? [...holding.keys()] : [k]) if (lift(q)) took = true; return took },
    // Where the node with key `k` comes from: the module and the component that drew it, and the record that one was given.
    whence(k) {
      let c = top; if (!c) return {}
      for (let next = c; next; c = next ?? c) next = c.kids.find(x => k.startsWith(x.at))
      const o = {}
      for (; c && c !== top; c = c.up) {
        const at = home.get(c.f) ?? ''
        if (!o.part && !at.startsWith('kit/')) { o.path = at || page; o.part = c.f.name || 'Part' }
        if (!o.rec) for (const v of Object.values(c.props ?? {})) if (v && typeof v === 'object' && typeof v.id === 'string') for (const a of questions.values()) if (!o.rec && a.rows && find(a.rows, v.id) >= 0) o.rec = `${a.kind}/${v.id}`
        if (c.page) break
      }
      return o
    },
    key(k) { acted = true; hit(k, heard(k)); return state.dirty },
    pass(ms, most = Infinity) {
      acted = true; let now = timers(); const p = passing ??= { end: clock + ms, due: new Map([...now].map(([k, t]) => [k, clock + t.ms])) }
      for (let i = 0; i < most; i++) {
        const next = [...p.due].sort((a, b) => a[1] - b[1])[0]; if (!next || next[1] > p.end) { clock = p.end; acted = true; passing = null; return false }
        clock = next[1]; const t = now.get(next[0]); if (t) { t.f(); p.due.set(next[0], clock + t.ms) } else p.due.delete(next[0])
        if (state.dirty) { engine.draw(); now = timers() }
      }
      return true
    },
    resize(w, h, bw = 0, bh = 0) { buttons = bw ? Object.freeze({ w: bw, h: bh }) : NONE; size.width = w; size.height = h; changed(screen, { width: w, height: h, narrow: w < 720, phone: w < 720 }); state.dirty = true },

    // Whether the frame that was drawn last leaves room for the buttons of the window.
    leads() { let n = 0; for (const share of leads.values()) n += share; return n >= 1 },

    // ---- for a client, which has the time, the records and the sizes
    // When the next timer is due, or nothing. A timer keeps its time from one draw to the next.
    due() {
      const now = timers(), was = dues; dues = new Map()
      for (const [k, t] of now) { const had = was.get(k); dues.set(k, had && had.ms === t.ms ? had : { ms: t.ms, at: clock + t.ms }) }
      let at; for (const d of dues.values()) if (at === undefined || d.at < at) at = d.at
      return at
    },
    // The time, as handlers and the next draw see it.
    at(now) { clock = Math.max(clock, now) },
    run(f, ...args) { acted = true; f(...args); return state.dirty },
    // Runs each timer that is due once, however long the client was away.
    tick(now) { engine.due(); clock = Math.max(clock, now); const all = timers(); for (const [k, d] of dues) if (d.at <= clock) { acted = true; d.at = Math.max(d.at + d.ms, clock + 1); all.get(k)?.f() } return state.dirty },
    sized(k, z) { const had = sizes.get(k) ?? {}; if (Object.keys(z).every(p => had[p] === z[p])) return state.dirty; sizes.set(k, { ...had, ...z }); const c = comps.get(sized.get(k)); if (c) { stale(c); state.dirty = true } return state.dirty },
    savedNow(k) { for (const c of busy) if (c.saved.includes(k)) stale(c) },
    setSaved(o) { for (const [k, v] of Object.entries(o)) { if (v === null || v === undefined) delete saved[k]; else saved[k] = v; engine.savedNow(k) } state.dirty = true },
    // What the app says about itself: `app.pages`, `app.person` and the like.
    about(o) { whole = true; Object.assign(app, o); changed(appApi, o); state.dirty = true },
    open(p, params = {}, more = {}) { whole = true; page = p; Object.assign(app, more); changed(appApi, { ...more, params }); engine.shell = more.shell ?? engine.shell; state.dirty = true },
    setRows(kind, rows) { const l = fast ? rows : rows.map(r => ({ ...r })); // from Blood they are new already
      for (const k of [...under.keys()]) if (k.startsWith(kind + '/')) { const id = k.slice(kind.length + 1), i = find(l, id); under.set(k, i < 0 ? undefined : l[i]) } db[kind] = l; bump(kind); state.dirty = true; for (const id of new Set(waiting.filter(w => w.kind === kind).map(w => w.id))) seen(kind, id) },
    setRow(kind, id, row) { const at = `${kind}/${id}`, r = row ? { ...row, id } : undefined; if (under.has(at)) { under.set(at, r); seen(kind, id) } else lay(kind, id, r) },
    // The server's answer to change `n`: taken, or refused and so taken back.
    settled(n, ok) { const i = waiting.findIndex(w => w.n === n); if (i < 0) return; const [w] = waiting.splice(i, 1), at = `${w.kind}/${w.id}`; if (ok) under.set(at, over(under.get(at), w)); seen(w.kind, w.id); if (!waiting.some(x => x.kind === w.kind && x.id === w.id)) under.delete(at) },
    // From now on there is a server: `mark` begins the ids of what is made here.
    wire(mark) { wired = true; engine.mark = mark; tables.clear(); whole = true; state.dirty = true },
    // A part of a style over all, as a person set it. It holds after the next `begin`.
    dress(o) { look = o },
    // Numbers of steps that were not sent yet have to be higher.
    later(by) { for (const l of layers) if (l.step) l.step += by },
    // What a `news` says of rows: entries of docs/WIRE.md, up to which step they have what was done here, and steps that were refused.
    news(list, done, refused) {
      for (const e of list ?? []) {
        const a = named.get(e.q); if (!a) continue
        if (e.error !== undefined) { a.rows = []; a.count = 0; a.part = false; a.old = false }
        else if (e.rows) {
          if (e.from === undefined) { a.rows = e.rows; a.part = false }
          else {
            if (e.anew || !a.part || !a.rows) { a.rows = fast.long(e.count ?? e.rows.length); a.part = true; a.known = new Set() }
            else a.rows = a.rows.slice()
            for (let i = 0; i < e.rows.length; i++) a.rows[e.from + i] = e.rows[i]
          }
          a.old = false
        } else if (e.ops && a.rows && !a.old) a.rows = changedBy(a, e.ops)
        if (e.count !== undefined) { a.count = e.count; if (a.part && a.rows.length !== e.count) { if (a.rows.length > e.count) a.rows.length = e.count; else a.rows = a.rows.concat(fast.long(e.count - a.rows.length)) } }
        bump(a.kind)
      }
      const gone = new Set(refused ?? [])
      for (let i = layers.length - 1; i >= 0; i--) if (layers[i].step && (layers[i].step <= done || gone.has(layers[i].step))) { bump(layers[i].kind); layers.splice(i, 1) }
      keptNow()
      const all = (list ?? []).some(e => named.get(e.q)?.kind === 'pages') && [...questions.values()].find(a => a.kind === 'pages' && a.rows && !a.want.where && !a.want.limit)
      if (all) changed(appApi, { pages: shown(all) })
      state.dirty = true
    },
    // What the acts taken so far belong to.
    stepped(n) { for (const l of layers) if (!l.step) l.step = n },
    // Offline outbox: restore pending optimistic layers after restart, claim them on replay, or drop on Keep Server.
    overlay(list) { for (const l of list ?? []) { layers.push({ step: l.step ?? 0, what: l.what, kind: l.kind, id: l.id, fields: l.fields }); bump(l.kind) } state.dirty = true },
    claim(kind, id, step) { for (const l of layers) if (!l.step && l.kind === kind && l.id === id) l.step = step },
    unlayer(kind, id) { for (let i = layers.length - 1; i >= 0; i--) if (layers[i].kind === kind && layers[i].id === id) layers.splice(i, 1); bump(kind); state.dirty = true },
    // The server forgot what it told this client: rows stay on the screen until they come anew. All that is asked, by name.
    again() { const o = {}; for (const a of named.values()) { a.old = true; a.known?.clear(); o[a.name] = a.want } return o },
    // What to ask the server for, and what not any more, as the last draw has it. Nothing when that is the same.
    wants() {
      if (!wired || !top) return null
      const live = new Set(), one = [], out = { want: {}, drop: [], need: {} }, all = each(top, 'asked', [])
      for (const key of each(top, 'pics', [])) all.push(...(stills.get(key)?.asks ?? []))
      for (const [kind, q] of all) { if (LOCAL.has(kind)) continue; if (typeof q === 'object') live.add(question(kind, q)); else if (q !== undefined && q !== null && q !== '') one.push([kind, q]) }
      for (const k of each(top, 'saved', [])) live.add(question('kept', { where: { id: parted(k)[0] } }))
      for (const [kind, id] of one) { let has = false; for (const a of live) if (a.kind === kind && a.rows && find(a.rows, id) >= 0) { has = true; break } if (!has) live.add(question(kind, { where: { id } })) }
      let any = false; turn++
      for (const a of live) { a.last = turn; if (!a.name) { a.name = `q${++names}`; named.set(a.name, a); out.want[a.name] = a.want; any = true } }
      // What was asked before is kept a while, so that going back shows it at once.
      const idle = [...named.values()].filter(a => a.last !== turn).sort((a, b) => a.last - b.last), most = 40
      let words = 0; for (const a of idle) if (a.want.find) words++
      let left = idle.length
      for (const a of idle) if (left > most || named.size > 150 || a.want.find && words > 2) { if (a.want.find) words--; left--; out.drop.push(a.name); named.delete(a.name); questions.delete(a.key); any = true }
      for (const [k, a] of questions) if (!a.name) questions.delete(k)
      // Rows of long lists that were read and are not here, and those next to them.
      const read = fast.missed(), of = new Map()
      for (let i = 0; i < read.length; i += 2) { const l = of.get(read[i]); if (l) l.push(read[i + 1]); else of.set(read[i], [read[i + 1]]) }
      if (of.size) for (const a of live) {
        const places = a.part && of.get(longs.get(a.shown)); if (!places) continue
        const ranges = []
        for (const at of places) for (const p of [Math.floor(at / PIECE), Math.floor(at / PIECE) + 1, Math.floor(at / PIECE) - 1]) {
          if (p < 0 || p * PIECE >= a.rows.length || a.known.has(p) || ranges.length >= 20 || a.rows[p * PIECE] && a.rows[Math.min(p * PIECE + PIECE, a.rows.length) - 1]) continue
          a.known.add(p); ranges.push([p * PIECE, Math.min((p + 1) * PIECE, a.rows.length)])
        }
        if (ranges.length) { out.need[a.name] = ranges; any = true }
      }
      return any ? out : null
    },
    // Whether something on the screen was asked and has no answer yet.
    waits() { if (!wired || !top) return false; for (const [kind, q] of each(top, 'asked', [])) if (!LOCAL.has(kind) && typeof q === 'object' && !question(kind, q).rows) return true; return false },
    // The samples of a page as records, for a page that was never opened.
    samples(path) { const m = load(path).exports, h = path.split('/')[1], o = {}; for (const [k, l] of Object.entries(m.samples ?? {})) o[k.startsWith('./') ? `${h}/${k.slice(2)}` : k] = l.map((r, i) => ({ ...r, id: String(r.id ?? `s${i + 1}`) })); return o },
    asks() { const all = new Map(); if (top) for (const [kind, q] of each(top, 'asked', [])) all.set(JSON.stringify([kind, q]), typeof q === 'object' ? { kind, ...q } : { kind, id: q }); return [...all.values()] },
    take() { return acts.splice(0) },
    keep() { const o = {}; for (const [k, v] of slots) if (v !== undefined && typeof v !== 'function') o[k] = v; return o },
    restore(o) { whole = true; for (const [k, v] of Object.entries(o)) slots.set(k, v); state.dirty = true },
    get dirty() { return state.dirty },
    isDirty() { return state.dirty },
    rows(kind) { return db[kind] },
    // What a module says about itself: `page` of a page, `style` of a style.
    told(path) { const m = load(path).exports; return m.page ?? m.style ?? null },
    lacks(path) { const m = load(path).exports.page ?? {}; return ['title', 'icon', 'about'].filter(k => !m[k]) },
    // The previews that could not be drawn, and why.
    failed() { return [...stills].filter(([, p]) => p.failed).map(([k, p]) => [k, p.failed]) },
    fresh() { whole = true; state.dirty = true },
    // For comparing two engines: the tree as words, and an event of the node with that key.
    plain() { return JSON.stringify(engine.tree, (k, v) => typeof v === 'function' ? 1 : v) },
    fireAt(k, on, ...args) {
      const seek = l => { for (const n of l ?? []) { if (n.k === k && n.on?.[on] !== undefined) return n; const m = seek(n.kids) ?? seek(n.runs); if (m) return m } }
      const f = seek(engine.tree.kids)?.on[on]; acted = true; (typeof f === 'function' ? f : handlers[f])?.(...args); return state.dirty
    },
  }
  engine.hosted = hosted
  return engine
}
