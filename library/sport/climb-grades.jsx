export const page = { title: 'Grades', icon: 'mountain', about: 'One climb in every country’s numbers', style: {
  dark: false, colors: { bg: '#dfe6e4', surface: '#f2f5f4', raised: '#cbd6d3', line: '#a3b3af', text: '#13211f', muted: '#4b5f5b', accent: '#0d6b62', onAccent: '#ffffff' },
  fonts: { body: 'sans', title: 'geo' }, radius: { control: 8, card: 0 } } }
const ROUTE = { names: ['French', 'American', 'UIAA', 'British'], rows: `4a 5.5 IV+ S/4a|4b 5.6 V- HS/4b|4c 5.7 V VS/4c|5a 5.8 V+ HVS/5a|5b 5.9 VI- HVS/5a|5c 5.10a VI E1/5b|6a 5.10b VI+ E1/5b|6a+ 5.10c VII- E2/5b|6b 5.10d VII E2/5c|6b+ 5.11a VII+ E3/5c|6c 5.11b VIII- E3/6a|6c+ 5.11d VIII E4/6a|7a 5.12a VIII+ E4/6b|7a+ 5.12b VIII+ E5/6b|7b 5.12c IX- E5/6b|7b+ 5.12d IX E6/6b|7c 5.13a IX E6/6c|7c+ 5.13b IX+ E7/6c|8a 5.13c X- E8/6c|8a+ 5.13d X E8/7a|8b 5.14a X+ E9/7a|8b+ 5.14b X+ E10/7a|8c 5.14c XI- E11/7b|8c+ 5.14d XI E11/7b|9a 5.15a XI+ E12/7b`.split('|').map(r => r.split(' ')) }
const BOULDER = { names: ['Font', 'V scale', 'Dankyu'], rows: `4 V0 7-kyu|5 V1 6-kyu|5+ V2 5-kyu|6A V3 4-kyu|6A+ V3 3-kyu|6B V4 3-kyu|6B+ V4 2-kyu|6C V5 2-kyu|6C+ V5 1-kyu|7A V6 1-kyu|7A+ V7 1-dan|7B V8 1-dan|7B+ V8 2-dan|7C V9 2-dan|7C+ V10 3-dan|8A V11 3-dan|8A+ V12 4-dan|8B V13 4-dan|8B+ V14 5-dan|8C V15 5-dan|8C+ V16 6-dan`.split('|').map(r => r.split(' ')) }
const EFFORT = ['First steps', 'Steady', 'Club climber', 'Strong', 'Expert', 'World class']

function Wall({ rows, at, best, h, onAt }) {
  const pick = e => onAt(Math.max(0, Math.min(rows.length - 1, rows.length - 1 - Math.floor(e.y / e.h * rows.length))))
  return (
    <Draw w="fill" h={h} label="Slide to a grade" cursor="ns-resize" onPress={pick} onDrag={pick}>{({ w }) => {
      const n = rows.length, y = i => h - (i + 0.5) * h / n, side = i => w * (0.62 - 0.4 * i / n + 0.05 * Math.sin(i * 2.4) + 0.03 * Math.cos(i * 5.1))
      const edge = Array.from({ length: n + 2 }, (_, i) => `${side(i - 1).toFixed(1)} ${y(i - 1).toFixed(1)}`)
      return <>
        <Path d={`M${w} ${h}L${side(-1)} ${h}L${edge.join('L')}L${side(n)} 0L${w} 0Z`} fill={{ from: '#5d7a75', to: '#28403c', angle: 200 }} />
        <Path d={`M${w} ${h}L${w * 0.86} ${h}L${edge.map((_, i) => `${(side(i - 1) + w * (0.16 + 0.05 * Math.cos(i * 1.7))).toFixed(1)} ${y(i - 1).toFixed(1)}`).join('L')}L${w} 0Z`} fill="#1d312e" opacity={0.45} />
        <Path d={Array.from({ length: at + 1 }, (_, i) => `${i ? 'L' : 'M'}${side(i).toFixed(1)} ${y(i).toFixed(1)}`).join('')} stroke="#ff7b3a" strokeW={4} />
        {rows.map((r, i) => <Fragment key={i}><Line x1={side(i) - 26} x2={side(i) - 12} y1={y(i)} y2={y(i)} stroke={i === at ? 'text' : 'line'} strokeW={i === at ? 3 : 1.5} />
          {(i % 2 === 0 || i === at) && Math.abs(i - at) !== 1 && <Label x={side(i) - 34} y={y(i)} anchor="end" base="middle" size={i === at ? 16 : 12} weight={i === at ? 700 : 400} color={i === at ? 'text' : 'muted'}>{r[0]}</Label>}</Fragment>)}
        {best !== undefined && best < n && <><Line x1={side(best)} x2={side(best) + 44} y1={y(best)} y2={y(best)} stroke="#ffffff" strokeW={1.5} dash={[3, 4]} /><Label x={side(best) + 50} y={y(best)} base="middle" size={13} weight={600} color="#ffffff">Your best</Label></>}
        <Circle cx={side(at)} cy={y(at)} r={9} fill="#ff7b3a" stroke="#ffffff" strokeW={3} />
      </>
    }}</Draw>
  )
}

export default function Grades() {
  const [kind, setKind] = useSaved('kind', 'Routes')
  const [at, setAt] = useSaved('at', { Routes: 12, Boulders: 9 })
  const [best, setBest] = useSaved('best', { Routes: 9, Boulders: 6 })
  const { names, rows } = kind === 'Routes' ? ROUTE : BOULDER, i = at[kind], row = rows[i], small = screen.narrow, d = i - best[kind]
  const move = v => setAt({ ...at, [kind]: Math.max(0, Math.min(rows.length - 1, v)) })
  useKey('up', () => move(i + 1)); useKey('down', () => move(i - 1))
  const wall = <Wall rows={rows} at={i} best={best[kind]} h={small ? 400 : screen.height} onAt={move} />
  const words = (
    <Col grow={!small} gap={small ? 18 : 30} pad={small ? 18 : [64, 0, 0, 72]} justify="center" h={small ? undefined : screen.height}>
      <Choice value={kind} options={['Routes', 'Boulders']} onChange={setKind} />
      <Col gap={0}><Text font="title" size={small ? 96 : 190} weight={600} leading={0.95} track={-4}>{row[0]}</Text><Text size="lg" color="muted">{`${EFFORT[Math.floor(i / rows.length * 6)]}. ${d === 0 ? 'Your best so far.' : d > 0 ? `${d} above your best.` : `${-d} below your best.`}`}</Text></Col>
      <Col gap={0} maxW={460}>{names.slice(1).map((n, k) => <Row key={n} w="fill" h={small ? 50 : 60} border="line" borders="t"><Text grow color="muted">{n}</Text><Text font="title" size={small ? 24 : 32} weight={600}>{row[k + 1].replace('/', ' ')}</Text></Row>)}</Col>
      <Row gap={8}><Button icon="minus" label="Easier" onPress={() => move(i - 1)} /><Button icon="plus" label="Harder" onPress={() => move(i + 1)} /><Button kind="primary" off={d === 0} onPress={() => setBest({ ...best, [kind]: i })}>I climbed this</Button></Row>
    </Col>
  )
  return small ? <Col gap={0}>{words}{wall}</Col> : <Row w="fill" align="start" gap={0}>{words}<Col w={560}>{wall}</Col></Row>
}
