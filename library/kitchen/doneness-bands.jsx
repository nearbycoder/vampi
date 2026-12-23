export const page = { title: 'Doneness', icon: 'thermometer', about: 'The page is the cut. Drag it to the colour you want', style: {
  dark: false, colors: { bg: '#d4566a', surface: '#ffffff', raised: '#ffffff', line: '#2a0d10', text: '#2a0d10', muted: '#4a2226', accent: '#2a0d10', onAccent: '#ffffff' },
  fonts: { body: 'grotesk', title: 'black' }, radius: { control: 999, card: 0 } } }

const CUTS = {
  Beef: { rise: 4, ink: [[40, '#74102a'], [47, '#9f1a36'], [52, '#c5334c'], [56, '#d9606f'], [60, '#dd8a88'], [66, '#c39c88'], [74, '#9b7c62']], names: [[0, 'Blue'], [48, 'Rare'], [53, 'Medium rare'], [57, 'Medium'], [62, 'Medium well'], [68, 'Well done']], best: 54, tell: 'Rest it for half as long as it cooked. For mince, go to 71 °C.' },
  Lamb: { rise: 4, ink: [[40, '#7d1734'], [50, '#ad2c48'], [56, '#d16372'], [62, '#d99a90'], [68, '#bf9a84'], [76, '#93745a']], names: [[0, 'Raw at heart'], [50, 'Rare'], [55, 'Pink'], [61, 'Medium'], [67, 'Well done']], best: 57, tell: 'Shoulder and shank want 90 °C and patience instead.' },
  Pork: { rise: 3, ink: [[40, '#d85f73'], [55, '#e58d93'], [62, '#efb8ad'], [68, '#ecd0bd'], [76, '#dcc0a2']], names: [[0, 'Not yet'], [60, 'Just pink'], [66, 'Set'], [71, 'Firm']], best: 63, tell: 'Safe at 63 °C once it has rested three minutes.' },
  Chicken: { rise: 3, ink: [[40, '#f29c92'], [60, '#f4bfae'], [70, '#f6dcc6'], [74, '#f8ead6'], [82, '#ecd5b3']], names: [[0, 'Not yet'], [68, 'Nearly'], [74, 'Done'], [80, 'Thighs']], best: 74, tell: 'Measure the breast at its thickest. Thighs are better at 80 °C.' },
  Salmon: { rise: 2, ink: [[40, '#ef5f35'], [46, '#f27a50'], [52, '#f59a78'], [58, '#f5b79c'], [66, '#eec5ae']], names: [[0, 'Silky'], [47, 'Tender'], [52, 'Flaking'], [58, 'Firm'], [63, 'Cooked through']], best: 50, tell: 'White beads on top mean it is just past tender. 63 °C is the cautious line.' },
  Duck: { rise: 4, ink: [[40, '#7f1430'], [52, '#b5304a'], [57, '#d4606d'], [63, '#d79488'], [72, '#a98068']], names: [[0, 'Raw at heart'], [52, 'Rare'], [56, 'Rosy'], [61, 'Medium'], [68, 'Well done']], best: 57, tell: 'Start the breast skin down in a cold pan. Legs want 85 °C.' },
}
const LO = 40, HI = 80
const hex = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('')
const inkAt = (stops, t) => { const i = stops.findIndex(s => s[0] > t); if (i === 0) return stops[0][1]; if (i < 0) return stops.at(-1)[1]; const [a, x] = stops[i - 1], [b, y] = stops[i]; return hex(x, y, (t - a) / (b - a)) }
const light = c => (parseInt(c.slice(1, 3), 16) * 0.299 + parseInt(c.slice(3, 5), 16) * 0.587 + parseInt(c.slice(5, 7), 16) * 0.114) > 138

export default function Doneness() {
  const [cut, setCut] = useSaved('cut', 'Beef')
  const [wants, setWants] = useSaved('wants', {})
  const [far, setFar] = useSaved('far', false)
  const c = CUTS[cut], t = wants[cut] ?? c.best, small = screen.narrow, h = Math.max(screen.height, 700), W = screen.width
  const set = v => setWants({ ...wants, [cut]: Math.max(LO, Math.min(HI, Math.round(v))) })
  const core = inkAt(c.ink, t), ink = light(core) ? '#2a0d10' : '#ffffff', deg = v => far ? `${Math.round(v * 1.8 + 32)} °F` : `${v} °C`
  const name = c.names.findLast(n => t >= n[0])[1], edge = small ? 88 : 104, mid = inkAt(c.ink, Math.min(82, t + 9)), out = inkAt(c.ink, 84), pad = small ? 20 : 56
  useKey('left', () => set(t - 1)); useKey('right', () => set(t + 1))
  const x = v => pad + (v - LO) / (HI - LO) * (W - pad * 2)
  return (
    <Stack w="fill" h={h} clip>
      <Draw x={0} y={0} w={W} h={h} label={`Core at ${deg(t)}`} cursor="ew-resize" onPress={e => set(LO + (e.x - pad) / (W - pad * 2) * (HI - LO))} onDrag={e => set(LO + (e.x - pad) / (W - pad * 2) * (HI - LO))}>
        <Rect x={0} y={0} w={W} h={h} fill={core} />
        {[[0, h * 0.4, 180], [h * 0.6, h * 0.4, 0]].map(([y, high, angle]) => <Rect key={y} x={0} y={y} w={W} h={high} fill={{ from: out, via: mid, to: core, angle }} />)}
        {[0, h].map(y => Array.from({ length: 3 }, (_, k) => <Path key={y + ':' + k} fill={['#54301c', '#3c2014', '#25130c'][k]} opacity={k ? 1 : 0.7}
          d={`M0 ${y}` + Array.from({ length: 31 }, (_, i) => `L${(i * W / 30).toFixed(1)} ${Math.abs(y - (edge - k * 11 + Math.sin(i * 1.7 + k * 2) * 4 + Math.sin(i * 0.6 + y) * 4)).toFixed(1)}`).join('') + `L${W} ${y}Z`} />))}
        {c.names.slice(1).map(([v, n]) => <Fragment key={n}><Line x1={x(v)} x2={x(v)} y1={h - edge - 66} y2={h - edge - 48} stroke={ink} strokeW={1.5} />{!small && <Label x={x(v) + 7} y={h - edge - 52} size={13} color={ink}>{n}</Label>}</Fragment>)}
        <Line x1={pad} x2={W - pad} y1={h - edge - 40} y2={h - edge - 40} stroke={ink} strokeW={2} opacity={0.5} />
        <Circle cx={x(t)} cy={h - edge - 40} r={13} fill={ink} />
      </Draw>
      <Row x={pad} y={small ? 18 : 28} w={W - pad * 2} gap={small ? 11 : 28} h={44}>
        {Object.keys(CUTS).map(k => <Row key={k} minH={small ? 26 : 40} onPress={() => setCut(k)}><Text size={small ? 14 : 17} weight={k === cut ? 700 : 400} underline={k === cut} color="#ffffff">{k}</Text></Row>)}
        <Space /><Row onPress={() => setFar(!far)} label="Change degrees" minH={small ? 26 : 40}><Text color="#ffffff" weight={600}>{far ? '°F' : '°C'}</Text></Row>
      </Row>
      <Col x={pad} y={small ? h * 0.27 : h * 0.27} w={W - pad * 2} gap={small ? 14 : 18}>
        <Text size={small ? 58 : name.length > 10 ? 124 : 158} font="title" leading={0.92} track={small ? -2 : -5} color={ink}>{name}</Text>
        <Row w="fill" gap={small ? 24 : 56} align="start">
          <Col w="hug" gap={0}><Text color={ink} size={14}>At the core</Text><Text color={ink} size={small ? 32 : 46} weight={600} leading={1.1}>{deg(t)}</Text></Col>
          <Col w="hug" gap={0}><Text color={ink} size={14}>Take it off at</Text><Text color={ink} size={small ? 32 : 46} weight={600} leading={1.1}>{deg(t - c.rise)}</Text></Col>
          {!small && <Col grow gap={0} pad={[4, 0, 0, 0]}><Text color={ink} size={17} leading={1.5} maxW={360}>{far ? c.tell.replace(/(\d+) °C/g, (_, v) => deg(Number(v))) : c.tell}</Text></Col>}
        </Row>
        {small && <Text color={ink} size={16} leading={1.45}>{far ? c.tell.replace(/(\d+) °C/g, (_, v) => deg(Number(v))) : c.tell}</Text>}
      </Col>
    </Stack>
  )
}
