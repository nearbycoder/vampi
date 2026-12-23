// Paints what the host of `ui.web` 0.0.19 does not: texts of several lines, and lines and triangles.
import { STRIDE, NO_CLIP } from './abi.js'
import { decodeHalf, linToSrgbByte, readClipSlot } from './render.js'

const OVERLAY = 4, ROUND = 1, BEZIER = 1, ARC = 2

// `drawLines.of` breaks a text into lines, and this draws them where the core left room for them.
export function drawLines(ink, r, scale) {
  const lines = drawLines.of?.(r.text, r.face, r.size, r.w) ?? [r.text]
  const high = r.size * (r.size >= 20 ? 1.25 : 1.5), top = r.y + (r.h - high * lines.length) / 2
  // Where the page puts the text of a field too, so that a field and a button beside it agree.
  ink.textBaseline = 'alphabetic'
  const { fontBoundingBoxAscent: up, fontBoundingBoxDescent: down } = ink.measureText('x')
  lines.forEach((l, i) => ink.fillText(l, r.x + (r.align & 3) * r.w / 2, Math.round((top + high * (i + 0.5) + (up - down) / 2) * scale) / scale))
}

// Icons, the logo and charts, as runs that go through the host's layers and clips beside its texts.
// Dashes and partly drawn curves are not handled, because the client draws none.
export function readMarks(tris, triCount, strokes, strokeCount, clips, clipCount) {
  const marks = []
  let open = null // neighbours that look the same become one path, so overlaps and joints do not show
  const take = (data, p, ink, slot, flags, more, look) => {
    const half = i => decodeHalf(data.getUint16(p + ink + i * 2, true)), a = Math.min(1, half(3))
    if (!(a > 0)) return
    const paint = `rgba(${[0, 1, 2].map(i => linToSrgbByte(half(i) / a)).join()},${a})`
    const key = `${paint} ${slot} ${flags} ${more}`
    if (open?.key !== key) {
      const at = slot === NO_CLIP ? { rect: [0, 0, 0, 0], radii: null } : readClipSlot(clips, clipCount, slot)
      const path = new Path2D()
      // The host tells frames apart by these fields, so `text` stands for the look.
      open = { key, path, end: null, x: 0, y: 0, w: 1, h: 1, bounds: at.rect, radii: at.radii, band: (flags >>> 8) & 255, overlay: (flags & OVERLAY) !== 0, size: 0, face: 0, align: 0, ink: paint, text: key }
      open.mark = look(paint, path)
      marks.push(open)
    }
    return open
  }
  let data = new DataView(tris.buffer, tris.byteOffset, tris.byteLength)
  for (let i = 0, p = 0; i < triCount; i++, p += STRIDE.tri) {
    const f = n => data.getFloat32(p + n * 4, true)
    const m = take(data, p, 24, data.getUint32(p + 48, true), data.getUint32(p + 52, true) & 0xff04, 't', (paint, path) => ink => { ink.fillStyle = paint; ink.fill(path) })
    if (!m) continue
    const pts = [[f(0), f(1)], [f(2), f(3)], [f(4), f(5)]]
    // Turning all of them the same way keeps an overlap filled.
    if ((pts[1][0] - pts[0][0]) * (pts[2][1] - pts[0][1]) < (pts[2][0] - pts[0][0]) * (pts[1][1] - pts[0][1])) pts.reverse()
    m.path.moveTo(...pts[0]); m.path.lineTo(...pts[1]); m.path.lineTo(...pts[2]); m.path.closePath()
  }
  open = null
  data = new DataView(strokes.buffer, strokes.byteOffset, strokes.byteLength)
  for (let i = 0, p = 0; i < strokeCount; i++, p += STRIDE.stroke) {
    const f = n => data.getFloat32(p + n * 4, true), flags = data.getUint32(p + 56, true), kind = data.getUint32(p + 60, true)
    const wide = f(6) * 2
    const m = take(data, p, 40, data.getUint32(p + 48, true), flags, wide, (paint, path) => ink => {
      ink.strokeStyle = paint; ink.lineWidth = wide; ink.lineJoin = 'round'; ink.lineCap = flags & ROUND ? 'round' : 'butt'
      ink.stroke(path)
    })
    if (!m) continue
    if (kind === ARC) {
      const [x, y, from, to, r] = [f(0), f(1), f(2), f(3), f(4)]
      m.path.moveTo(x + r * Math.cos(from), y + r * Math.sin(from))
      m.path.arc(x, y, r, from, to, to < from)
      m.end = null
      continue
    }
    if (m.end?.[0] !== f(0) || m.end?.[1] !== f(1)) m.path.moveTo(f(0), f(1))
    if (kind === BEZIER) m.path.quadraticCurveTo(f(2), f(3), f(4), f(5)); else m.path.lineTo(f(4), f(5))
    m.end = [f(4), f(5)]
  }
  return marks
}
