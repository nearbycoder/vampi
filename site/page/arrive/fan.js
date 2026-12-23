// A fan: its blades open from the foot of the page, a line of brass on each, and close to the other side.
export default { in: 400, out: 420, go({ w, h, small, piece }) {
  const n = small ? 7 : 9, r = Math.hypot(w / 2, h) * 1.04, ox = w / 2, oy = h * 1.03, half = 92, step = half * 2 / n, wide = r * 2 * Math.tan(step * .5 * Math.PI / 180) + 8
  for (let i = 0; i < n; i++) { const to = -half + (i + .5) * step, k = i / n * .3
    piece({ at: [ox - wide / 2, oy - r, wide, r], origin: '50% 100%', soft: 3, html: `<svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" style="display:block"><path d="M0 0H100L50 100Z" fill="var(--${i % 2 ? 'raised' : 'ground'})"/><path d="M0 0L50 100L51.2 97L1.4 0ZM22 0L50 100L22.8 0Z" fill="var(--accent)"/></svg>`,
      from: [{ transform: `rotate(${-half - step}deg)` }, { transform: `rotate(${to}deg)` }], to: [{ transform: `rotate(${to}deg)` }, { transform: `rotate(${half + step}deg)` }], a: .3 - k, b: 1 - k, c: .3 - k, d: 1 - k, by: 'cubic-bezier(.35,.3,.2,1)', off: 'cubic-bezier(.6,0,.5,1)' }) }
} }
