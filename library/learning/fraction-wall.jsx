export const page = { title: 'Fraction wall', icon: 'layers', about: 'Drag pieces until they make exactly one', style: {
  dark: false, colors: { bg: '#ffffff', surface: '#f2f2ef', raised: '#e8e8e3', line: '#d5d5ce', text: '#141414', muted: '#6b6b66', accent: '#1446d2', onAccent: '#ffffff', good: '#0b7a4b' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 0, card: 0 } } }

const ROWS = [1, 2, 3, 4, 5, 6, 8, 10, 12]
const INK = { 1: '#141414', 2: '#e2231a', 3: '#f26b1d', 4: '#f7b500', 5: '#0b7a4b', 6: '#14a3a8', 8: '#1446d2', 10: '#5a2ca0', 12: '#c2378b' }
const gcd = (a, b) => b ? gcd(b, a % b) : a
const sum = l => { let n = l.reduce((s, d) => s + 120 / d, 0), g = gcd(n, 120) || 1; return [n / g, 120 / g] }
const words = ([n, d]) => d === 1 ? String(n) : n > d ? `${Math.floor(n / d)} ${n % d}/${d}` : `${n}/${d}`

export default function FractionWall() {
  const [tray, setTray] = useSaved('tray', [2, 4])
  const [held, setHeld] = useState(null)
  const [ways, setWays] = useSaved('ways', ['2+2', '2+4+4'])
  const total = sum(tray), one = total[0] === 1 && total[1] === 1
  const trayH = screen.narrow ? 74 : 96, rowH = screen.narrow ? 38 : 42, top = trayH + 56, high = top + ROWS.length * (rowH + 4)
  const put = d => {
    const next = [...tray, d]
    if (next.reduce((s, x) => s + 1 / x, 0) > 1.34) return
    setTray(next)
    const t = sum(next), key = [...next].sort((a, b) => a - b).join('+')
    if (t[0] === 1 && t[1] === 1 && !ways.includes(key)) setWays([...ways, key])
  }
  const whole = w => w * 0.75
  const at = (e, w) => {
    if (e.y < trayH) { let x = 0; for (let i = 0; i < tray.length; i++) { x += whole(w) / tray[i]; if (e.x < x) return { d: tray[i], from: i } } return null }
    const r = Math.floor((e.y - top) / (rowH + 4)); return ROWS[r] && e.y >= top ? { d: ROWS[r] } : null
  }
  const drag = e => {
    if (e.phase === 'start') { const h = at(e, e.w); if (h) { setHeld({ ...h, x: e.x, y: e.y }); if (h.from !== undefined) setTray(tray.filter((_, i) => i !== h.from)) } return }
    if (!held) return
    if (e.phase === 'move') { setHeld({ ...held, x: e.x, y: e.y }); return }
    if (e.y < trayH + 30) put(held.d)
    setHeld(null)
  }
  const press = e => { const h = at(e, e.w); if (!h) return; if (h.from !== undefined) setTray(tray.filter((_, i) => i !== h.from)); else put(h.d) }
  return (
    <Col w="fill" minH={screen.height} pad={screen.narrow ? [16, 20] : [56, 34]} gap={18}>
      <Row w="fill" align="end" gap={20} wrap={screen.narrow}>
        <Text size={screen.narrow ? 72 : 108} weight={700} leading={0.9} color={one ? 'good' : 'text'} track={-3}>{tray.length ? words(total) : '0'}</Text>
        <Col grow minW={180} gap={2} pad={[0, 0, 8, 0]}>
          <Text size="lg" weight={600}>{one ? 'Exactly one whole' : total[0] > total[1] ? 'Too much. Take something out.' : tray.length ? `Still ${words(sum([...Array.from({ length: Math.round(120 - total[0] * 120 / total[1]) }, () => 120)]))} missing` : 'Drag a piece up here'}</Text>
          <Text color="muted">{tray.map(d => d === 1 ? '1' : '1/' + d).join(' + ') || 'The bar is empty'}</Text>
        </Col>
        <Button kind="outline" off={!tray.length} onPress={() => setTray([])}>Empty the bar</Button>
      </Row>
      <Draw w="fill" h={high} onDrag={drag} onPress={press} label="Fraction wall" cursor="grab">
        {({ w }) => {
          let x = 0
          const W = whole(w)
          return (
            <>
              <Rect x={0} y={0} w={w} h={trayH} fill="surface" />
              {tray.map((d, i) => { const from = x, wide = W / d; x += wide; return <Fragment key={i}><Rect x={from} y={0} w={wide - 2} h={trayH} fill={INK[d]} />{wide > 26 && <Label x={from + wide / 2 - 1} y={trayH / 2} anchor="center" base="middle" size={wide > 60 ? 20 : 12} weight={600} color={d === 4 ? '#141414' : '#ffffff'}>{d === 1 ? '1' : '1/' + d}</Label>}</Fragment> })}
              <Line x1={W} x2={W} y1={-4} y2={high} stroke="text" strokeW={2} dash={[2, 6]} />
              <Label x={W + 10} y={trayH + 22} size={13} weight={600}>one whole</Label>
              {ROWS.map((d, r) => Array.from({ length: d }, (_, i) => {
                const wide = W / d, y = top + r * (rowH + 4)
                return <Fragment key={d + ':' + i}><Rect x={i * wide} y={y} w={wide - 2} h={rowH} fill={INK[d]} />{(wide > 27 || i === 0) && <Label x={(i + 0.5) * wide - 1} y={y + rowH / 2} anchor="center" base="middle" size={wide > 60 ? 16 : wide > 30 ? 12 : 11} weight={600} color={d === 4 ? '#141414' : '#ffffff'}>{d === 1 ? '1' : wide > 27 ? '1/' + d : String(d)}</Label>}</Fragment>
              }))}
              {ROWS.map((d, r) => w > 700 && <Label key={'n' + d} x={W + 14} y={top + r * (rowH + 4) + rowH / 2} base="middle" size={15} color="muted">{['', 'whole', 'halves', 'thirds', 'quarters', 'fifths', 'sixths', '', 'eighths', '', 'tenths', '', 'twelfths'][d]}</Label>)}
              {held && <><Rect x={held.x - W / held.d / 2} y={held.y - rowH / 2} w={W / held.d - 2} h={rowH} fill={INK[held.d]} opacity={0.85} /></>}
            </>
          )
        }}
      </Draw>
      <Row w="fill" gap={10} wrap>
        <Text weight={600}>{ways.length} ways to make one found</Text>
        {ways.map(k => <Row key={k} w="hug" h={28} pad={[10, 0]} bg="surface" onPress={() => setTray(k.split('+').map(Number))} label={`Show ${k}`}><Text size="sm">{k.split('+').map(d => '1/' + d).join(' + ')}</Text></Row>)}
      </Row>
    </Col>
  )
}
