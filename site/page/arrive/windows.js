// Windows open over one another until nothing is left of the desk, and are put away one by one.
export default { letters: true, in: 380, out: 380, go({ w, h, small, piece, name }) {
  const all = small ? [[-.02, -.02, 1.04, .38], [-.02, .3, .8, .4], [.3, .34, .72, .38], [-.02, .64, 1.04, .4]] : [[-.01, -.02, .56, .6], [.48, -.02, .54, .5], [-.01, .5, .42, .54], [.34, .42, .4, .62], [.66, .4, .36, .64]], bar = 30
  all.forEach(([l, t, W, H], i) => { const k = i / all.length * .5
    piece({ at: [l * w, t * h, W * w, H * h], css: `background:linear-gradient(var(--accent) ${bar}px,transparent ${bar}px),var(--ground);box-shadow:inset 0 0 0 1.5px var(--text);border-radius:6px;transform-origin:50% 100%;color:var(--on);font:600 14px/${bar}px var(--body);padding-left:14px;white-space:nowrap;overflow:hidden`, html: i % 2 ? '' : name,
      from: [{ transform: 'translateY(40px) scale(.7)', opacity: 0 }, { opacity: 1, offset: .35 }, { transform: 'none', opacity: 1 }], to: [{ transform: 'none', opacity: 1 }, { opacity: 1, offset: .6 }, { transform: `translateY(${h * .3}px) scale(.1)`, opacity: 0 }], a: k, b: k + .5, c: .5 - k, d: 1 - k, off: 'cubic-bezier(.6,0,.8,.5)' }) })
} }
