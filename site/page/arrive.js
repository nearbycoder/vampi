// The change from one design to another. Each design comes in its own way, from site/page/arrive/: that says which cells of the
// window turn first, and may lay something over them. What is in both designs travels, and changes when the edge reaches it.
export const ease = t => 1 - (1 - t) ** 3, hard = t => t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v))
export const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]
const root = document.documentElement, ALL = ['w0', 'w1', 'far', 'near'], at = n => document.querySelector({ w0: 'h1 > span', w1: 'h1 > span + span' }[n] ?? `.${n} .glass`)
const bounds = p => [Math.min(...p.map(q => q[0])), Math.min(...p.map(q => q[1])), Math.max(...p.map(q => q[0])), Math.max(...p.map(q => q[1]))]

// All cells at one moment, as one shape of a fixed number of points, so that the browser moves between two of them by itself.
// `dx`, `dy`: where the part is that it is for. `not`: all that is outside of them, within its size.
function shape(cells, t, dx = 0, dy = 0, sx = 1, sy = 1, not) {
  const pts = not ? [`-900px -900px,${not[0] + 900}px -900px,${not[0] + 900}px ${not[1] + 900}px,-900px ${not[1] + 900}px,-900px -900px`] : ['-900px -900px']
  for (const { from, to, a = 0, b = 1, by = ease } of cells) {
    const k = by(clamp((t - a) / (b - a || 1))), p = to.map((q, i) => `${((from[i][0] + (q[0] - from[i][0]) * k - dx) / sx).toFixed(1)}px ${((from[i][1] + (q[1] - from[i][1]) * k - dy) / sy).toFixed(1)}px`)
    pts.push(p.join(), p[0], '-900px -900px')
  }
  return `polygon(${not ? 'evenodd,' : ''}${pts.join()})`
}

export function arrive(put, way, from, free) {
  // A headline that is set in another number of lines does not travel: the edge goes over it where it stands.
  const KEEPS = free ? ALL.slice(2) : ALL
  const w = innerWidth, h = innerHeight, x = clamp(from ? from.x + from.width / 2 : w / 2, 0, w), y = clamp(from ? from.y + from.height / 2 : h / 2, 0, h), seen = r => r && r.width && r.bottom > 0 && r.top < h
  const token = k => getComputedStyle(root).getPropertyValue(`--${k}`), was = Object.fromEntries(KEEPS.map(n => [n, at(n)?.getBoundingClientRect()])), ground = token('ground')
  // Only what can be seen gets a picture of its own.
  const named = KEEPS.filter(n => seen(was[n])); for (const n of named) at(n).style.viewTransitionName = n
  let veil, fresh = []
  const t = document.startViewTransition(() => {
    put()
    for (const n of KEEPS) { const e = at(n); if (!named.includes(n) && e && seen(e.getBoundingClientRect())) { e.style.viewTransitionName = n } }
    // Parts that this way brings one by one.
    fresh = (way.fresh ?? []).map(q => document.querySelector(q)).filter(e => e && seen(e.getBoundingClientRect())); fresh.forEach((e, i) => { e.style.viewTransitionName = `f${i}` })
    if (way.veil) { veil = Object.assign(document.createElement('div'), { className: 'veil', ariaHidden: true }); document.body.append(veil) }
  })
  const on = (part, frames, opts) => root.animate(frames, { fill: 'both', easing: 'linear', ...opts, pseudoElement: `::view-transition-${part}` })
  t.ready.then(() => {
    const look = Object.fromEntries(['ground', 'text', 'accent', 'line', 'surface', 'raised', 'muted', 'tint', 'ink1', 'ink2', 'ink3'].map(k => [k, token(k)])), ms = way.ms ?? 640
    // All cells go round the same way; where two of them lie over each other they would cancel otherwise.
    const parts = KEEPS.map(n => ({ n, a: was[n], b: at(n)?.getBoundingClientRect() })).filter(p => p.b && (seen(p.a) || seen(p.b)))
    const how = way.go({ w, h, x, y, look, before: { ground }, parts, fresh: fresh.map((e, i) => ({ n: `f${i}`, r: e.getBoundingClientRect() })), veil, on, ms }), turned = l => l.map(c => c.to.reduce((n, q, i) => { const r = c.to[(i + 1) % c.to.length]; return n + q[0] * r[1] - r[0] * q[1] }, 0) < 0 ? { ...c, from: [...c.from].reverse(), to: [...c.to].reverse() } : c), cells = turned(how.cells), over = how.over ? turned(how.over) : cells, steps = Math.ceil(ms / (way.step ?? 40)), times = Array.from({ length: steps + 1 }, (_, i) => i / steps), all = { duration: ms }
    on('new(root)', times.map(t => ({ clipPath: shape(cells, t), offset: t })), all)
    const moves = new Map(document.getAnimations().filter(a => a.effect.pseudoElement?.startsWith('::view-transition-group(')).map(a => [a.effect.pseudoElement.slice(24, -1), a]))
    for (const { n, a, b } of parts) {
      const old = seen(a) && named.includes(n), now = seen(b)
      if (!old || !now) { if (old) on(`old(${n})`, [{ opacity: 1 }, { opacity: 0 }], { duration: 160 }); if (now) on(`new(${n})`, [{ opacity: 0 }, { opacity: 1 }], { duration: 220, delay: ms * .5 }); continue }
      // It travels from where it was to where it will be, and the edge that goes over the page goes through it too.
      const [d0, d1] = how.travel ?? [.06, .86], k = t => hard2(clamp((t - d0) / (d1 - d0))), place = t => { const q = k(t); return [a.x + (b.x - a.x) * q, a.y + (b.y - a.y) * q, a.width + (b.width - a.width) * q, a.height + (b.height - a.height) * q] }
      moves.get(n)?.cancel()
      on(`group(${n})`, times.map(t => { const [px, py, pw, ph] = place(t); return { transform: `translate(${px.toFixed(1)}px,${py.toFixed(1)}px) scale(${(pw / b.width).toFixed(4)},${(ph / b.height).toFixed(4)})`, width: `${b.width}px`, height: `${b.height}px`, transformOrigin: '0 0', offset: t } }), all)
      const own = how.part?.(n)
      if (own) { on(`old(${n})`, own.old, own.oldAt); on(`new(${n})`, own.in, own.at); continue }
      const reach = [Math.min(a.left, b.left) - 40, Math.min(a.top, b.top) - 40, Math.max(a.right, b.right) + 40, Math.max(a.bottom, b.bottom) + 40], close = l => l.filter(c => { const f = bounds(c.from), g = bounds(c.to); return Math.min(f[0], g[0]) < reach[2] && Math.max(f[2], g[2]) > reach[0] && Math.min(f[1], g[1]) < reach[3] && Math.max(f[3], g[3]) > reach[1] }), near = close(cells), under = close(over)
      on(`new(${n})`, times.map(t => { const [px, py, pw, ph] = place(t); return { clipPath: shape(near, t, px, py, pw / b.width, ph / b.height), offset: t } }), all)
      // A picture covers the one before it; letters do not.
      if (n[0] === 'w') on(`old(${n})`, times.map(t => { const [px, py, pw, ph] = place(t); return { clipPath: shape(under, t, px, py, pw / b.width, ph / b.height, [b.width, b.height]), offset: t } }), all)
    }
    // A bar that belongs to one of the two designs only.
    on('old(bar)', [{ transform: 'none' }, { transform: 'translateY(110%)' }], { duration: 220, easing: 'ease-in' }); on('new(bar)', [{ transform: 'translateY(110%)' }, { transform: 'none' }], { duration: 260, delay: ms * .35, easing: 'ease-out' })
    fresh.forEach((e, i) => { const own = how.come?.(i); if (own) on(`new(f${i})`, own.in, own.at) })
  }, () => {})
  t.finished.finally(() => { for (const n of KEEPS) at(n)?.style.removeProperty('view-transition-name'); for (const e of fresh) e.style.removeProperty('view-transition-name'); veil?.remove() })
  return t
}
// More is shown, or less. What stays goes to its new place; what is new comes out of the row above it, and what goes folds back there.
const MOVES = ['.top', '.first h1', '.first .lead', '.first .acts', '.first .choose', '.first .asks', '.first .make', '.first .far', '.first .near', '.first .told', '.first + section', '.first .orn']
export function shift(put) {
  const all = MOVES.map((q, i) => [`m${i}`, document.querySelector(q), q]).filter(m => m[1]), here = () => { const l = []; for (const [n, e] of all) { const r = e.getBoundingClientRect(), on = r.width && r.top < innerHeight && r.bottom > 0; e.style.viewTransitionName = on ? n : ''; if (on) l.push(n) } return l }
  const was = here(); let is
  const t = document.startViewTransition(() => { put(); is = here() }), on = (part, frames, ms, delay = 0) => root.animate(frames, { duration: ms, delay, fill: 'both', easing: 'cubic-bezier(.2,.7,.2,1)', pseudoElement: `::view-transition-${part}` })
  t.ready.then(() => {
    on('old(root)', [{ opacity: 0 }, { opacity: 0 }], 1)
    for (const a of document.getAnimations()) if (a.effect.pseudoElement?.startsWith('::view-transition-group(')) a.effect.updateTiming({ duration: 460, easing: 'cubic-bezier(.3,.7,.1,1)' })
    for (const [n, , q] of all) {
      const side = q.endsWith('near') ? 'translateX(46px)' : 'translateY(-26px)', a = was.includes(n), b = is.includes(n)
      if (b && !a) on(`new(${n})`, [{ opacity: 0, transform: side }, { opacity: 1, transform: 'none' }], 380, 90)
      if (a && !b) on(`old(${n})`, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: side }], 240)
      if (a && b) on(`old(${n})`, [{ opacity: 0 }, { opacity: 0 }], 1)
    }
  }, () => {})
  t.finished.finally(() => { for (const [, e] of all) e.style.removeProperty('view-transition-name') })
  return t
}
const hard2 = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2
export { hard2 as smooth }

// Things laid over the page while it changes.
export const add = (veil, css, html = '') => { const e = document.createElement('div'); e.style.cssText = css; e.innerHTML = html; veil.append(e); return e }
export const play = (e, frames, opts) => e.animate(frames, { fill: 'both', easing: 'linear', ...opts })
export const noise = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5; return s - Math.floor(s) }
