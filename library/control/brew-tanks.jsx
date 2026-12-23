export const page = { title: 'Brew tanks', icon: 'cup', about: 'Six fermenters, their gravity and what to do next. Sample brews', style: {
  dark: false, colors: { bg: '#f6efe4', surface: '#fffaf2', raised: '#eadfcd', line: '#cdbda2', text: '#2c1a10', muted: '#7a6350', accent: '#a34a1c', onAccent: '#fff6ea', good: '#4d6f34', warn: '#a35f00', bad: '#b3311c' },
  fonts: { body: 'slab', title: 'slab' }, sizes: { xs: 12, sm: 14, md: 16, lg: 18, xl: 24, title: 32, hero: 60 }, radius: { control: 3, card: 3 } } }
const b = (tank, name, style, start, goal, temp, want, log, stage = 'Ferments') => ({ tank, name, style, start, goal, temp, want, log, stage })
// Gravity in points over water: 1.052 is written 52. One reading a day.
export const samples = { './brews': [b(1, 'Copper Lane', 'Bitter', 44, 11, 19, 19, [44, 39, 28, 19, 14, 12, 11.5]), b(2, 'North Quay', 'Pale ale', 54, 11, 20.5, 20, [54, 46, 31]), b(3, 'Old Orchard', 'Saison', 52, 5, 25, 25, [52, 40, 24, 14, 9]), b(4, 'Night Shift', 'Stout', 68, 18, 18.5, 18, [68, 66, 61, 55, 50]), b(6, 'Slow Morning', 'Lager', 48, 9, 2, 2, [48, 45, 38, 30, 23, 17, 13, 10.5, 9.5, 9, 9], 'Rests cold')] }
const BEER = { Bitter: '#b5622a', 'Pale ale': '#e0a23c', Saison: '#ecc364', Stout: '#33211b', Lager: '#edcf74', Wheat: '#f0d58c' }, alcohol = q => (q.start - q.log.at(-1)) * 0.13125, DAYS = 14
// What a healthy ferment does: a slow day, a steep fall, a long tail.
const plan = (q, d) => q.goal + (q.start - q.goal) / (1 + Math.exp((d - 2.9) * 1.25)) * (1 + Math.exp(-2.9 * 1.25))
const advice = q => { const l = q.log, now = l.at(-1), d = l.length - 1, still = d > 2 && l[d - 1] - now < 0.6; return q.stage === 'Rests cold' ? ['good', d > 9 ? 'Clear. Ready to fill' : 'Leave it cold'] : now <= q.goal + 1 ? ['good', 'Done. Cool it down'] : still ? ['bad', 'Stuck. Warm it up'] : now > plan(q, d) + 9 ? ['warn', 'Slower than planned'] : Math.abs(q.temp - q.want) > 1.5 ? ['warn', 'Not at its temperature'] : ['muted', 'On its way'] }

function Vessel({ q, on, w, h }) {
  const L = 14, R = w - 14, top = 24, side = h - 74, tip = h - 24, mid = w / 2, fill = top + 26, cold = q && q.stage === 'Rests cold'
  return (
    <Draw w={w} h={h} label={q ? q.name : 'Empty tank'}>
      <Path d={`M${L + 14} ${side}V${h - 2}M${R - 14} ${side}V${h - 2}`} stroke="muted" strokeW={5} cap="butt" />
      <Path d={`M${L} ${top + 12}Q${mid} ${top - 14} ${R} ${top + 12}V${side}L${mid + 9} ${tip}H${mid - 9}L${L} ${side}Z`} fill="#fffaf2" stroke={on ? 'accent' : 'text'} strokeW={on ? 5 : 2.5} />
      {q && <Path d={`M${L + 4} ${fill}H${R - 4}V${side - 2}L${mid + 7} ${tip - 3}H${mid - 7}L${L + 4} ${side - 2}Z`} fill={BEER[q.style] ?? '#d9a441'} />}
      {q && !cold && <Path d={`M${L + 4} ${fill}q${(R - L - 8) / 8} -13 ${(R - L - 8) / 4} 0t${(R - L - 8) / 4} 0t${(R - L - 8) / 4} 0t${(R - L - 8) / 4} 0Z`} fill="#fff6dd" stroke="#e3d3ab" strokeW={1} />}
      <Rect x={mid - 5} y={6} w={10} h={12} fill="text" /><Rect x={mid - 14} y={tip} w={28} h={7} fill="text" />
      {q && <Rect x={mid - 27} y={side - 46} w={54} h={24} r={3} fill="#fffaf2" stroke="text" strokeW={1.5} />}
      {q && <Label x={mid} y={side - 34} anchor="center" base="middle" size={14} weight={600} color="text">{q.temp}°</Label>}
    </Draw>)
}

export default function BrewTanks() {
  const n = screen.narrow, brews = useRecords('./brews')
  const [pick, setPick] = useState(4)
  const [read, setRead] = useState('')
  const [fresh, setFresh] = useState({ name: '', style: 'Pale ale', start: '50' })
  const at = t => brews.find(q => q.tank === t), q = at(pick), tip = q && advice(q)
  const put = f => brews.put(q.id, f)
  const add = () => { const v = Number(read.replace(/^1[.,]0*/, '')); if (!read || !(v >= 0 && v <= 120)) { app.notify('Write the gravity, as in 1.014 or 14'); return } put({ log: [...q.log, v] }); setRead('') }
  const brew = () => { const v = Number(fresh.start); if (!fresh.name.trim() || !(v > 20 && v < 130)) { app.notify('A brew needs a name and a gravity between 21 and 129'); return } brews.add(b(pick, fresh.name.trim(), fresh.style, v, Math.round(v * 0.22), 19, 19, [v])); setFresh({ ...fresh, name: '' }) }
  const wide = n ? 118 : 162, high = n ? 190 : 270
  const curve = ({ w, h }) => {
    const L = 48, B = h - 26, top = Math.ceil(q.start / 20) * 20, X = d => L + d / DAYS * (w - L - 12), Y = v => B - v / top * (B - 12), shown = q.log.slice(0, DAYS + 1)
    return (<>
      {Array.from({ length: top / 20 + 1 }, (_, i) => i * 20).map(v => <Fragment key={v}><Line x1={L} x2={w} y1={Y(v)} y2={Y(v)} stroke="line" strokeW={1} /><Label x={L - 9} y={Y(v)} anchor="end" base="middle" size={13} color="muted">1.0{String(v).padStart(2, '0')}</Label></Fragment>)}
      {[0, 2, 4, 6, 8, 10, 12, 14].map(d => <Label key={d} x={X(d)} y={h - 5} anchor="center" size={13} color="muted">{d ? d : 'Day 0'}</Label>)}
      <Path d={Array.from({ length: 57 }, (_, i) => `${i ? 'L' : 'M'}${X(i / 4).toFixed(1)} ${Y(plan(q, i / 4)).toFixed(1)}`).join('')} stroke="muted" strokeW={1.6} dash={[4, 5]} /><Label x={X(DAYS)} y={Y(q.goal) - 9} anchor="end" size={13} color="muted">planned</Label>
      <Path d={shown.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join('')} stroke="accent" strokeW={3} />{shown.map((v, i) => <Circle key={i} cx={X(i)} cy={Y(v)} r={i === shown.length - 1 ? 6 : 3.5} fill="accent" />)}
      <Label x={X(shown.length - 1) + 11} y={Y(shown.at(-1)) - 8} size={15} weight={600} color="text">{q.log.at(-1)}</Label></>)
  }
  return (
    <Col w="fill" minH={screen.height} pad={n ? [0, 16] : [52, 36]} gap={n ? 18 : 28} justify="center">
      <Scroll dir="x" w="fill" pad={n ? [12, 0] : 0} gap={n ? 6 : 24}>
        {[1, 2, 3, 4, 5, 6].map(t => { const v = at(t), say = v && advice(v); return (
          <Col key={t} w={wide} align="center" gap={2} onPress={() => setPick(t)} label={v ? `Tank ${t}, ${v.name}` : `Tank ${t}, empty`}>
            <Vessel q={v} on={t === pick} w={wide} h={high} /><Text weight={600} lines={1} size={n ? 14 : 17}>{v ? v.name : `Tank ${t}`}</Text><Text size="sm" color={say ? say[0] : 'muted'} align="center" lines={2}>{say ? say[1] : 'Empty and clean'}</Text>
          </Col>) })}
      </Scroll>
      {q ? (
        <Row w="fill" gap={n ? 18 : 48} wrap={n} align="start" pad={n ? [12, 0] : 0}>
          <Col grow gap={8} minW={n ? 340 : 0}><Row w="fill" gap={12} align="baseline"><Text size={26} weight={600} grow lines={1}>{q.name}</Text><Text color="muted">{q.style}, {alcohol(q).toFixed(1)}% so far</Text></Row><Draw w="fill" h={n ? 220 : 250} label="Gravity day by day">{curve}</Draw></Col>
          <Col w={n ? '100%' : 320} gap={14}>
            <Text size={20} leading={1.3} color={tip[0] === 'muted' ? 'text' : tip[0]}>{tip[1]}.</Text>
            <Row w="fill" gap={8}><Input grow placeholder="Today, 1.014" value={read} onChange={setRead} onEnter={add} /><Button kind="primary" h={n ? 44 : 36} onPress={add}>Add reading</Button></Row>
            <Row w="fill"><Text grow>Hold at {q.want} °C</Text><Stepper value={q.temp} min={0} max={30} step={0.5} onChange={temp => put({ temp, want: Math.round(temp) })} /></Row>
            <Row gap={8} wrap>{q.stage === 'Ferments' ? <Button kind="outline" icon="snow" onPress={() => put({ stage: 'Rests cold', temp: 2, want: 2 })}>Cool down</Button> : <Button kind="outline" icon="flame" onPress={() => put({ stage: 'Ferments', temp: 18, want: 18 })}>Warm again</Button>}<Button kind="outline" icon="drop" onPress={() => { brews.remove(q.id); app.notify(`${q.name} is in the casks`) }}>Fill casks</Button></Row>
          </Col>
        </Row>
      ) : (
        <Row w="fill" gap={12} wrap={n} pad={n ? [12, 0] : 0} align="end"><Text size={26} weight={600} w={n ? '100%' : 260}>Brew into tank {pick}</Text><Input grow placeholder="Name of the beer" value={fresh.name} onChange={name => setFresh({ ...fresh, name })} /><Select value={fresh.style} options={Object.keys(BEER)} onChange={style => setFresh({ ...fresh, style })} /><Input w={110} type="number" label="Gravity at the start" value={fresh.start} onChange={start => setFresh({ ...fresh, start })} /><Button kind="primary" onPress={brew}>Start</Button></Row>)}
    </Col>
  )
}
