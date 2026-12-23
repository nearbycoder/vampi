// The change from one design to another. Each design has its own way, from site/page/arrive/: pieces that close over the page, and open
// on the next one. The page changes while it is covered, so nobody waits for that and nothing is seen half done.
//
// A piece is painted once and then only moved, turned, scaled or faded. That is done by the part of the browser that puts the picture
// together, which goes on while the page is busy. Nothing here may animate anything else (site/smooth.mjs measures it).
//
//   export default { in: 300, out: 380, go({ w, h, x, y, small, piece, name }) { piece({ … }) } }
//
// piece({ at: [left, top, width, height], css, html, from, to, a, b, c, d, by, off, into })
//   `from`: where it comes from, and `to`: where it leaves to, as transforms or as whole keyframes; between them it stands as it is.
//   It comes between `a` and `b` of the time to close, and goes between `c` and `d` of the time to open. `x`, `y` is where the press was.
//   `soft: 4` paints it at a quarter of its size, for what is larger than the window and has no fine edge: painting is what takes time.
// The colours of the new design are there as variables (--ground, --text, --accent, --tint, --ink1 …), its letters as --display.
export const OUT = 'cubic-bezier(.22,.8,.3,1)', BOTH = 'cubic-bezier(.6,0,.2,1)'
export const noise = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5; return s - Math.floor(s) }
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), px = v => typeof v === 'number' ? `${v.toFixed(1)}px` : v
const make = (css, up, html) => { const e = document.createElement('i'); e.className = 'go'; e.style.cssText = css; if (html) e.innerHTML = html; up.append(e); return e }
const frame = () => new Promise(requestAnimationFrame), later = () => new Promise(f => setTimeout(f))

// One sheet over all: for a device on which the pieces would stutter. It still has the colours of the design, and comes from the hand.
export const plain = { in: 240, out: 300, go({ h, y, piece }) {
  const up = y > h / 2 ? 1 : -1
  piece({ at: [0, 0, '100%', '100%'], css: 'border:solid var(--accent);border-width:6px 0;background:var(--ground)', from: `translateY(${up * 101}%)`, to: `translateY(${-up * 101}%)`, off: BOTH })
} }

// `ready`: what has to have come before the page is shown again. `put`: changes the page,
// and gives what is left to do, one thing for each of the next pictures.
export function arrive({ put, way, id, name, from, ready }) {
  const w = innerWidth, h = innerHeight, x = clamp(from ? from.x + from.width / 2 : w / 2, 0, w), y = clamp(from ? from.y + from.height / 2 : h / 2, 0, h)
  const veil = Object.assign(document.createElement('div'), { className: 'veil', ariaHidden: true }), { in: come = 300, out: go = 380 } = way; veil.dataset.design = id
  let pieces = []; const piece = p => { const [l, t, W, H] = p.at.map(px), k = p.soft ?? 1, o = p.origin ? `;transform-origin:${p.origin}` : ''
    const e = k === 1 ? make(`left:${l};top:${t};width:${W};height:${H};${p.css ?? ''}${o}`, p.into ?? veil, p.html) : make(`left:${l};top:${t};width:${W};height:${H}${o}`, p.into ?? veil)
    if (k !== 1) make(`left:0;top:0;width:${px(p.at[2] / k)};height:${px(p.at[3] / k)};transform:scale(${k});transform-origin:0 0;${p.css ?? ''}`, e, p.html)
    if (p.from) pieces.push([e, p]); return e }
  // Under all pieces, once they stand: so that no seam between them shows the page while it changes.
  const floor = make('inset:0;background:var(--ground);opacity:0', veil)
  way.go({ w, h, x, y, small: w < 700, piece, name })
  let changed = false, over = false, gone, had = 0, steps = []; const gaps = [], watch = t => { if (had) gaps.push(t - had); had = t; if (!changed) requestAnimationFrame(watch) }
  const change = () => { if (!changed) { changed = true; steps = put() ?? [] } }, end = () => { if (!over) { over = true; change(); for (const f of steps.splice(0)) f(); veil.remove(); gone() } }, me = { skip: end, slow: false, finished: new Promise(f => { gone = f }) }
  const none = { transform: 'none' }, run = (keys, from, to, whole, by) => (e, p) => e.animate(Array.isArray(p[keys]) ? p[keys] : keys === 'from' ? [{ transform: p.from }, none] : [none, { transform: p.to }], { duration: ((p[to] ?? 1) - (p[from] ?? 0)) * whole, delay: (p[from] ?? 0) * whole, easing: by(p), fill: 'both' }).finished
  const all = f => Promise.all(pieces.map(([e, p]) => f(e, p)))
  ;(async () => {
    document.body.append(veil); requestAnimationFrame(watch)
    await all(run('from', 'a', 'b', come, p => p.by ?? OUT)); if (over) return
    floor.style.opacity = 1; const took = gaps.slice(1).sort((a, b) => a - b), at = q => took[Math.floor(took.length * q)] ?? 0
    performance.mark('covered'); await ready; await frame(); await later(); if (over) return
    // Covered. The page changes in a task of its own, and has been painted when the pieces go.
    change()
    for (;;) { await frame(); await later(); if (over) return; const f = steps.shift(); if (!f) break; f() }
    // Where they could not follow, all of them give way to one sheet.
    if (at(.5) > 34 || at(.85) > 70) { me.slow = true; for (const [e] of pieces) if (e.parentNode === veil) e.style.display = 'none'; pieces = [[floor, { to: `translateY(${y > h / 2 ? -101 : 101}%)`, d: .7 }]] } else floor.style.opacity = 0
    performance.mark('opens'); await all(run('to', 'c', 'd', go, p => p.off ?? p.by ?? BOTH)); end()
  })().catch(end)
  return me
}

// More is shown, or less. What stays goes to its new place; what is new comes out of the row above it.
const MOVES = ['.top', '.first h1', '.first .lead', '.first .acts', '.first .choose', '.first .asks', '.first .make', '.first .far', '.first .near', '.first .told', '.first + section', '.first .orn']
export function shift(put, leave) {
  const all = MOVES.map(q => [document.querySelector(q), q]).filter(m => m[0]), here = () => new Map(all.map(([e]) => { const r = e.getBoundingClientRect(); return [e, r.width && r.top < innerHeight + 200 && r.bottom > -200 ? r : null] }))
  let over = false, changed = false, gone, runs = []; const change = () => { if (!changed) { changed = true; put() } }, end = () => { if (!over) { over = true; change(); for (const a of runs) a.cancel(); gone() } }, me = { skip: end, finished: new Promise(f => { gone = f }) }
  const on = (e, frames, duration, easing, delay = 0) => { const a = e.animate(frames, { duration, delay, easing, fill: 'both' }); runs.push(a); return a.finished }, none = { transform: 'none', transformOrigin: '0 0' }
  ;(async () => {
    const was = here(), leaves = leave ? [...document.querySelectorAll(leave)].filter(e => e.offsetWidth) : []
    if (leaves.length) { await Promise.all(leaves.map(e => on(e, [{ opacity: 1 }, { opacity: 0, transform: 'translateY(-14px)' }], 130, 'ease-in'))); if (over) return }
    const done = runs; runs = []; change(); for (const a of done) a.cancel()
    // Read once, after all is written.
    const is = here(), waits = []
    for (const [e, q] of all) {
      const a = was.get(e), b = is.get(e); if (!b) continue
      if (!a) { waits.push(on(e, [{ opacity: 0, transform: q.endsWith('near') ? 'translateX(46px)' : 'translateY(-26px)' }, { opacity: 1, transform: 'none' }], 380, 'cubic-bezier(.2,.7,.2,1)', 90)); continue }
      // Only pictures are scaled: letters that are squeezed look broken.
      const k = /far|near/.test(q) ? a.width / b.width : 1, dx = a.left - b.left, dy = a.top - b.top
      if (Math.abs(dx) > .5 || Math.abs(dy) > .5 || Math.abs(k - 1) > .002) waits.push(on(e, [{ transformOrigin: '0 0', transform: `translate(${px(dx)},${px(dy)}) scale(${k.toFixed(4)})` }, none], 460, 'cubic-bezier(.3,.7,.1,1)'))
    }
    await Promise.all(waits); end()
  })().catch(end)
  return me
}
