export const page = { title: 'Cord switchboard', icon: 'phone', about: 'A telephone exchange of the thirties: a lamp lights, you ask, you plug the cord. A simulation', style: {
  dark: true, colors: { bg: '#2a1710', surface: '#3a2117', raised: '#553224', line: '#7a5238', text: '#f7e6c4', muted: '#c9a981', accent: '#f0b03f', onAccent: '#241206', good: '#a9d08e', warn: '#f0b03f', bad: '#ff8a6a' },
  fonts: { body: 'serif', title: 'slab' }, sizes: { sm: 13, md: 16, lg: 19, xl: 24 }, radius: { control: 3, card: 3 } } }
const LINES = ['Bakery', 'Doctor Hale', 'Town Hall', 'Station', 'Hotel Crown', 'Chemist', 'Mrs Lind', 'School', 'Garage', 'Mill', 'Police', 'Post Office', 'Florist', 'Theatre', 'Dairy', 'Vicarage', 'Bank', 'Tailor', 'Harbour', 'Newspaper']
const CORDS = ['#d1452f', '#e7c14a', '#5fa777', '#6c9fd0', '#d98a4a', '#cfc6b4'], rnd = n => { const x = Math.sin(n * 39.1 + 3.4) * 43758.5453; return x - Math.floor(x) }
// call: from, to, since, and later cord and end. It waits, is asked, is through, is over.
const FIRST = { t: 40, seed: 9, done: 23, gone: 1, wait: 190, calls: [{ from: 1, to: 11, cord: 0, state: 'through', end: 75, since: 5 }, { from: 8, to: 18, cord: 2, state: 'through', end: 58, since: 12 }, { from: 15, to: 4, cord: 3, state: 'over', end: 38, since: 2 }, { from: 6, to: 13, cord: 1, state: 'asked', since: 31 }, { from: 10, to: 2, state: 'waits', since: 35 }] }
const step = busy => s => {
  const t = s.t + 1; let { seed, gone } = s, calls = s.calls.map(c => c.state === 'through' && t >= c.end ? { ...c, state: 'over' } : c)
  const lost = calls.filter(c => c.state === 'waits' && t - c.since > 45); gone += lost.length; calls = calls.filter(c => !lost.includes(c))
  if (rnd(t * 2.3) < busy) { const used = calls.flatMap(c => [c.from, c.to]), a = Math.floor(rnd(seed * 3.7) * 20), b = Math.floor(rnd(seed * 5.9 + 1) * 20); seed++; if (a !== b && !used.includes(a) && !used.includes(b)) calls = [...calls, { from: a, to: b, state: 'waits', since: t }] }
  return { ...s, t, seed, gone, calls }
}

export default function CordSwitchboard() {
  const n = screen.narrow, cols = n ? 4 : 5, rows = 20 / cols
  const [s, setS] = useState(FIRST)
  const [busy, setBusy] = useState(0.12)
  useInterval(() => setS(step(busy)), 1000)
  const asked = s.calls.find(c => c.state === 'asked'), waits = s.calls.filter(c => c.state === 'waits'), over = s.calls.filter(c => c.state === 'over'), put = (c, x, more) => setS(v => ({ ...v, ...more, calls: v.calls.map(q => q === c ? { ...q, ...x } : q) }))
  const pull = c => setS(v => ({ ...v, calls: v.calls.filter(q => q !== c), done: v.done + (c.state === 'over' ? 1 : 0) }))
  const touch = i => {
    const c = s.calls.find(q => q.from === i || q.to === i && q.state !== 'waits' && q.state !== 'asked')
    if (asked && i === asked.to) return put(asked, { state: 'through', end: s.t + 18 + Math.floor(rnd(s.t) * 40) }, { wait: s.wait + s.t - asked.since })
    if (c?.state === 'over') return pull(c)
    if (c?.state === 'through') return app.notify(`${LINES[c.from]} and ${LINES[c.to]} are still talking.`)
    if (asked && i === asked.from) return put(asked, { state: 'waits', cord: undefined })
    if (c?.state === 'waits') { if (asked) return app.notify(`First give ${LINES[asked.from]} the ${LINES[asked.to]}.`); const cord = CORDS.findIndex((_, k) => !s.calls.some(q => q.cord === k)); return cord < 0 ? app.notify('No cord is free. Pull one whose call is over.') : put(c, { state: 'asked', cord }) }
    if (asked) app.notify(`That is ${LINES[i]}. ${LINES[asked.from]} asked for ${LINES[asked.to]}.`)
  }
  const say = asked ? `“${LINES[asked.to]}, please.”` : waits.length ? `${LINES[waits[0].from]} is calling.` : over.length ? `${LINES[over[0].from]} has rung off.` : 'Every line is served.'
  const help = asked ? `${LINES[asked.from]} is on the line. Plug the cord in at ${LINES[asked.to]}.` : waits.length ? 'Press the jack under the bright lamp to answer.' : over.length ? 'Press its jack to pull the cord.' : 'Wait for a lamp.'
  const H = n ? 540 : Math.max(620, screen.height - 60)
  const board = ({ w, h }) => {
    const desk = h - (n ? 74 : 96), cw = w / cols, rh = desk / rows, P = i => [(i % cols) * cw + cw / 2, Math.floor(i / cols) * rh + rh * 0.47], cx = k => w * (0.14 + k * 0.144), R = n ? 13 : 17
    return (<><Rect x={0} y={0} w={w} h={desk} r={4} fill="#4a2b1d" />{Array.from({ length: rows - 1 }, (_, i) => <Line key={i} x1={8} x2={w - 8} y1={(i + 1) * rh} y2={(i + 1) * rh} stroke="#331b11" strokeW={2} />)}
      <Path d={`M0 ${desk}H${w}V${h}H0Z`} fill="#6e4530" /><Line x1={0} x2={w} y1={desk} y2={desk} stroke="#8d5d42" strokeW={3} />
      {LINES.map((name, i) => { const [x, y] = P(i), c = s.calls.find(q => q.from === i || q.to === i), lit = c?.state === 'waits' && c.from === i, end = c?.state === 'over', here = c && c.state !== 'waits' && !(c.state === 'asked' && c.to === i), want = asked?.to === i; return (
        <Fragment key={name}>{lit && <Circle cx={x} cy={y - R - 15} r={13} fill="#ffcf5a" opacity={0.3} />}<Circle cx={x} cy={y - R - 15} r={6} fill={lit ? '#ffdf80' : end ? 'bad' : '#2a1710'} stroke="#c79a4c" strokeW={1.5} /><Circle cx={x} cy={y} r={R} fill="#c79a4c" /><Circle cx={x} cy={y} r={R - 5} fill={here ? CORDS[c.cord] : '#160b06'} />{want && <Circle cx={x} cy={y} r={R + 6} stroke="accent" strokeW={2} dash={[4, 4]} />}
          <Rect x={x - cw / 2 + (n ? 3 : 12)} y={y + R + 9} w={cw - (n ? 6 : 24)} h={n ? 20 : 24} r={2} fill="#efe0bd" /><Label x={x} y={y + R + (n ? 19.5 : 21.5)} anchor="center" base="middle" size={n ? 12 : 14} weight={lit || want ? 700 : 400} color="#2a1710">{name}</Label></Fragment>) })}
      {CORDS.map((ink, k) => { const c = s.calls.find(q => q.cord === k), x = cx(k), y = desk + (h - desk) * 0.5; if (!c) return <Fragment key={k}><Rect x={x - 5} y={y - 22} w={10} h={26} r={3} fill="#c79a4c" /><Rect x={x - 7} y={y} w={14} h={22} r={3} fill={ink} /></Fragment>; const [ax, ay] = P(c.from), drop = (to, sag) => { const b = Math.abs(ax - to[0]) < 20 ? cw * 0.28 : 0; return `M${ax} ${ay}C${ax + b} ${ay + sag} ${to[0] + b} ${to[1] + sag} ${to[0]} ${to[1]}` }, d = c.state === 'asked' ? drop([x, y - 18], 60) : drop(P(c.to), 70 + Math.abs(ax - P(c.to)[0]) * 0.25)
        return <Fragment key={k}><Path d={d} stroke="#160b06" strokeW={n ? 7 : 10} opacity={0.45} /><Path d={d} stroke={ink} strokeW={n ? 4.5 : 6.5} opacity={c.state === 'over' ? 0.6 : 1} /><Circle cx={x} cy={y + 6} r={9} fill="#2a1710" />{c.state === 'asked' && <Rect x={x - 5} y={y - 26} w={10} h={24} r={3} fill="#c79a4c" />}</Fragment> })}</>)
  }
  const press = e => { const desk = e.h - (n ? 74 : 96); if (e.y < desk) touch(Math.min(19, Math.floor(e.y / desk * rows) * cols + Math.floor(e.x / e.w * cols))) }
  return (
    <Row w="fill" minH={screen.height} wrap={n} align="center" gap={n ? 16 : 48} pad={n ? 12 : [36, 30]}>
      <Col w={n ? '100%' : 300} gap={n ? 8 : 20}>
        <Text font="slab" size={n ? 28 : 42} weight={600} leading={1.15} color={asked ? 'accent' : 'text'}>{say}</Text><Text size="lg" leading={1.45} color="muted">{help}</Text>
        {!n && <Col w="fill" gap={0}>{s.calls.filter(c => c.cord !== undefined).map(c => <Row key={c.from} w="fill" h={44} gap={10} border="line" borders="b"><Col w={10} h={10} radius={5} bg={CORDS[c.cord]} /><Text grow lines={1}>{LINES[c.from]}{c.state === 'asked' ? '' : ` to ${LINES[c.to]}`}</Text>{c.state === 'over' ? <Button size="sm" onPress={() => pull(c)}>Pull</Button> : <Text color="muted">{c.state === 'asked' ? 'asks' : 'talking'}</Text>}</Row>)}</Col>}
        <Text color="muted" leading={1.45}>{s.done} calls served, {Math.round(s.wait / Math.max(1, s.done))} seconds to connect on average, {s.gone} rang off unanswered.</Text>
        <Choice value={busy} options={[{ value: 0.06, label: 'Sunday' }, { value: 0.12, label: 'Weekday' }, { value: 0.25, label: 'Fair' }]} onChange={setBusy} />
      </Col>
      <Draw grow={!n} w={n ? '100%' : undefined} h={H} label="The switchboard. Press a jack" cursor="pointer" onPress={press}>{board}</Draw>
    </Row>
  )
}
