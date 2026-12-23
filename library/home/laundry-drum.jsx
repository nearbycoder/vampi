export const page = { title: 'Laundry drum', icon: 'shirt', about: 'What is in the basket, in the drum and on the line', style: {
  dark: false, colors: { bg: '#dcebf2', surface: '#ffffff', raised: '#eaf3f7', line: '#b7cfda', text: '#14303d', muted: '#4f6b78', accent: '#0f6f94', onAccent: '#ffffff', bad: '#a8321f', warn: '#a65a17' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 99, card: 20 }, sizes: { sm: 14, md: 16, lg: 19 } } }
const PILES = { Whites: ['#fdfdfb', 60, 140, ['#ffffff', '#eef1f0', '#dfe6e8']], Colours: ['#e2674a', 40, 95, ['#e2674a', '#e9b13c', '#3f8f7c', '#d98aa0']], Darks: ['#2c3a4b', 30, 70, ['#2c3a4b', '#454d63', '#1b2430', '#5a3f4e']], Wool: ['#c9a57c', 20, 45, ['#c9a57c', '#9f7f5f', '#7f8f79']] }
const span = m => m >= 60 ? `${Math.floor(m / 60)} h ${String(Math.floor(m % 60)).padStart(2, '0')}` : `${Math.max(0, Math.ceil(m))} min`

function Drum({ size, load, angle, done, colors }) {
  const c = size / 2, r = size * 0.335
  return (
    <Draw w={size} h={size} label={load ? `${load} is in the drum` : 'The drum is empty'}>
      <Circle cx={c} cy={c + 6} r={c - 8} fill="#9fbac6" /><Circle cx={c} cy={c} r={c - 8} fill={{ from: '#ffffff', to: '#cfdde4' }} /><Circle cx={c} cy={c} r={c - 10} stroke="#ffffff" strokeW={2} />
      <Circle cx={c} cy={c} r={r + size * 0.045} fill="#8ba4b0" /><Circle cx={c} cy={c} r={r} fill={load ? '#3b6f86' : '#5f7884'} />
      {Array.from({ length: 24 }, (_, i) => { const a = i * 0.2618 + angle * 0.6; return <Circle key={i} cx={c + Math.cos(a) * r * 0.88} cy={c + Math.sin(a) * r * 0.88} r={size * 0.007} fill="#ffffff40" /> })}
      {load && Array.from({ length: 9 }, (_, i) => { // the clothes tumble, or lie at the bottom when it is over
        const a = done ? Math.PI * (0.16 + 0.68 * (i % 5) / 4) : angle + i * 0.7, q = r * (done ? 0.7 - Math.floor(i / 5) * 0.3 : 0.32 + (i % 3) * 0.2), x = c + Math.cos(a) * q, y = c + Math.sin(a) * q, s = r * (0.24 + (i % 2) * 0.07)
        return <Path key={i} d={`M${x - s} ${y}Q${x - s} ${y - s} ${x} ${y - s * 0.8}T${x + s} ${y + s * 0.1}T${x} ${y + s * 0.8}T${x - s} ${y}Z`} fill={colors[i % colors.length]} stroke="#14303d22" strokeW={1.5} /> })}
      {load && !done && <Path d={`M${c - r * 0.96} ${c + r * 0.28}Q${c - r * 0.4} ${c + r * (0.18 + Math.sin(angle * 3) * 0.05)} ${c} ${c + r * 0.28}T${c + r * 0.96} ${c + r * 0.28}A${r} ${r} 0 0 1 ${c - r * 0.96} ${c + r * 0.28}Z`} fill="#a9dcf066" />}
      <Arc cx={c} cy={c} r={r * 0.86} from={200} to={248} stroke="#ffffff66" strokeW={size * 0.03} /><Rect x={size - size * 0.13} y={c - size * 0.08} w={size * 0.06} h={size * 0.16} r={size * 0.02} fill="#7f98a4" />
    </Draw>
  )
}

export default function LaundryDrum() {
  const [basket, setBasket] = useSaved('basket', { Whites: 5, Colours: 11, Darks: 7, Wool: 2 })
  const [drum, setDrum] = useSaved('drum', { pile: 'Darks', n: 9, start: now() - 26 * 6e4, mins: 70 })
  const [line, setLine] = useSaved('line', [{ pile: 'Colours', n: 10, at: now() - 14 * 36e5 }, { pile: 'Whites', n: 8, at: now() - 27 * 36e5 }])
  const [size, setSize] = useSaved('size', 12)
  const [dry, setDry] = useSaved('dry', 24)
  const t = useNow(drum ? 120 : 20000), left = drum ? drum.mins - (t - drum.start) / 6e4 : 0, done = drum && left <= 0
  const add = (p, n) => setBasket({ ...basket, [p]: Math.max(0, basket[p] + n) })
  const start = p => { const n = Math.min(size, basket[p]); setBasket({ ...basket, [p]: basket[p] - n }); setDrum({ pile: p, n, start: now(), mins: PILES[p][2] }) }
  const hang = () => { setLine([...line, { pile: drum.pile, n: drum.n, at: now() }]); setDrum(null) }
  const back = () => { add(drum.pile, drum.n); setDrum(null) }
  const d = screen.narrow ? 300 : Math.min(470, screen.height - 390), full = Object.keys(PILES).filter(p => basket[p] >= size).sort((a, b) => basket[b] - basket[a])[0], Flow = screen.narrow ? Col : Row
  return (
    <Col w="fill" minH={screen.height} justify="between" gap={24}>
      <Draw w="fill" h={screen.narrow ? 110 : 132} label={`${line.length} loads on the line`}>
        {({ w }) => <><Path d={`M0 18Q${w / 2} 44 ${w} 18`} stroke="#4f6b78" strokeW={2} />{line.flatMap((l, k) => Array.from({ length: Math.min(l.n, screen.narrow ? 4 : 7) }, (_, i) => { const x = w / (line.length + 0.2) * (k + 0.12) + i * (screen.narrow ? 36 : 58), y = 18 + 26 * (1 - ((x - w / 2) / (w / 2)) ** 2) * 0.98 - 7, c = PILES[l.pile][3][i % PILES[l.pile][3].length], z = screen.narrow ? 0.62 : 1
          return x < w - 40 * z && <Path key={k + '-' + i} d={i % 3 === 2 ? `M${x} ${y}h${42 * z}v${72 * z}h${-42 * z}Z` : `M${x + 8 * z} ${y}h${26 * z}l${12 * z} ${16 * z}l${-9 * z} ${9 * z}l${-4 * z} ${-4 * z}v${40 * z}h${-24 * z}v${-40 * z}l${-4 * z} ${4 * z}l${-9 * z} ${-9 * z}Z`} fill={c} stroke="#14303d33" strokeW={1} /> }))}</>}
      </Draw>
      <Flow w="fill" justify="center" align="center" gap={screen.narrow ? 22 : 60} pad={[screen.narrow ? 16 : 40, 0]}>
        <Drum size={d} load={drum?.pile} done={done} angle={drum && !done ? t / 700 : 0} colors={PILES[drum?.pile ?? 'Whites'][3]} />
        <Col w={screen.narrow ? 'fill' : 420} gap={18}>
          <Col gap={4}><Text size={screen.narrow ? 46 : 64} weight={600} leading={1} track={-2}>{!drum ? 'Drum is free' : done ? 'Done' : span(left)}</Text>
            <Text size="lg" color="muted">{drum ? `${drum.n} pieces, ${drum.pile.toLowerCase()} at ${PILES[drum.pile][1]}°${done && left < -30 ? `, waiting for ${span(-left)}` : ''}` : full ? `${full} make a full load` : 'No pile makes a full load yet'}</Text></Col>
          {drum && <Row gap={8}>{done && <Button size="lg" kind="primary" onPress={hang}>Hang it up</Button>}<Button size="lg" kind={done ? 'quiet' : 'outline'} onPress={back}>{done ? 'Wash again' : 'Stop and take out'}</Button></Row>}
          <Col w="fill" gap={0}>{line.map((l, i) => { const wait = dry - (t - l.at) / 36e5; return <Row key={i} w="fill" h={46} gap={10} border="line" borders="t"><Text grow lines={1}>{l.pile} on the line, {wait > 0 ? `${Math.ceil(wait)} h to go` : 'dry'}</Text><Button size="sm" kind={wait > 0 ? 'quiet' : 'primary'} onPress={() => setLine(line.filter((_, k) => k !== i))}>Fold</Button></Row> })}</Col>
        </Col>
      </Flow>
      <Grid cols={screen.narrow ? 2 : 4} gap={0} bg="surface">
        {Object.entries(PILES).map(([p, [c, deg]]) => (
          <Col key={p} gap={12} pad={screen.narrow ? 14 : [26, 20]} border="line" borders="r">
            <Row w="fill" gap={10}><Col w={18} h={18} radius={9} bg={c} border="muted" /><Text grow weight={600}>{p}</Text><Text color="muted">{deg}°</Text></Row>
            <Row w="fill" gap={8}><Text grow size={34} weight={600} leading={1} color={basket[p] >= size ? 'warn' : 'text'}>{basket[p]}</Text><Button icon="minus" label={`One less in ${p}`} onPress={() => add(p, -1)} /><Button icon="plus" label={`One more in ${p}`} onPress={() => add(p, 1)} /></Row>
            <Progress value={basket[p] / size} color={basket[p] >= size ? 'warn' : 'accent'} />
            <Button wide size="sm" kind={basket[p] >= size && !drum ? 'primary' : 'outline'} off={!!drum || !basket[p]} onPress={() => start(p)}>Wash {span(PILES[p][2])}</Button>
          </Col>
        ))}
      </Grid>
      <Row w="fill" gap={16} pad={[0, 16, 18, screen.narrow ? 16 : 40]} wrap><Text size="sm" color="muted">Pieces in a full drum</Text><Stepper value={size} min={4} max={40} onChange={setSize} /><Text size="sm" color="muted">Hours to dry</Text><Stepper value={dry} min={2} max={72} onChange={setDry} /></Row>
    </Col>
  )
}
