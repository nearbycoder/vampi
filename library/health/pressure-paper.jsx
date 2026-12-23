export const page = { title: 'Pressure', icon: 'heart-pulse', about: 'Readings on graph paper', style: {
  dark: false, colors: { bg: '#f7f2e4', surface: '#fdfaf0', raised: '#ebe4d0', line: '#cfc6ab', text: '#1d2f66', muted: '#5d678c', accent: '#1d3f9e', onAccent: '#fdfaf0', bad: '#a8322a' },
  fonts: { body: 'serif', title: 'serif' }, radius: { control: 2, card: 0 } } }

const V = [[128, 82, 66], [134, 86, 71], [126, 80, 64], [131, 84, 70], [138, 88, 74], [129, 83, 67], [124, 79, 63], [133, 85, 69], [127, 81, 66], [125, 78, 62], [130, 84, 68], [122, 77, 61], [128, 80, 65], [121, 76, 62]]
export const samples = { './readings': V.map(([sys, dia, pulse], i) => ({ day: today(-Math.ceil((13 - i) / 2)), part: i % 2 ? 'Evening' : 'Morning', n: i, sys, dia, pulse })) }
const MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
const short = d => `${+d.slice(8)} ${MON[+d.slice(5, 7) - 1]}`
const mean = (l, k) => l.length ? Math.round(l.reduce((a, r) => a + r[k], 0) / l.length) : 0

function Sheet14({ list, guide, chosen, onChoose }) {
  const h = screen.narrow ? 300 : 380, lo = 50, hi = 170
  return (
    <Draw w="fill" h={h} label="Chart of readings" onPress={e => onChoose(Math.floor((e.x - 34) / Math.max(1, e.w - 34) * list.length))}>
      {({ w }) => {
        const y = v => 6 + (h - 30) * (1 - (v - lo) / (hi - lo)), step = (w - 34) / Math.max(1, list.length), x = i => 34 + step * (i + 0.5), fine = (h - 30) / 24
        return <>
          {Array.from({ length: Math.floor((w - 34) / fine) + 1 }, (_, i) => <Line key={'v' + i} x1={34 + i * fine} x2={34 + i * fine} y1={6} y2={h - 24} stroke="#7f9bd0" strokeW={i % 5 ? 0.35 : 0.8} opacity={0.6} />)}
          {Array.from({ length: 25 }, (_, i) => <Line key={'h' + i} x1={34} x2={w} y1={6 + i * fine} y2={6 + i * fine} stroke="#7f9bd0" strokeW={i % 4 ? 0.35 : 0.8} opacity={0.6} />)}
          {[60, 80, 100, 120, 140, 160].map(v => <Label key={v} x={26} y={y(v)} anchor="end" base="middle" size={11} color="muted">{v}</Label>)}
          {guide.map(v => <Line key={'g' + v} x1={34} x2={w} y1={y(v)} y2={y(v)} stroke="bad" strokeW={1.2} dash={[6, 5]} />)}
          {list.map((r, i) => (
            <Fragment key={r.id}>
              {i === chosen && <Rect x={x(i) - step / 2} y={6} w={step} h={h - 30} fill="accent/10" />}
              <Line x1={x(i)} x2={x(i)} y1={y(r.sys)} y2={y(r.dia)} stroke="accent" strokeW={r.part === 'Morning' ? 1.6 : 5} />
              <Path d={`M${x(i) - 7} ${y(r.sys) - 6}L${x(i)} ${y(r.sys)}L${x(i) + 7} ${y(r.sys) - 6}M${x(i) - 7} ${y(r.dia) + 6}L${x(i)} ${y(r.dia)}L${x(i) + 7} ${y(r.dia) + 6}`} stroke="accent" strokeW={2} />
              {(i % (screen.narrow ? 5 : 2) === 0) && <Label x={x(i)} y={h - 6} anchor="center" size={11} color="muted">{short(r.day)}</Label>}
            </Fragment>
          ))}
        </>
      }}
    </Draw>
  )
}

function Dial({ name, unit, value, min, max, onChange }) {
  return (
    <Col grow gap={2} minW={90}>
      <Text italic color="muted">{name}</Text>
      <Text size={screen.narrow ? 46 : 64} leading={1} weight={400}>{value}</Text>
      <Text size={11} color="muted">{unit}</Text>
      <Slider label={name} value={value} min={min} max={max} onChange={onChange} />
    </Col>
  )
}

export default function Pressure() {
  const readings = useRecords('./readings')
  const [guide, setGuide] = useSaved('guide', [135, 85])
  const [now3, setNow3] = useState({ sys: 124, dia: 79, pulse: 64 })
  const [chosen, setChosen] = useState(-1)
  const all = readings.by('n'), list = all.slice(screen.narrow ? -10 : -24), one = list[chosen]
  const early = all.filter(r => r.part === 'Morning'), late = all.filter(r => r.part === 'Evening')
  const add = () => { readings.add({ day: today(), part: new Date(now()).getUTCHours() < 14 ? 'Morning' : 'Evening', n: (all.at(-1)?.n ?? 0) + 1, ...now3 }); setChosen(-1) }
  return (
    <Col w="fill" minH={screen.height} pad={screen.narrow ? [16, 22] : [52, 36]} gap={screen.narrow ? 20 : 26} align="center">
      <Col w="fill" maxW={1120} gap={screen.narrow ? 20 : 24}>
        <Row w="fill" align="baseline" gap={16} wrap>
          <Text size={screen.narrow ? 30 : 36} italic grow minW={170}>Blood pressure</Text>
          {[['Mornings', early], ['Evenings', late]].map(([n, l]) => <Text key={n} color="muted">{n} <Text color="text" weight={600}>{l.length ? `${mean(l, 'sys')} / ${mean(l, 'dia')}` : 'none yet'}</Text></Text>)}
        </Row>
        {list.length ? <Sheet14 list={list} guide={guide} chosen={chosen} onChoose={i => setChosen(i === chosen ? -1 : i)} />
          : <Empty icon="heart-pulse" title="A clean sheet">Set the three numbers below and write the first reading down.</Empty>}
        <Row w="fill" minH={40} gap={12} border="line" borders="tb" pad={[0, 4]}>
          {one ? <>
            <Text grow>{short(one.day)}, {one.part.toLowerCase()}: <Text weight={600}>{one.sys} over {one.dia}</Text>, pulse {one.pulse}</Text>
            <Button kind="quiet" size="sm" icon="trash" onPress={() => { readings.remove(one.id); setChosen(-1) }}>Remove</Button>
          </> : <>
            <Text grow size="sm" color="muted">{screen.narrow ? 'Thin: morning. Thick: evening.' : 'Thin strokes are mornings, thick ones evenings. Press a stroke to read it.'}</Text>
            <Menu items={[[135, 85], [140, 90], [130, 80], []].map(g => ({ label: g.length ? `Red lines at ${g[0]} and ${g[1]}` : 'No red lines', onPress: () => setGuide(g) }))} icon="ruler" label="Guide lines" />
          </>}
        </Row>
        <Row w="fill" gap={screen.narrow ? 14 : 44} align="end">
          <Dial name="Upper" unit="mmHg" value={now3.sys} min={80} max={200} onChange={v => setNow3({ ...now3, sys: Math.max(v, now3.dia + 5) })} />
          <Dial name="Lower" unit="mmHg" value={now3.dia} min={40} max={120} onChange={v => setNow3({ ...now3, dia: Math.min(v, now3.sys - 5) })} />
          <Dial name="Pulse" unit="a minute" value={now3.pulse} min={40} max={160} onChange={v => setNow3({ ...now3, pulse: v })} />
          {!screen.narrow && <Button kind="primary" size="lg" icon="pen" onPress={add}>Write it down</Button>}
        </Row>
        {screen.narrow && <Button kind="primary" size="lg" wide icon="pen" onPress={add}>Write it down</Button>}
      </Col>
    </Col>
  )
}
