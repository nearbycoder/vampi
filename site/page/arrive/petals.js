// A flower opens from the hand, ring after ring of petals, until it lies over the page; then it opens from its middle on the new one.
export default { in: 400, out: 440, go({ w, h, x, y, piece }) {
  const far = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) * 1.3, C = [['#7a2f2c', '#5a1f1d'], ['#c25d52', '#8e3a34'], ['#f0a690', '#c46a59']]
  C.forEach(([light, dark], k) => { const n = 11 - k * 2, r = far * [1, .68, .4][k]
    const petal = `<path d="M0 0C-34-22-40-78-15-97C-8-101 8-101 15-97C40-78 34-22 0 0Z" fill="url(#p${k})" stroke="${dark}" stroke-width=".7"/><path d="M0-20V-82" stroke="${dark}" stroke-width=".6" opacity=".6"/>`
    piece({ at: [x - r, y - r, r * 2, r * 2], soft: 2.5, html: `<svg viewBox="-100 -100 200 200" width="100%" height="100%" style="display:block"><radialGradient id="p${k}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="100"><stop offset=".15" stop-color="${dark}"/><stop offset=".85" stop-color="${light}"/></radialGradient><circle r="${k ? 40 : 88}" fill="${dark}"/>${Array.from({ length: n }, (_, i) => `<g transform="rotate(${(i / n * 360 + k * 17).toFixed(1)})">${petal}</g>`).join('')}</svg>`,
      from: 'scale(0)', to: [{ transform: 'none', opacity: 1 }, { opacity: 1, offset: .35 }, { transform: `scale(${1.25 + (2 - k) * .1})`, opacity: 0 }], a: k * .16, b: .68 + k * .16, c: (2 - k) * .16, d: .68 + (2 - k) * .16, by: 'cubic-bezier(.25,.6,.3,1)', off: 'cubic-bezier(.4,0,.5,1)' })
  })
} }
