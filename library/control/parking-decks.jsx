export const page = { title: 'Parking decks', icon: 'car', about: 'Five decks of a car park: see each bay, close a row, send the next cars where there is room. A simulation', style: {
  dark: false, colors: { bg: '#ffd400', surface: '#ffe04a', raised: '#f2c400', line: '#141414', text: '#141414', muted: '#4a4100', accent: '#141414', onAccent: '#ffd400', good: '#141414', warn: '#141414', bad: '#b3120a' },
  fonts: { body: 'sans', title: 'black' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 24, title: 36, hero: 96 }, radius: { control: 0, card: 0 } } }
const BAYS = 48, DECKS = [4, 3, 2, 1, 0], rnd = n => { const x = Math.sin(n * 91.7 + 4.1) * 43758.5453; return x - Math.floor(x) }, TONES = ['#141414', '#5b5b5b', '#8c1d14', '#1d3f6e', '#ffffff', '#2f5a3b']
// A bay holds 0 or the paint of its car. The first six bays of the ground deck are for wheelchairs.
const seed = [[0.93], [0.88], [0.6], [0.3], [0.1]].map(([full], d) => Array.from({ length: BAYS }, (_, i) => rnd(d * 60 + i) < full * (d === 0 && i < 6 ? 0.5 : 1) ? 1 + Math.floor(rnd(d * 77 + i + 9) * 6) : 0))
const FIRST = { t: 0, decks: seed, shut: [], send: -1, queue: 2, came: 214, left: 96, walk: 0, last: null }
const step = busy => s => {
  const t = s.t + 1, decks = s.decks.map(d => [...d]); let { queue, came, left, walk, last } = s
  if (rnd(t * 1.7) < busy) queue++
  if (rnd(t * 2.9 + 3) < 0.3) { const d = Math.floor(rnd(t * 5.3) * 5), i = Math.floor(rnd(t * 7.1) * BAYS); if (decks[d][i]) { decks[d][i] = 0; left++; last = { d, i, out: true } } }
  if (queue && t % 2 === 0) { const order = s.send < 0 ? [0, 1, 2, 3, 4] : [s.send, 0, 1, 2, 3, 4]; for (const d of order) { const i = decks[d].findIndex((c, k) => !c && !(d === 0 && k < 6) && !s.shut.includes(`${d}-${Math.floor(k / 12)}`)); if (i >= 0) { decks[d][i] = 1 + Math.floor(rnd(t * 3.3) * 6); queue--; came++; walk += d; last = { d, i }; break } } }
  return { ...s, t, decks, queue, came, left, walk, last }
}

export default function ParkingDecks() {
  const n = screen.narrow
  const [s, setS] = useState(FIRST)
  const [busy, setBusy] = useState(0.45)
  useInterval(() => setS(step(busy)), 700)
  const free = d => s.decks[d].filter((c, i) => !c && !s.shut.includes(`${d}-${Math.floor(i / 12)}`)).length, all = DECKS.reduce((a, d) => a + free(d), 0), best = [0, 1, 2, 3, 4].find(d => free(d) > 6) ?? DECKS.reduce((a, d) => free(d) > free(a) ? d : a, 0)
  const say = all === 0 ? 'Full. Put the sign out.' : s.queue > 6 ? `${s.queue} cars wait at the barrier.` : s.send >= 0 && free(s.send) < 3 ? `Deck ${s.send || 'G'} is nearly full. Send cars elsewhere.` : `Send them to ${best ? `deck ${best}` : 'the ground deck'}.`
  // Twelve bays make a row; a wide deck lays two rows side by side.
  const deck = d => ({ w, h }) => {
    const per = n ? 12 : 24, bw = w / per, lane = n ? 13 : 24, bh = n ? (h - lane * 2) / 4 : (h - lane) / 2, Y = r => n ? r * bh + (r > 0 ? lane : 0) + (r > 2 ? lane : 0) : r * (bh + lane)
    return (<><Rect x={0} y={0} w={w} h={h} fill="#fff3b0" />{s.decks[d].map((c, i) => {
      const row = Math.floor(i / per), x = (i % per) * bw, y = Y(row), k = Math.floor(i / 12), shut = s.shut.includes(`${d}-${k}`), hot = s.last?.d === d && s.last.i === i, cw = bw * 0.62, ch = bh * 0.8
      return <Fragment key={i}><Line x1={x + bw} x2={x + bw} y1={y} y2={y + bh} stroke="#141414" strokeW={1} opacity={0.5} />{shut && !c && <Line x1={x + 3} y1={y + bh - 4} x2={x + bw - 3} y2={y + 4} stroke="bad" strokeW={2} />}{!c && d === 0 && i < 6 && <Circle cx={x + bw / 2} cy={y + bh / 2} r={4} stroke="#1d3f6e" strokeW={2} />}{c > 0 && <><Rect x={x + (bw - cw) / 2} y={y + (bh - ch) / 2} w={cw} h={ch} r={cw * 0.3} fill={TONES[c - 1]} stroke="#141414" strokeW={hot ? 3 : 1} /><Rect x={x + (bw - cw) / 2 + cw * 0.16} y={y + bh * 0.3} w={cw * 0.68} h={ch * 0.16} r={2} fill={c === 5 ? '#141414' : '#fff3b0'} opacity={0.75} /></>}</Fragment> })}
      {(n ? [0, 1] : [0]).map(k => <Line key={k} x1={10} x2={w - 10} y1={n ? bh + lane / 2 + k * (bh * 2 + lane) : bh + lane / 2} y2={n ? bh + lane / 2 + k * (bh * 2 + lane) : bh + lane / 2} stroke="#141414" strokeW={1.5} dash={[10, 10]} />)}</>)
  }
  const shut = d => e => { const row = n ? Math.max(0, Math.min(3, Math.floor(e.y / e.h * 4))) : (e.y > e.h / 2 ? 2 : 0) + (e.x > e.w / 2 ? 1 : 0), key = `${d}-${row}`; setS(v => ({ ...v, shut: v.shut.includes(key) ? v.shut.filter(q => q !== key) : [...v.shut, key] })) }
  return (
    <Col w="fill" minH={screen.height} pad={n ? 14 : [36, 26]} gap={n ? 16 : 18} justify="between">
      <Row w="fill" wrap={n} align="end" gap={n ? 12 : 30}><Text font="black" size={n ? 72 : 132} leading={0.9} track={-5}>{all}</Text><Col grow gap={4} minW={n ? 180 : 0}><Text size={n ? 16 : 20} weight={600}>free bays of {BAYS * 5}</Text><Text font="black" size={n ? 21 : 34} leading={1.1} color={s.queue > 6 || !all ? 'bad' : 'text'}>{say}</Text></Col>
        <Text size={n ? 13 : 15} align={n ? 'start' : 'end'} leading={1.45}>{s.queue} at the barrier{n ? ', ' : '\n'}{s.came} came{n ? ', ' : '\n'}{s.left} left</Text></Row>
      <Col w="fill" gap={n ? 14 : 8}>{DECKS.map(d => { const f = free(d), on = s.send === d; return (
        <Row key={d} w="fill" gap={n ? 8 : 16} border="text" borders="t" borderW={3} pad={[8, 0, 0, 0]} align={n ? 'start' : 'center'}>
          <Col w={n ? 62 : 92} gap={0}><Text font="black" size={n ? 34 : 50} leading={1}>{d || 'G'}</Text><Text size={n ? 12 : 14} weight={600} color={f < 3 ? 'bad' : 'text'}>{f ? `${f} free` : 'full'}</Text></Col>
          <Col grow><Draw w="fill" h={n ? 148 : 92} label={`Deck ${d || 'G'}, ${f} free. Press a row to close or open it`} onPress={shut(d)}>{deck(d)}</Draw></Col>
          <Button w={n ? 58 : 110} h={n ? 60 : 44} kind={on ? 'primary' : undefined} label={`Send cars to deck ${d || 'G'}`} onPress={() => setS(v => ({ ...v, send: on ? -1 : d }))} icon={n ? on ? 'check' : 'arrow-right' : undefined}>{n ? undefined : on ? 'Sent here' : 'Send here'}</Button>
        </Row>) })}</Col>
      <Row w="fill" gap={12} wrap><Text grow minW={260} leading={1.4}>{s.send < 0 ? 'Drivers now take the lowest free bay.' : `The arrow at the barrier points to deck ${s.send || 'G'}.`} Press a row of bays to close it for cleaning.</Text><Choice value={busy} options={[{ value: 0.2, label: 'Quiet' }, { value: 0.45, label: 'Usual' }, { value: 0.9, label: 'Market day' }]} onChange={setBusy} /></Row>
    </Col>
  )
}
