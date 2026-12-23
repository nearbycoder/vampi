// Printed from the fold: columns of type come down one by one behind the edge of the plate, and run off at the foot.
export default { in: 340, out: 400, go({ w, h, small, piece }) {
  const n = small ? 3 : 6, d = w / n, line = 'color-mix(in srgb,var(--text) 13%,transparent)'
  for (let i = 0; i < n; i++) piece({ at: [i * d - .5, 0, d + 1, h], css: `background:linear-gradient(var(--text),var(--text)) 0 100%/100% 4px no-repeat,linear-gradient(90deg,var(--ground) 18px,transparent 18px calc(100% - 18px),var(--ground) calc(100% - 18px)),repeating-linear-gradient(transparent 0 11px,${line} 11px 15px),var(--ground)`,
    from: 'translateY(-101%)', to: 'translateY(101%)', a: i / n * .45, b: i / n * .45 + .55, c: i / n * .45, d: i / n * .45 + .55, by: 'cubic-bezier(.4,0,.3,1)', off: 'cubic-bezier(.6,0,.3,1)' })
} }
