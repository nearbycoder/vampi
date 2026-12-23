// Out of light: a glow spreads from the hand until there is nothing else, and when it goes down the new page stands in it.
export default { in: 320, out: 440, go({ w, h, x, y, piece }) {
  const lit = 'color-mix(in srgb,var(--accent) 16%,#fff)', far = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) * 1.5
  piece({ at: [x - far, y - far, far * 2, far * 2], css: `background:radial-gradient(closest-side,var(--ground) 30%,color-mix(in srgb,${lit} 40%,var(--ground)) 58%,${lit} 70%,color-mix(in srgb,${lit} 40%,transparent) 84%,transparent)`, soft: 8, from: [{ transform: 'scale(.02)', opacity: .4 }, { opacity: 1, offset: .3 }, { transform: 'none', opacity: 1 }], to: [{ transform: 'none', opacity: 1 }, { transform: 'scale(1.5)', opacity: 0 }], by: 'cubic-bezier(.4,.1,.3,1)', off: 'cubic-bezier(.3,.3,.4,1)' })
  piece({ at: [x - 160, y - 160, 320, 320], css: `background:radial-gradient(closest-side,${lit},transparent)`, soft: 3, from: [{ transform: 'scale(0)', opacity: 1 }, { transform: 'scale(3)', opacity: 0 }], to: [{ opacity: 0 }, { opacity: 0 }], b: .8, d: .1 })
} }
