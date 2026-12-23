export const page = { title: 'Start line', icon: 'anchor', about: 'Flags and minutes before a sailing start', style: {
  dark: false, colors: { bg: '#f8f9fb', surface: '#ffffff', raised: '#e3e9f1', line: '#b9c5d4', text: '#081a33', muted: '#52647c', accent: '#0a3d91', onAccent: '#ffffff', bad: '#d3202a' },
  fonts: { body: 'geo', title: 'geo' }, sizes: { md: 16 }, radius: { control: 4, card: 4 } } }
// Seconds before the start, what happens, what flies after it
const ACTS = [[300, 'Warning', 'Class flag up'], [240, 'Preparatory', 'P flag up'], [60, 'One minute', 'P flag down'], [0, 'Start', 'Class flag down']]
const mm = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

function Flags({ w, h, left, recall }) {
  const small = w < 420, pole = w * 0.5, fw = Math.min(w * 0.36, 230), fh = fw * 0.66, top = 24, low = h - fh - 46
  const cls = left <= 300 && left > 0, prep = left <= 240 && left > 60, y1 = cls ? top : low, y2 = prep ? top : low
  return (
    <Draw w={w} h={h} label="Signal mast">
      <Path d={`M0 ${h - 24}q${w / 8} -14 ${w / 4} 0t${w / 4} 0t${w / 4} 0t${w / 4} 0V${h}H0Z`} fill="accent" />
      <Path d={`M0 ${h - 10}q${w / 8} -12 ${w / 4} 0t${w / 4} 0t${w / 4} 0t${w / 4} 0V${h}H0Z`} fill="#072a66" />
      <Line x1={pole} x2={pole} y1={10} y2={h - 18} stroke="text" strokeW={6} /><Line x1={pole - fw - 22} x2={pole + fw + 22} y1={top - 8} y2={top - 8} stroke="text" strokeW={4} />
      <Circle cx={pole} cy={10} r={7} fill="text" />
      {[pole - fw / 2 - 12, pole + fw / 2 + 12].map(x => <Line key={x} x1={x} x2={x} y1={top - 8} y2={h - 30} stroke="line" strokeW={1.5} />)}
      {recall
        ? <><Path d={`M${pole + 12} ${top}h${fw}v${fh}h${-fw}Z`} fill="#ffffff" stroke="line" strokeW={1} /><Path d={`M${pole + 12 + fw * 0.4} ${top}h${fw * 0.2}v${fh * 0.38}h${fw * 0.4}v${fh * 0.24}h${-fw * 0.4}v${fh * 0.38}h${-fw * 0.2}v${-fh * 0.38}h${-fw * 0.4}v${-fh * 0.24}h${fw * 0.4}Z`} fill="#1f56c3" /></>
        : <>
          <Rect x={pole - fw - 12} y={y1} w={fw} h={fh} fill="#ffffff" stroke="line" strokeW={1} opacity={cls ? 1 : 0.5} motion="smooth" /><Circle cx={pole - fw / 2 - 12} cy={y1 + fh / 2} r={fh * 0.3} fill="bad" opacity={cls ? 1 : 0.5} motion="smooth" />
          <Rect x={pole + 12} y={y2} w={fw} h={fh} fill="#1f56c3" opacity={prep ? 1 : 0.4} motion="smooth" /><Rect x={pole + 12 + fw * 0.3} y={y2 + fh * 0.28} w={fw * 0.4} h={fh * 0.44} fill="#ffffff" opacity={prep ? 1 : 0.4} motion="smooth" />
        </>}
    </Draw>
  )
}

export default function StartLine() {
  const [zero, setZero] = useSaved('zero', null)
  const [ocs, setOcs] = useState('')
  const [early, setEarly] = useSaved('early', [])
  const [past, setPast] = useSaved('past', [{ at: '18:05', race: 1, early: ['GBR 214'] }])
  const [recall, setRecall] = useState(false)
  useNow(zero ? 200 : 60000)
  const small = screen.narrow, raw = zero ? Math.ceil((zero - now()) / 1000) : 330, on = zero !== null, gone = raw <= 0, left = Math.max(0, raw), next = ACTS.find(a => a[0] < raw) ?? ACTS[3], soon = on && !gone && (raw <= 10 || raw - next[0] <= 5)
  const begin = s => { setZero(now() + s * 1000); setRecall(false); setEarly([]) }
  const sync = () => setZero(now() + Math.round(left / 60) * 60000), stamp = () => { const d = new Date(now()); return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}` }
  const finish = () => { if (!recall) setPast([{ at: stamp(), race: (past[0]?.race ?? 0) + 1, early }, ...past].slice(0, 12)); setZero(null); setRecall(false); setEarly([]) }
  const call = () => { if (ocs.trim() && !early.includes(ocs.trim().toUpperCase())) setEarly([...early, ocs.trim().toUpperCase()]); setOcs('') }
  useKey('space', () => (on ? !gone && sync() : begin(330)))
  const words = (
    <Col grow={!small} gap={small ? 14 : 26}>
      <Col gap={0}>
        <Text size="lg" color={soon ? 'bad' : 'muted'}>{recall ? 'General recall. Everyone back.' : gone && on ? 'They are away' : on ? `${next[1]} in ${raw - next[0]} s` : 'Ready when you are'}</Text>
        <Text size={small ? 128 : 236} weight={700} leading={0.95} track={small ? -5 : -10} color={soon ? 'bad' : 'text'}>{gone ? `+${mm(-raw)}` : mm(left)}</Text>
      </Col>
      {!on ? <Row gap={8} w="fill" wrap><Button size="lg" kind="primary" icon="play" onPress={() => begin(330)}>Start from 5:30</Button><Button size="lg" onPress={() => begin(180)}>Three minutes</Button></Row>
        : gone ? <Row gap={8} w="fill" wrap><Button size="lg" kind="primary" onPress={finish}>{recall ? 'Line up again' : 'Race is on'}</Button>{!recall && <Button size="lg" onPress={() => setRecall(true)}>General recall</Button>}</Row>
          : <Row gap={8} w="fill" wrap><Button size="lg" kind="primary" onPress={sync}>To the minute</Button><Button size="lg" label="One second less" onPress={() => setZero(zero - 1000)}>−1 s</Button><Button size="lg" label="One second more" onPress={() => setZero(zero + 1000)}>+1 s</Button><Button size="lg" kind="quiet" onPress={() => setZero(null)}>Postpone</Button></Row>}
      <Col gap={0} maxW={560}>
        {ACTS.map(([t, what, flag]) => { const done = on && raw <= t, now1 = on && !gone && next[0] === t; return <Row key={t} w="fill" h={small ? 42 : 46} gap={14} border="line" borders="t"><Text w={50} weight={700} color={now1 ? 'accent' : 'text'}>{t ? mm(t) : '0:00'}</Text><Text grow weight={now1 ? 700 : 400} color={done ? 'muted' : 'text'}>{what}</Text><Text color="muted">{flag}</Text><Icon name={done ? 'check' : 'flag'} size={16} color={done ? 'accent' : 'line'} /></Row> })}
      </Col>
      {on && raw <= 5 && !recall
        ? <Col gap={8} maxW={560}><Row w="fill" gap={8}><Input grow placeholder="Sail number over early" value={ocs} onChange={setOcs} onEnter={call} /><Button onPress={call}>Over early</Button></Row>{early.length > 0 && <Row w="fill" gap={6} wrap>{early.map(e => <Button key={e} size="sm" kind="danger" iconEnd="check" onPress={() => setEarly(early.filter(x => x !== e))}>{e}</Button>)}</Row>}</Col>
        : <Text color="muted">{past.length ? `Race ${past[0].race} started at ${past[0].at}${past[0].early.length ? `, ${past[0].early.join(', ')} over early` : ', all clear'}.` : 'No starts yet today.'}</Text>}
    </Col>
  )
  return small ? <Col gap={10} pad={[16, 18]}>{words}<Flags w={screen.width - 32} h={250} left={raw} recall={recall} /></Col>
    : <Row w="fill" minH={screen.height} align="center" gap={40} pad={[56, 36]}>{words}<Flags w={500} h={640} left={raw} recall={recall} /></Row>
}
