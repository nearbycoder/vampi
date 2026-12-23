export const page = { title: 'Resistor bands', icon: 'tag', about: 'Read a resistor, or find the one you need', style: {
  dark: false, colors: { bg: '#c9dde3', surface: '#dfebef', raised: '#b7d0d8', line: '#8fb0ba', text: '#10262d', muted: '#456069', accent: '#10262d', onAccent: '#dfebef' },
  fonts: { body: 'rounded', title: 'rounded' }, sizes: { xs: 12, sm: 14, md: 15, lg: 18, xl: 24, title: 34, hero: 90 }, radius: { control: 14, card: 18 } } }
export const samples = { './drawer': [{ ohm: 220, tol: 5, count: 14 }, { ohm: 1000, tol: 5, count: 32 }, { ohm: 4700, tol: 5, count: 9 }, { ohm: 10000, tol: 1, count: 40 }, { ohm: 100000, tol: 5, count: 6 }] }

const INKS = [['Black', '#1c1c1c'], ['Brown', '#7a4322'], ['Red', '#d3241f'], ['Orange', '#f07d17'], ['Yellow', '#f6cf22'], ['Green', '#1f9150'], ['Blue', '#2358c4'], ['Violet', '#7b3fb0'], ['Grey', '#8a8d91'], ['White', '#ffffff'], ['Gold', '#c79a2e'], ['Silver', '#c3c9cf']]
const TOL = { 1: 1, 2: 2, 5: 0.5, 6: 0.25, 7: 0.1, 10: 5, 11: 10 } // percent, by the colour's place in the list
const E24 = [10, 11, 12, 13, 15, 16, 18, 20, 22, 24, 27, 30, 33, 36, 39, 43, 47, 51, 56, 62, 68, 75, 82, 91]
const say = r => r >= 1e6 ? `${+(r / 1e6).toPrecision(3)} MΩ` : r >= 1e3 ? `${+(r / 1e3).toPrecision(3)} kΩ` : `${+r.toPrecision(3)} Ω`
const ohms = b => { const d = b.slice(0, -2).reduce((s, v) => s * 10 + v, 0), m = b.at(-2); return d * 10 ** (m === 10 ? -1 : m === 11 ? -2 : m) }
// The colours for a value: digits first, then how many noughts, then the tolerance.
function bandsOf(r, tol, five) {
  const keep = five ? 3 : 2, e = Math.floor(Math.log10(r) + 1e-9) - keep + 1, d = Math.round(r / 10 ** e), t = Number(Object.keys(TOL).find(k => TOL[k] === tol) ?? 10)
  return [...String(d).slice(0, keep)].map(Number).concat(e === -1 ? 10 : e === -2 ? 11 : Math.max(0, Math.min(9, e)), t)
}
const near = r => { const e = 10 ** (Math.floor(Math.log10(r)) - 1); return E24.concat(100).map(v => v * e).reduce((a, b) => Math.abs(b - r) < Math.abs(a - r) ? b : a) }

function Body({ bands, high, small, at, onPick }) {
  return (
    <Draw w="fill" h={high} label="Resistor: press a band" cursor={small ? undefined : 'pointer'} onPress={onPick && (e => { const wide = Math.min(e.w * 0.8, 700), x = (e.x - (e.w - wide) / 2) / wide, spots = place(bands.length); onPick(spots.reduce((a, s, i) => Math.abs(s - x) < Math.abs(spots[a] - x) ? i : a, 0)) })}>
      {({ w, h }) => {
        const wide = Math.min(w * 0.8, 700), x = (w - wide) / 2, r = h * 0.42, y = h / 2, X = p => x + p * wide, q = r * 0.8, spots = place(bands.length), t = small ? wide * 0.05 : Math.min(46, wide * 0.075)
        return (
          <>
            <Line x1={0} x2={w} y1={y} y2={y} stroke="#8e9ba1" strokeW={Math.max(2, h * 0.055)} cap="butt" />{!small && <Line x1={0} x2={w} y1={y - 3} y2={y - 3} stroke="#dfe6e9" strokeW={3} cap="butt" />}
            <Path d={`M${X(0.06)} ${y - r}H${X(0.16)}Q${X(0.21)} ${y - q} ${X(0.26)} ${y - q}H${X(0.74)}Q${X(0.79)} ${y - q} ${X(0.84)} ${y - r}H${X(0.94)}Q${X(1)} ${y - r} ${X(1)} ${y}Q${X(1)} ${y + r} ${X(0.94)} ${y + r}H${X(0.84)}Q${X(0.79)} ${y + q} ${X(0.74)} ${y + q}H${X(0.26)}Q${X(0.21)} ${y + q} ${X(0.16)} ${y + r}H${X(0.06)}Q${X(0)} ${y + r} ${X(0)} ${y}Q${X(0)} ${y - r} ${X(0.06)} ${y - r}Z`} fill={{ from: '#f3dcb2', via: '#e6c48d', to: '#bf9458', angle: 180 }} />
            {bands.map((b, i) => { const s = spots[i], g = s < 0.17 || s > 0.83 ? r : q; return <Rect key={i} x={X(s) - t / 2} y={y - g} w={t} h={g * 2} fill={INKS[b][1]} /> })}
            {!small && <Path d={`M${X(0.07)} ${y - r * 0.62}H${X(0.93)}`} stroke="#ffffff" strokeW={r * 0.13} opacity={0.32} />}
            {!small && at !== undefined && <Poly closed points={[[X(spots[at]) - 11, h], [X(spots[at]) + 11, h], [X(spots[at]), h - 14]]} fill="text" />}
          </>
        )
      }}
    </Draw>
  )
}
const place = k => k === 5 ? [0.11, 0.3, 0.43, 0.56, 0.89] : [0.11, 0.32, 0.47, 0.89]

export default function ResistorBands() {
  const n = screen.narrow, drawer = useRecords('./drawer', { sort: 'ohm' })
  const [bands, setBands] = useSaved('bands', [4, 7, 2, 10])
  const [at, setAt] = useState(0)
  const [want, setWant] = useState('')
  const five = bands.length === 5, r = ohms(bands), tol = TOL[bands.at(-1)] ?? 5, pick = Math.min(at, bands.length - 1), can = i => pick === bands.length - 1 ? i in TOL : pick === bands.length - 2 ? i !== 8 && i !== 9 : i < 10 && !(pick === 0 && i === 0)
  const wanted = (() => { const m = want.trim().toLowerCase().replace(',', '.').match(/^(\d*\.?\d+)\s*([kmr]?)/); return m ? Number(m[1]) * ({ k: 1e3, m: 1e6 }[m[2]] ?? 1) : null })(), best = wanted >= 0.1 && wanted < 9.5e7 ? near(wanted) : null, kept = drawer.find(d => d.ohm === r && d.tol === tol)
  // The pair from the drawer that comes nearest, one after the other or side by side.
  const pairs = best ? drawer.filter(d => d.count > 0).flatMap((a, i, l) => l.slice(i).filter(b => b !== a || a.count > 1).flatMap(b => [[a.ohm + b.ohm, `${say(a.ohm)} and ${say(b.ohm)} in a row`], [a.ohm * b.ohm / (a.ohm + b.ohm), `${say(a.ohm)} and ${say(b.ohm)} side by side`]])).concat(drawer.filter(d => d.count > 0).map(d => [d.ohm, `${say(d.ohm)} alone`])).sort((a, b) => Math.abs(a[0] - wanted) - Math.abs(b[0] - wanted))[0] : null
  return (
    <Col w="fill" minH={screen.height} pad={n ? [0, 20] : [0, 40]} gap={n ? 18 : 26} justify="between">
      <Row w="fill" pad={[n ? 18 : 56, 0]} gap={16} align="end" wrap={n}>
        <Row grow align="baseline" gap={16} minW={260}><Text size={n ? 62 : 112} weight={800} leading={0.95} track={-3}>{say(r)}</Text><Text size={n ? 'lg' : 'xl'} color="muted">± {tol} %</Text></Row>
        <Choice value={five} options={[{ value: false, label: 'Four bands' }, { value: true, label: 'Five bands' }]} onChange={v => { if (v !== five) setBands(v ? [...bands.slice(0, 2), 0, Math.max(0, bands[2] > 9 ? bands[2] === 10 ? 11 : 11 : bands[2] - 1), bands[3]] : [...bands.slice(0, 2), bands[3] === 11 ? 10 : Math.min(9, bands[3] + 1), bands[4]]) }} />
      </Row>
      <Body bands={bands} high={n ? 130 : 230} at={pick} onPick={setAt} />
      <Col w="fill" pad={[n ? 18 : 56, 0]} gap={10}>
        <Text color="muted">{pick === bands.length - 1 ? 'Last band: how exact it is' : pick === bands.length - 2 ? 'This band multiplies' : `Digit ${pick + 1}`}</Text>
        <Grid cols={n ? 6 : 12} gap={n ? 6 : 8}>{INKS.map(([name, c], i) => <Col key={name} gap={4} align="center" opacity={can(i) ? 1 : 0.22} label={name} onPress={can(i) ? () => { setBands(bands.map((b, k) => k === pick ? i : b)); setAt(Math.min(bands.length - 1, pick + 1)) } : undefined}>
          <Col w="fill" h={n ? 44 : 54} bg={c} radius={12} border={bands[pick] === i ? 'text' : c} borderW={4} /><Text size="sm" weight={600}>{pick === bands.length - 1 ? (i in TOL ? `${TOL[i]} %` : name) : pick === bands.length - 2 ? (i === 10 ? '÷ 10' : i === 11 ? '÷ 100' : i < 3 ? `× ${10 ** i}` : i < 6 ? `× ${10 ** (i - 3)}k` : i < 8 ? `× ${10 ** (i - 6)}M` : name) : i < 10 ? i : name}</Text></Col>)}</Grid>
      </Col>
      <Row w="fill" pad={[n ? 18 : 56, 0]} gap={n ? 18 : 48} align="start" wrap={n}>
        <Col w={n ? '100%' : 360} gap={10}>
          <Input icon="search" placeholder="I need 3.4k" value={want} onChange={setWant} onEnter={() => best && setBands(bandsOf(best, tol, five))} />
          {best ? <><Row w="fill"><Text grow>The nearest you can buy is {say(best)}, {(Math.abs(best - wanted) / wanted * 100).toFixed(1)} % off.</Text><Button size="sm" onPress={() => setBands(bandsOf(best, tol, five))}>Show</Button></Row>{pairs && <Text color="muted">From your drawer: {pairs[1]} makes {say(pairs[0])}.</Text>}</> : <Text color="muted">Type a value such as 330, 4.7k or 1M to find its colours, or a pair from your drawer.</Text>}
        </Col>
        <Col grow minW={280} gap={8}>
          <Row w="fill"><Text grow weight={700} size="lg">Your drawer</Text>{!kept && <Button size="sm" kind="primary" icon="plus" onPress={() => drawer.add({ ohm: r, tol, count: 1 })}>{say(r)}</Button>}</Row>
          {!drawer.length && <Text color="muted">Nothing in it yet.</Text>}
          <Grid cols={n ? 2 : 4} gap={8}>{drawer.map(d => <Col key={d.id} gap={4} pad={10} bg="surface" radius={14} border={d === kept ? 'text' : 'surface'} borderW={2}><Col w="fill" onPress={() => setBands(bandsOf(d.ohm, d.tol, d.tol <= 2))} label={say(d.ohm)}><Body bands={bandsOf(d.ohm, d.tol, d.tol <= 2)} high={26} small /></Col>
            <Row w="fill" gap={6}><Text grow weight={700}>{say(d.ohm)}</Text><Icon name="minus" size={15} label="One less" onPress={() => d.count > 1 ? drawer.put(d.id, { count: d.count - 1 }) : drawer.remove(d.id)} /><Text>{d.count}</Text><Icon name="plus" size={15} label="One more" onPress={() => drawer.put(d.id, { count: d.count + 1 })} /></Row></Col>)}</Grid>
        </Col>
      </Row>
    </Col>
  )
}
