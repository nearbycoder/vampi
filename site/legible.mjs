// Can the words of a page be read? Runs in the page, with a picture of all of it (base64). Gives a line for each that cannot: fainter than
// 4.5 to 1 on what it stands on, or 3 to 1 when it is large. What it stands on is the colour there is most of around it. `within` is a
// selector: only words in there are looked at.
export const legible = async ([width, picture, within]) => {
  const map = await createImageBitmap(await (await fetch(`data:image/png;base64,${picture}`)).blob()), g = new OffscreenCanvas(map.width, map.height).getContext('2d', { willReadFrequently: true }); g.drawImage(map, 0, 0)
  const probe = new OffscreenCanvas(1, 1).getContext('2d', { willReadFrequently: true }), read = (color, under) => { probe.fillStyle = `rgb(${under})`; probe.fillRect(0, 0, 1, 1); probe.fillStyle = color; probe.fillRect(0, 0, 1, 1); return [...probe.getImageData(0, 0, 1, 1).data].slice(0, 3) }
  const bright = c => { const [r, g, b] = c.map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b }, ratio = (a, b) => { const [x, y] = [bright(a), bright(b)].sort((p, q) => q - p); return (x + .05) / (y + .05) }
  const bad = [], walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, within ? t => t.parentElement.closest(within) ? 1 : 2 : null), range = document.createRange(); let t
  while ((t = walk.nextNode())) {
    const e = t.parentElement; if (!t.textContent.trim() || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || e.closest('.unseen, .skip, .dock, :disabled, .open .strip, script, style')) continue
    range.selectNodeContents(t); const r = [...range.getClientRects()].find(r => r.width > 3 && r.height > 3); if (!r) continue
    const x = Math.max(0, r.left + scrollX - 4), y = Math.max(0, r.top + scrollY - 1), w = Math.min(r.width + 8, map.width - x), h = r.height + 2; if (w < 4 || y + h > map.height) continue
    // Cut off by something it can be scrolled in.
    let cut = false; for (let q = e; q && q !== document.body; q = q.parentElement) if (getComputedStyle(q).overflowX !== 'visible') { const o = q.getBoundingClientRect(); if (r.right > o.right + 2 || r.left < o.left - 2 || r.bottom > o.bottom + 2) cut = true } if (cut) continue
    const d = g.getImageData(x, y, w, h).data, many = new Map(); for (let i = 0; i < d.length; i += 4) { const k = (d[i] >> 3) << 10 | (d[i + 1] >> 3) << 5 | d[i + 2] >> 3, m = many.get(k); if (m) m[0]++; else many.set(k, [1, d[i], d[i + 1], d[i + 2]]) }
    const s = getComputedStyle(e), size = parseFloat(s.fontSize), large = size >= 24 || size >= 18.6 && +s.fontWeight >= 700, own = read(s.color, [128, 128, 128]), all = [...many.values()].sort((a, b) => b[0] - a[0]), alike = m => Math.hypot(m[1] - own[0], m[2] - own[1], m[3] - own[2]) < 14, ground = (alike(all[0]) && all[0][0] < d.length / 4 * .6 && all.find(m => !alike(m)) || all[0]).slice(1), is = ratio(read(s.color, ground), ground)
    if (is < (large ? 3 : 4.5) - .06) bad.push(`${is.toFixed(1)}:1 for "${t.textContent.trim().slice(0, 24)}" (${(e.className || e.tagName)}, ${ground})`)
  }
  if (document.documentElement.scrollWidth > width) bad.push(`is ${document.documentElement.scrollWidth} wide`)
  return [...new Set(bad)]
}
