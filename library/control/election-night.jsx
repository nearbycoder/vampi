export const page = { title: 'Election night', icon: 'flag', about: 'Sixty-one seats come in one by one. A made-up country', style: {
  dark: false, colors: { bg: '#f4f3ef', surface: '#ffffff', raised: '#e6e4dd', line: '#cbc8be', text: '#151515', muted: '#64625b', accent: '#151515', onAccent: '#f4f3ef', good: '#2d6a43', warn: '#9a5b00', bad: '#c02a1d' },
  fonts: { body: 'grotesk', title: 'black' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 22, title: 34, hero: 90 }, radius: { control: 4, card: 4 } } }
const PARTIES = [['Union', '#d63b2f', 36], ['Coast', '#1d57b8', 33], ['Green Field', '#2f8a4e', 19], ['Reform', '#e8a71e', 12]], NEED = 31
const ROWS = [[3, 4], [2, 6], [1, 7], [1, 8], [0, 8], [1, 7], [1, 8], [2, 6], [2, 4], [3, 3]], rnd = (a, b) => { const x = Math.sin(a * 91.3 + b * 47.7 + 2) * 43758.5453; return x - Math.floor(x) }
const PLACES = ['Ash', 'Bram', 'Carr', 'Dun', 'East', 'Fen', 'Gar', 'Hol', 'Ing', 'Kel', 'Lang', 'Mor', 'Nor'], ENDS = ['ford', 'wick', 'mouth', 'field', 'ley']
// Votes four years ago in percent: the coast party is strong at the edges, the greens in the middle, the union in the north.
const SEATS = ROWS.flatMap(([from, len], r) => Array.from({ length: len }, (_, i) => ({ x: from + i + (r % 2) * 0.5, r }))).map((s, i) => { const edge = Math.hypot(s.x - 4.4, (s.r - 4.5) * 0.9), raw = [38 - s.r * 1.6 + rnd(i, 1) * 16, 18 + edge * 4.2 + rnd(i, 2) * 14, 30 - edge * 3.6 + rnd(i, 3) * 13, 8 + s.r * 1.2 + rnd(i, 4) * 9], sum = raw.reduce((a, v) => a + v, 0); return { ...s, id: i, name: PLACES[i % 13] + ENDS[Math.floor(i / 13)], was: raw.map(v => v / sum * 100), order: rnd(i, 9), votes: 41000 + Math.round(rnd(i, 7) * 26000) } })
const ORDER = [...SEATS].sort((a, b) => a.order - b.order).map(s => s.id), TREND = [-4.5, 2.5, 3.2, -1.2]
const shift = (v, by) => { const l = v.map((x, i) => Math.max(1, x + by[i])), sum = l.reduce((a, b) => a + b, 0); return l.map(x => x / sum * 100) }
const real = i => shift(SEATS[i].was, TREND.map((t, p) => t + (rnd(i, 20 + p) - 0.5) * 7)), lead = v => v.indexOf(Math.max(...v)), ahead = v => { const l = [...v].sort((a, b) => b - a); return Math.max(1, Math.round(l[0] - l[1])) }

export default function ElectionNight() {
  const n = screen.narrow
  const [count, setCount] = useState(26)
  const [run, setRun] = useState(true)
  const [pick, setPick] = useState(ORDER[25])
  const [own, setOwn] = useState({}) // seats called by hand
  const [follow, setFollow] = useState(true)
  useInterval(() => { if (count >= 61) { setRun(false); return } if (follow) setPick(ORDER[count]); setCount(count + 1) }, run ? 2600 : null)
  const inNow = ORDER.slice(0, count), result = i => inNow.includes(i) ? real(i) : null
  const swing = PARTIES.map((_, p) => inNow.length ? inNow.reduce((a, i) => a + real(i)[p] - SEATS[i].was[p], 0) / inNow.length : 0)
  const guess = i => shift(SEATS[i].was, swing), winner = i => own[i] !== undefined ? own[i] : result(i) ? lead(real(i)) : null
  const won = PARTIES.map((_, p) => SEATS.filter(s => winner(s.id) === p).length), likely = PARTIES.map((_, p) => SEATS.filter(s => (winner(s.id) ?? lead(guess(s.id))) === p).length), before = PARTIES.map((_, p) => SEATS.filter(s => lead(s.was) === p).length)
  const first = lead(likely), s = SEATS[pick], shown = result(pick) ?? guess(pick), sure = !!result(pick)
  const map = ({ w, h }) => { const R = Math.min(w / 17.6, h / 15.6), W = R * 1.732, left = (w - 9.5 * W) / 2; return SEATS.map(q => { const x = left + (q.x + 0.5) * W, y = R + 6 + q.r * R * 1.5, p = winner(q.id), g = lead(guess(q.id)), on = q.id === pick; return (
    <Fragment key={q.id}><Poly closed points={Array.from({ length: 6 }, (_, k) => [x + Math.cos((k * 60 - 90) * Math.PI / 180) * (R - 1.5), y + Math.sin((k * 60 - 90) * Math.PI / 180) * (R - 1.5)])} fill={p === null ? 'raised' : PARTIES[p][1]} stroke={on ? 'text' : p === null ? PARTIES[g][1] : 'bg'} strokeW={on ? 4 : p === null ? 1.6 : 1} onPress={() => { setPick(q.id); setFollow(false) }} motion="smooth" />
      {!n && p !== null && <Label x={x} y={y} anchor="center" base="middle" size={13} weight={600} color={p === 3 ? '#151515' : '#ffffff'}>{ahead(result(q.id) ?? guess(q.id))}</Label>}</Fragment>) }) }
  // Seats of the chamber, taken from the left: a dot for each, filled when it is certain.
  const house = ({ w, h }) => { const rings = [0.5, 0.66, 0.82, 0.98], per = [11, 14, 17, 19], R = Math.min(w / 2 - 10, h - 16), dots = rings.flatMap((r, k) => Array.from({ length: per[k] }, (_, i) => { const a = Math.PI * (1 - i / (per[k] - 1)); return { a, x: w / 2 + Math.cos(a) * r * R, y: h - 12 - Math.sin(a) * r * R } })).sort((p, q) => q.a - p.a); const row = [0, 2, 3, 1].flatMap(p => Array.from({ length: likely[p] }, (_, i) => ({ p, sure: i < won[p] }))); return (<>
    {dots.map((d, i) => row[i] && <Circle key={i} cx={d.x} cy={d.y} r={R * 0.062} fill={row[i].sure ? PARTIES[row[i].p][1] : 'bg'} stroke={PARTIES[row[i].p][1]} strokeW={2} motion="smooth" />)}
    <Line x1={w / 2} x2={w / 2} y1={h - 12 - R * 1.06} y2={h - 12 - R * 0.42} stroke="text" strokeW={1.5} dash={[3, 4]} /><Label x={w / 2} y={h - 12 - R * 0.1} anchor="center" size={13} color="muted">{NEED} to govern</Label></>) }
  return (
    <Col w="fill" minH={screen.height} pad={n ? 14 : [44, 28]} gap={n ? 16 : 20} justify="center">
      <Row w="fill" wrap={n} gap={12} align="end"><Text grow minW={280} font="black" size={n ? 30 : 46} leading={1.02} track={-1}>{count === 0 ? 'The polls have closed' : likely[first] >= NEED ? `${PARTIES[first][0]} heads for a majority` : `No majority. ${PARTIES[first][0]} leads with ${likely[first]}`}</Text><Row gap={10}><Text size={18}>{count} of 61</Text><Button kind="primary" icon={run ? 'pause' : 'play'} label={run ? 'Hold the count' : 'Go on counting'} onPress={() => { if (count >= 61) { setCount(0); setOwn({}) } setRun(!run) }} /></Row></Row>
      <Row w="fill" gap={n ? 20 : 44} wrap={n} align="start">
        <Col w={n ? '100%' : 440} gap={6}><Draw w="fill" h={n ? 340 : 440} label="The country, one cell for each seat">{map}</Draw><Text size="sm" color="muted">The figure is the lead in points. Grey seats still count; their outline is who should win if the swing holds.</Text></Col>
        <Col grow gap={18} minW={n ? 340 : 0}>
          <Row w="fill" gap={n ? 0 : 24} wrap={n} align="center"><Draw w={n ? 340 : 320} h={n ? 180 : 176} label="The chamber">{house}</Draw>
            <Col grow gap={0} minW={n ? 340 : 0}>{PARTIES.map(([name, ink], p) => <Row key={name} w="fill" h={36} gap={10} border="line" borders="b"><Col w={12} h={12} bg={ink} /><Text grow lines={1} weight={p === first ? 700 : 400}>{name}</Text><Text size={20} weight={700} w={30} align="end">{won[p]}</Text><Text w={62} align="end" size="sm" color="muted">was {before[p]}</Text></Row>)}</Col></Row>
          <Col w="fill" bg="surface" pad={n ? 14 : 18} gap={10}>
            <Row w="fill"><Text grow size={22} weight={700}>{s.name}</Text><Text color="muted" size="sm">{own[pick] !== undefined ? 'called by you' : sure ? `${s.votes.toLocaleString('en-US')} votes` : 'not in, a guess'}</Text></Row>
            <Draw w="fill" h={132} label={`${s.name}: votes now and four years ago`}>{({ w }) => { const L = 92, X = v => L + v / 60 * (w - L - 44); return PARTIES.map(([name, ink], p) => { const y = p * 33 + 5; return <Fragment key={name}><Label x={0} y={y + 12} base="middle" size={14} color="text">{name}</Label><Rect x={L} y={y} w={X(shown[p]) - L} h={16} fill={ink} opacity={sure ? 1 : 0.45} motion="smooth" /><Rect x={L} y={y + 18} w={X(s.was[p]) - L} h={5} fill="line" /><Label x={X(Math.max(shown[p], s.was[p])) + 8} y={y + 10} base="middle" size={14} weight={600} color="text">{shown[p].toFixed(0)}%</Label></Fragment> }) }}</Draw>
            <Row w="fill" gap={6} wrap><Text size="sm" color="muted" minW={74}>Call it for</Text>{PARTIES.map(([name], p) => <Button key={name} size="sm" kind={own[pick] === p ? 'primary' : 'outline'} onPress={() => { const o = { ...own }; if (o[pick] === p) delete o[pick]; else o[pick] = p; setOwn(o) }}>{name.split(' ')[0]}</Button>)}</Row>
          </Col>
          <Row w="fill" gap={12} wrap><Text grow size="sm" minW={200} color="muted">Swing so far: {PARTIES.map(([name], p) => `${name.split(' ')[0]} ${swing[p] >= 0 ? '+' : '−'}${Math.abs(swing[p]).toFixed(1)}`).join(', ')}</Text><Switch checked={follow} onChange={setFollow}>Follow the count</Switch></Row>
        </Col>
      </Row>
    </Col>
  )
}
