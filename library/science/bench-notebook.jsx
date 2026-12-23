export const page = { title: 'Bench notebook', icon: 'note', about: 'Readings, their mean, and how sure you can be', style: {
  dark: false, colors: { bg: '#cfdccb', surface: '#eaf3e4', raised: '#dbe8d4', line: '#a5c39b', text: '#1f2b22', muted: '#536654', accent: '#b02a2a', onAccent: '#fff6f0' },
  fonts: { body: 'type', title: 'type' }, sizes: { xs: 13, sm: 14, md: 16, lg: 18, xl: 22, title: 30, hero: 48 }, radius: { control: 0, card: 0 } } }
export const samples = { './runs': [
  { id: 'r3', no: 14, title: 'Thickness of the sample disc', date: '2026-12-22', unit: 'mm', aim: 'Micrometer, zero checked first. Eight places around the edge, turned a little each time.', values: [4.02, 4.05, 4.01, 4.03, 4.04, 4.02, 4.19, 4.03], signed: false },
  { id: 'r2', no: 13, title: 'Fall time from 2 m', date: '2026-12-18', unit: 's', aim: 'Steel ball, light gates at both ends. Compare with 0.639 s for free fall.', values: [0.641, 0.638, 0.643, 0.64, 0.642], signed: true },
  { id: 'r1', no: 12, title: 'Boiling point of the unknown', date: '2026-12-11', unit: '°C', aim: 'Same flask as last week. Ethanol should sit near 78.4.', values: [78.1, 78.4, 78.3, 78.2], signed: true }] }

// Student's factor for 95 %, by the number of readings less one.
const T95 = [0, 12.706, 4.303, 3.182, 2.776, 2.571, 2.447, 2.365, 2.306, 2.262, 2.228, 2.201, 2.179, 2.16, 2.145, 2.131, 2.12, 2.11, 2.101, 2.093, 2.086]
function stats(v) {
  const n = v.length, mean = n ? v.reduce((a, b) => a + b, 0) / n : 0, sd = n > 1 ? Math.sqrt(v.reduce((s, x) => s + (x - mean) ** 2, 0) / (n - 1)) : 0, se = n > 1 ? sd / Math.sqrt(n) : 0
  const sorted = [...v].sort((a, b) => a - b), gaps = sorted.length > 3 && sorted.at(-1) > sorted[0] ? [[sorted[0], sorted[1] - sorted[0]], [sorted.at(-1), sorted.at(-1) - sorted.at(-2)]].sort((a, b) => b[1] - a[1])[0] : null
  // Dixon's test: a reading that stands off by too much of the whole range is worth a second look.
  const limit = [0, 0, 0, 0.941, 0.765, 0.642, 0.56, 0.507, 0.468, 0.437, 0.412][Math.min(10, n)] ?? 1
  return { n, mean, sd, se, half: se * (T95[Math.min(20, n - 1)] ?? 2), odd: gaps && gaps[1] / (sorted.at(-1) - sorted[0]) > limit ? gaps[0] : null }
}
// A result and its doubt, to the first figure of the doubt.
const pair = (m, u) => { if (!u) return [String(+m.toPrecision(5)), '']; const d = Math.max(0, Math.min(6, -Math.floor(Math.log10(u)) + (u / 10 ** Math.floor(Math.log10(u)) < 2 ? 1 : 0))); return [m.toFixed(d), u.toFixed(d)] }
const day = s => { const [y, m, d] = s.split('-'); return `${+d} ${'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[m - 1]} ${y}` }

export default function BenchNotebook() {
  const runs = useRecords('./runs', { sort: '-no' })
  const [open, setOpen] = useSaved('open', 'r3')
  const [words, setWords] = useState('')
  const n = screen.narrow, run = runs.get(open) ?? runs[0], s = run && stats(run.values), [mean, half] = run ? pair(s.mean, s.half) : []
  const add = () => { const v = words.split(/[\s;]+/).map(w => Number(w.replace(',', '.'))).filter((v, i, l) => isFinite(v) && words.trim()); if (v.length) runs.put(run.id, { values: [...run.values, ...v] }); setWords('') }
  const fresh = () => setOpen(runs.add({ no: Math.max(0, ...runs.map(r => r.no)) + 1, title: '', date: today(), unit: '', aim: '', values: [], signed: false }))
  const strip = ({ w, h }) => {
    const all = [...run.values, s.mean - s.half, s.mean + s.half], a = Math.min(...all), b = Math.max(...all), X = v => 20 + (b > a ? (v - a) / (b - a) : 0.5) * (w - 40), y = h - 34, seen = {}
    return (
      <>
        <Rect x={X(s.mean - s.half)} y={12} w={Math.max(2, X(s.mean + s.half) - X(s.mean - s.half))} h={y - 12} fill="accent" opacity={0.13} /><Line x1={X(s.mean)} x2={X(s.mean)} y1={6} y2={y} stroke="accent" strokeW={1.6} />
        <Path d={`M0 ${y}H${w}`} stroke="text" strokeW={1.2} />
        {run.values.map((v, i) => { const k = seen[v] = (seen[v] ?? 0) + 1, x = X(v), c = y - 2 - k * 13; return <Path key={i} d={`M${x - 4.5} ${c - 4.5}l9 9m0 -9l-9 9`} stroke={v === s.odd ? 'accent' : 'text'} strokeW={2} /> })}
        <Label x={X(a)} y={h - 12} anchor="start" size={13} color="muted">{+a.toPrecision(3)}</Label><Label x={X(b)} y={h - 12} anchor="end" size={13} color="muted">{+b.toPrecision(3)}</Label>
      </>
    )
  }
  const grid = <Draw x={0} y={0} w={1000} h={1400}><Path d={Array.from({ length: 70 }, (_, i) => `M0 ${i * 20}H1000`).join('') + Array.from({ length: 50 }, (_, i) => `M${i * 20} 0V1400`).join('')} stroke="line" strokeW={0.6} opacity={0.55} /></Draw>
  return (
    <Row w="fill" minH={screen.height} gap={n ? 14 : 0} pad={n ? [12, 14] : [40, 30]} align="start" wrap={n}>
      <Col w={n ? '100%' : 230} gap={4} pad={n ? 0 : [26, 0, 0, 0]}>
        {runs.slice(0, n ? 3 : 12).map(r => <Col key={r.id} w="fill" pad={[12, 9]} gap={0} bg={r === run ? 'surface' : 'raised'} onPress={() => setOpen(r.id)} label={`Run ${r.no}`}><Row w="fill"><Text grow size="sm" color="muted">{r.no}</Text><Text size="sm" color="muted">{r.signed ? 'signed' : 'open'}</Text></Row><Text lines={1} weight={r === run ? 700 : 400}>{r.title || 'Untitled'}</Text></Col>)}
        <Button kind="quiet" icon="plus" onPress={fresh}>New page</Button>
      </Col>
      <Stack w={n ? '100%' : undefined} grow={!n} bg="surface" clip minH={n ? 600 : screen.height - 60} shadow={{ x: 0, y: 3, blur: 10, color: '#1f2b2233' }}>
        {grid}
        {!n && <Draw x={74} y={0} w={6} h={1400}><Path d="M1 0V1400M5 0V1400" stroke="accent" strokeW={0.9} opacity={0.7} /></Draw>}
        {!run ? <Empty icon="note" title="The notebook is empty">Start a page and write down your first reading.</Empty> : (
          <Col w="fill" pad={n ? 16 : [26, 44, 30, 104]} gap={n ? 16 : 20}>
            <Row w="fill" gap={12}><Text size="sm" color="muted" grow>Page {run.no}, {day(run.date)}</Text>{run.signed ? <Text weight={700} color="accent">SIGNED</Text> : <Button size="sm" kind="outline" off={!run.values.length} onPress={() => runs.put(run.id, { signed: true })}>Sign the page</Button>}
              {run.signed ? <Button size="sm" kind="quiet" onPress={() => runs.put(run.id, { signed: false })}>Reopen</Button> : <Button size="sm" kind="quiet" icon="trash" label="Remove page" onPress={() => runs.remove(run.id)} />}</Row>
            <Entry w="fill" size={n ? 24 : 32} weight={700} off={run.signed} label="Title" placeholder="What is measured" value={run.title} onChange={v => runs.put(run.id, { title: v })} />
            <Entry w="fill" lines={n ? 4 : 2} off={run.signed} label="Aim" placeholder="How, with what, and what you expect" value={run.aim} onChange={v => runs.put(run.id, { aim: v })} />
            <Row w="fill" gap={n ? 10 : 26} align="baseline" wrap>
              <Text size={n ? 42 : 64} weight={700} leading={1} track={-2}>{s.n ? mean : 'none'}</Text>{half && <Text size={n ? 24 : 34} color="accent" leading={1}>± {half}</Text>}
              {run.signed ? <Text size="xl">{run.unit}</Text> : <Entry w={90} size={22} label="Unit" placeholder="unit" value={run.unit} onChange={v => runs.put(run.id, { unit: v })} />}
            </Row>
            <Text color="muted">{s.n > 1 ? `Mean of ${s.n}. The band holds the true value 95 times in 100. Spread ${+s.sd.toPrecision(2)}, error of the mean ${+s.se.toPrecision(2)}.` : 'Two readings or more give an idea of the doubt.'}</Text>
            {s.n > 1 && <Draw w="fill" h={104} label="Readings on a line">{strip}</Draw>}
            {s.odd !== null && s.n > 1 && <Text color="accent">{s.odd} {run.unit} stands far from the rest. Measure again before you strike it out.</Text>}
            <Grid cols={n ? 4 : 8} gap={[12, 6]}>{run.values.map((v, i) => <Row key={i} gap={4} minH={34} border="text" borders="b" label={`Strike ${v}`} onPress={run.signed ? undefined : () => runs.put(run.id, { values: run.values.filter((_, k) => k !== i) })}><Text grow color={v === s.odd ? 'accent' : 'text'}>{v}</Text></Row>)}</Grid>
            {!run.signed && <Row w="fill" gap={8}><Input w={n ? 200 : 300} placeholder="Add readings: 4.02 4.05" value={words} onChange={setWords} onEnter={add} /><Button kind="primary" onPress={add}>Write down</Button></Row>}
            {!run.signed && run.values.length > 0 && <Text size="sm" color="muted">Press a reading to strike it out.</Text>}
          </Col>)}
      </Stack>
    </Row>
  )
}
