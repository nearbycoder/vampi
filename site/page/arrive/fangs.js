// Back to the start: the two halves of the mark close over the page, and open on the first design.
const MARK = 'M3 7L35 17.4A190 190 0 0 0 46.3 90A165 165 0 0 1 3 7ZM93 7L61 17.4A190 190 0 0 1 49.7 90A165 165 0 0 0 93 7Z'
export default { in: 290, out: 430, go({ w, h, piece }) {
  // Two panels with the slanted inner edge of the mark meet in the middle.
  const lean = h * .16, mid = w / 2, wide = mid + lean, H = h + 4, size = Math.max(w * .92, h), k = size / 96
  for (const left of [true, false]) {
    const away = `translateX(${left ? -wide - 4 : wide + 4}px)`, shape = left ? `M0 0H${mid + 1}L${wide} ${H}H0Z` : `M${lean - 1} 0H${wide}V${H}H0Z`
    piece({ at: [left ? 0 : mid - lean, -2, wide, H], html: `<svg width="${wide}" height="${H}" style="display:block"><clipPath id="v${+left}"><path d="${shape}"/></clipPath><g clip-path="url(#v${+left})"><path d="${shape}" fill="var(--ground)"/><path d="${MARK}" fill="#a9142c" transform="translate(${(left ? mid : lean) - size / 2} ${(h - size) / 2}) scale(${k})"/></g></svg>`,
      from: away, to: away, by: 'cubic-bezier(.3,.75,.25,1)', off: 'cubic-bezier(.5,0,.2,1)' })
  }
} }
