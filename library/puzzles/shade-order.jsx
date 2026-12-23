export const page = { title: 'Shade order', icon: 'palette', about: 'Swap swatches until the colours run smoothly', style: {
  dark: false, colors: { bg: '#fbfaf8', surface: '#ffffff', raised: '#efedea', line: '#d9d6d1', text: '#1c1b1a', muted: '#6c6965', accent: '#1c1b1a', onAccent: '#ffffff' },
  fonts: { body: 'sans', title: 'sans' }, radius: { control: 0, card: 0 } } }
export const samples = { './hung': [{ sheet: 0, swaps: 21 }] }

// Four corner colours each; everything between is mixed from them.
const SHEETS = [
  { name: 'Low tide', side: [5, 6], corners: ['#f3d9b1', '#e58e73', '#3f8f9b', '#1d3557'] },
  { name: 'Orchard', side: [5, 7], corners: ['#f7e08a', '#7db46c', '#d9573f', '#5a2a45'] },
  { name: 'First frost', side: [6, 7], corners: ['#f1f4f4', '#a9c7dd', '#c9a7c7', '#3b4a86'] },
  { name: 'Brickworks', side: [6, 8], corners: ['#f2c9a0', '#c0452c', '#8a8f7a', '#3a1f28'] },
  { name: 'Deep moss', side: [6, 9], corners: ['#e9e5a5', '#4fa38a', '#76803a', '#12303a'] },
  { name: 'Late train', side: [7, 9], corners: ['#ffb36b', '#d64c7f', '#3c3f8f', '#101a3a'] },
  { name: 'Sea glass', side: [7, 10], corners: ['#fdf3d8', '#63c1a8', '#5fa3d9', '#274a78'] },
  { name: 'Clay pit', side: [8, 10], corners: ['#f6e6d0', '#c98a5b', '#b4605c', '#4c3b4d'] },
]
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))
const hex = c => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('')
const shadesOf = ({ side: [w, h], corners }) => {
  const [a, b, c, d] = corners.map(rgb)
  return Array.from({ length: w * h }, (_, i) => { const u = i % w / (w - 1), v = Math.floor(i / w) / (h - 1); return hex(a.map((_, k) => (a[k] * (1 - u) + b[k] * u) * (1 - v) + (c[k] * (1 - u) + d[k] * u) * v)) })
}
// Corners stay, and so do the middles of the edges on the first sheets.
const pinned = (i, [w, h]) => (i % w === 0 || i % w === w - 1) && (i < w || i >= w * (h - 1))
function mixUp(sheet, seed) {
  const { side } = SHEETS[sheet], list = Array.from({ length: side[0] * side[1] }, (_, i) => i), free = list.filter(i => !pinned(i, side))
  let s = seed % 2147483646 + 1
  const r = k => { s = s * 16807 % 2147483647; return s % k }
  for (let i = free.length - 1; i > 0; i--) { const j = r(i + 1), a = free[i], b = free[j]; [list[a], list[b]] = [list[b], list[a]] }
  return { sheet, list, swaps: 0 }
}
// Fewest swaps from here: every closed ring of misplaced swatches takes one less than its length.
const needs = list => { const seen = new Set(); let n = 0; list.forEach((_, i) => { let j = i, k = 0; while (!seen.has(j)) { seen.add(j); j = list[j]; k++ } if (k) n += k - 1 }); return n }
const FIRST = mixUp(1, 9)

export default function ShadeOrder() {
  const [at, setAt] = useSaved('sheet', FIRST)
  const [held, setHeld] = useState(-1)
  const hung = useRecords('./hung')
  const { side, name } = SHEETS[at.sheet], shades = useMemo(() => shadesOf(SHEETS[at.sheet]), [at.sheet]), done = at.list.every((v, i) => v === i), left = needs(at.list)
  const start = n => { setAt(mixUp(n, Math.floor(Math.random() * 2e9))); setHeld(-1) }
  const press = i => {
    if (done || pinned(i, side)) return
    if (held < 0 || held === i) { setHeld(held === i ? -1 : i); return }
    const list = at.list.with(i, at.list[held]).with(held, at.list[i]), swaps = at.swaps + 1
    setAt({ ...at, list, swaps }); setHeld(-1)
    if (list.every((v, k) => v === k)) { const had = hung.find(h => h.sheet === at.sheet); if (!had) hung.add({ sheet: at.sheet, swaps }); else if (swaps < had.swaps) hung.put(had.id, { swaps }) }
  }
  // Lies on its side on a wide screen: the same sheet, turned.
  const small = screen.narrow, strip = small ? 176 : 118, W = screen.width, H = screen.height - strip, wide = !small, cols = wide ? side[1] : side[0], rows = wide ? side[0] : side[1]
  const place = i => wide ? [Math.floor(i / side[0]), i % side[0]] : [i % side[0], Math.floor(i / side[0])], cw = W / cols, ch = H / rows, gap = done ? 0 : 2
  return (
    <Col w="fill" h={screen.height}>
      <Stack w={W} h={H} bg="#fbfaf8" clip>
        {at.list.map((v, i) => {
          const [x, y] = place(i), lift = i === held
          return (
            <Stack key={'c' + v} x={x * cw + gap / 2 - (lift ? 6 : 0)} y={y * ch + gap / 2 - (lift ? 6 : 0)} w={cw - gap + (done ? 0.6 : 0) + (lift ? 12 : 0)} h={ch - gap + (done ? 0.6 : 0) + (lift ? 12 : 0)} bg={shades[v]} align="center" justify="center" motion="smooth"
              shadow={lift ? { y: 6, blur: 22, color: '#00000088' } : undefined} border={lift ? '#ffffff' : undefined} borderW={lift ? 3 : undefined} onPress={() => press(i)} label={pinned(i, side) ? 'Fixed corner' : `Swatch ${i + 1}`}>
              {!done && pinned(i, side) && <Col w={9} h={9} radius={5} bg="#ffffff" border="#1c1b1a" borderW={1.5} />}
            </Stack>
          )
        })}
      </Stack>
      <Row w="fill" h={strip} pad={small ? [20, 14] : [36, 0]} gap={small ? 10 : 40} wrap={small} bg="bg">
        <Col w={small ? W - 180 : 250} gap={2}><Text size={small ? 24 : 32} weight={600} track={-1} leading={1.1}>{name}</Text><Text size={14} color="muted">{done ? `Hung in ${at.swaps} swaps` : at.swaps ? `${at.swaps} swaps, ${left} to go at best` : `${left} swaps would do it`}</Text></Col>
        {small && <Button kind={done ? 'primary' : 'outline'} w={130} onPress={() => start(done ? (at.sheet + 1) % SHEETS.length : at.sheet)}>{done ? 'Next sheet' : 'Mix again'}</Button>}
        <Row grow={!small} w={small ? 'fill' : undefined} gap={small ? 6 : 12}>
          {SHEETS.map((s, i) => {
            const rec = hung.find(h => h.sheet === i)
            return (
              <Col key={s.name} grow={small} gap={5} onPress={() => start(i)} label={s.name} align="center">
                <Grid cols={2} gap={0} w={small ? 'fill' : 54} h={small ? 36 : 40} border={i === at.sheet ? 'text' : 'bg'} borderW={2}>{s.corners.map(c => <Col key={c} h={small ? 16 : 18} bg={c} />)}</Grid>
                <Text size={12} color={i === at.sheet ? 'text' : 'muted'}>{rec ? rec.swaps : 'new'}</Text>
              </Col>
            )
          })}
        </Row>
        {!small && <Button size="lg" kind={done ? 'primary' : 'outline'} onPress={() => start(done ? (at.sheet + 1) % SHEETS.length : at.sheet)}>{done ? 'Next sheet' : 'Mix again'}</Button>}
      </Row>
    </Col>
  )
}
