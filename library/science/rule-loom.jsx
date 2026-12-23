export const page = { title: 'Rule loom', icon: 'layers', about: 'Weave a cloth from one of 256 rules', style: {
  dark: false, colors: { bg: '#e7e1d5', surface: '#f3efe6', raised: '#d9d1c1', line: '#b8ae9a', text: '#1b2440', muted: '#5e6172', accent: '#22336b', onAccent: '#f3efe6' },
  fonts: { body: 'grotesk', title: 'grotesk' }, sizes: { xs: 11, sm: 13, md: 14, lg: 16, xl: 22, title: 30, hero: 90 }, radius: { control: 0, card: 0 } } }
export const samples = { './cloths': [{ rule: 30, wild: false, dye: 0 }, { rule: 90, wild: false, dye: 2 }, { rule: 110, wild: true, dye: 1 }, { rule: 73, wild: true, dye: 3 }] }

const DYES = ['#22336b', '#8d2f23', '#2c5a45', '#6a4a1f', '#1c1c1c']
const WOVEN = {}
// Each thread looks at the three above it. Their pattern, read as a number from 0 to 7, picks a bit of the rule.
function weave(rule, wild, cols, rows) {
  const key = [rule, wild, cols, rows].join()
  if (WOVEN[key]) return WOVEN[key]
  let row = Array.from({ length: cols }, (_, i) => wild ? (Math.sin(i * 78.233 + 4.1) * 43758.5 % 1 + 1) % 1 > 0.5 ? 1 : 0 : i === cols >> 1 ? 1 : 0)
  const cloth = [row]
  for (let y = 1; y < rows; y++) {
    const up = row
    row = up.map((v, i) => rule >> (up[(i + cols - 1) % cols] * 4 + v * 2 + up[(i + 1) % cols]) & 1)
    cloth.push(row)
  }
  return WOVEN[key] = cloth
}
const runs = (cloth, u, v, lift) => cloth.map((row, y) => {
  let d = ''
  for (let x = 0; x < row.length; x++) if (row[x]) { const from = x; while (row[x + 1]) x++; d += `M${(from * u + lift).toFixed(1)} ${(y * v + v / 2).toFixed(1)}H${((x + 1) * u - lift).toFixed(1)}` }
  return d
}).join('') || 'M0 0'

function Cloth({ rule, wild, dye, high, cols, rows, fringe }) {
  return (
    <Draw w="fill" h={high} label={`Cloth of rule ${rule}`}>
      {({ w, h }) => {
        const body = h - fringe, u = w / cols, v = body / rows, cloth = weave(rule, wild, cols, rows), ink = DYES[dye]
        return (
          <>
            <Rect x={0} y={0} w={w} h={body} fill="surface" />
            <Path d={runs(cloth, u, v, Math.min(1.4, u * 0.14))} stroke={ink} strokeW={v * 0.84} cap="butt" />
            <Path d={Array.from({ length: Math.floor(cols / 1) }, (_, x) => `M${((x + 1) * u).toFixed(1)} 0V${body}`).join('')} stroke="surface" strokeW={0.7} opacity={0.65} />
            {fringe > 0 && <Path d={Array.from({ length: cols }, (_, x) => { const px = (x + 0.5) * u, on = cloth[rows - 1][x]; return on ? `M${px.toFixed(1)} ${body}q${(x % 3 - 1) * 2} ${fringe / 2} ${(x % 5 - 2)} ${fringe - 3 - x % 4 * 2}` : '' }).join('') || 'M0 0'} stroke={ink} strokeW={1.6} />}
            {fringe > 0 && <Path d={Array.from({ length: cols }, (_, x) => { const px = (x + 0.5) * u; return cloth[rows - 1][x] ? '' : `M${px.toFixed(1)} ${body}q${(x % 3 - 1) * 2} ${fringe / 2} ${(x % 5 - 2)} ${fringe - 3 - x % 4 * 2}` }).join('') || 'M0 0'} stroke="#c9bfa9" strokeW={1.6} />}
          </>
        )
      }}
    </Draw>
  )
}

function Bit({ k, on, ink, onPress }) {
  const cell = (x, y, full) => <Rect x={x} y={y} w={17} h={17} fill={full ? ink : 'surface'} stroke="text" strokeW={1} />
  return (
    <Col align="center" gap={6} pad={[6, 8]} onPress={onPress} hover={{ bg: 'raised' }} label={`After ${k.toString(2).padStart(3, '0')}: ${on ? 'dyed' : 'plain'}`}>
      <Draw w={54} h={42}>{cell(1, 1, k & 4)}{cell(19, 1, k & 2)}{cell(37, 1, k & 1)}{cell(19, 23, on)}</Draw>
      <Text size="sm" color="muted">{1 << k}</Text>
    </Col>
  )
}

export default function RuleLoom() {
  const cloths = useRecords('./cloths')
  const [on, setOn] = useSaved('loom', { rule: 30, wild: false, dye: 0 })
  const n = screen.narrow, set = f => setOn({ ...on, ...f }), kept = cloths.find(c => c.rule === on.rule && c.wild === on.wild && c.dye === on.dye)
  const row = weave(on.rule, on.wild, n ? 65 : 131, n ? 60 : 74), dyed = row.flat().reduce((a, b) => a + b, 0) / row.length / row[0].length
  return (
    <Row w="fill" minH={screen.height} gap={0} align="start" wrap={n}>
      <Col w={n ? '100%' : undefined} grow={!n} pad={n ? [0, 16] : [0, 0, 0, 56]}><Cloth {...on} high={n ? 390 : screen.height - 34} cols={n ? 65 : 131} rows={n ? 60 : 74} fringe={n ? 18 : 28} /></Col>
      <Col w={n ? '100%' : 404} pad={n ? 20 : [44, 40]} gap={24}>
        <Row w="fill" align="end" gap={12}>
          <Col grow gap={0}><Text color="muted">Rule</Text><Text size={108} weight={700} leading={0.86} track={-4}>{on.rule}</Text></Col>
          <Row gap={6}><Button icon="minus" label="Rule before" onPress={() => set({ rule: (on.rule + 255) % 256 })} /><Button icon="plus" label="Rule after" onPress={() => set({ rule: (on.rule + 1) % 256 })} /></Row>
        </Row>
        <Col w="fill" gap={8}>
          <Text color="muted">Three threads above decide the one below. Press to change the answer.</Text>
          <Grid cols={4} gap={2}>{[7, 6, 5, 4, 3, 2, 1, 0].map(k => <Bit key={k} k={k} on={on.rule >> k & 1} ink={DYES[on.dye]} onPress={() => set({ rule: on.rule ^ (1 << k) })} />)}</Grid>
        </Col>
        <Row w="fill" gap={12} justify="between">
          <Choice value={on.wild} options={[{ value: false, label: 'One thread' }, { value: true, label: 'Scattered' }]} onChange={v => set({ wild: v })} />
          <Row gap={6}>{DYES.map((d, i) => <Col key={d} w={24} h={24} bg={d} border={i === on.dye ? 'bg' : d} borderW={3} shadow={i === on.dye ? { x: 0, y: 0, blur: 0, spread: 2, color: d } : undefined} label={`Dye ${i + 1}`} onPress={() => set({ dye: i })} />)}</Row>
        </Row>
        <Row w="fill" gap={12}><Text grow>{Math.round(dyed * 100)} % of the cloth is dyed</Text>{kept ? <Button kind="outline" onPress={() => cloths.remove(kept.id)}>Unpin</Button> : <Button kind="primary" onPress={() => cloths.add(on)}>Pin this cloth</Button>}</Row>
        <Grid cols={4} gap={8}>
          {cloths.slice(-8).map(c => <Col key={c.id} gap={4} onPress={() => setOn({ rule: c.rule, wild: c.wild, dye: c.dye })} label={`Rule ${c.rule}`}><Cloth {...c} high={62} cols={41} rows={26} fringe={0} /><Text size="sm" color={c === kept ? 'text' : 'muted'}>{c.rule}</Text></Col>)}
        </Grid>
        {!cloths.length && <Text color="muted">No cloth is pinned yet.</Text>}
      </Col>
    </Row>
  )
}
