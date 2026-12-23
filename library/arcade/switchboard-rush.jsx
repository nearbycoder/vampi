export const page = { title: 'Exchange', icon: 'phone-call', about: 'Connect the calls of twenty villages', style: {
  dark: true, colors: { bg: '#2e1a12', surface: '#3d2418', raised: '#51321f', line: '#6d4a30', text: '#f6e7cc', muted: '#c2a180', accent: '#ffb53e', onAccent: '#2a1505', bad: '#ff8f6b', paper: '#f3e6c8', ink: '#2b1c12' },
  fonts: { body: 'slab', title: 'slab' }, radius: { control: 3, card: 3 } } }

const TOWNS = ['Aldby', 'Brock', 'Corrie', 'Dunmore', 'Elsdon', 'Farrow', 'Garve', 'Hexton', 'Inver', 'Jura', 'Kelby', 'Larne', 'Morven', 'Nairn', 'Orrin', 'Portree', 'Quarff', 'Ross', 'Struan', 'Tain'], LIMIT = 5
const CORDS = ['#c0392b', '#3f7f6b', '#d9c08a', '#50708f']
const fresh = () => ({ calls: [], ask: null, wait: 10, done: 0, t: 0, cross: 0, n: 0, state: 'ready', said: 'A lamp means somebody is calling' })
const busy = (n, i) => n.calls.some(c => c.from === i || (c.to === i && c.at !== 'ring' && c.at !== 'ask'))
const any = l => l[Math.floor(Math.random() * l.length)]

function complain(n, why) { n.cross += 1; n.said = why; if (n.cross >= LIMIT) { n.state = 'over'; n.ask = null } }
function tick(n) {
  n.t += 1; n.wait -= 1
  if (n.wait <= 0) {
    const free = TOWNS.map((_, i) => i).filter(i => !busy(n, i) && !n.calls.some(c => c.to === i))
    if (free.length > 3) { const from = any(free), to = any(free.filter(i => i !== from)); n.n += 1; n.calls = [...n.calls, { id: n.n, from, to, at: 'ring', t: 0, long: 90 + Math.random() * 110 }] }
    n.wait = Math.max(13, 46 - n.done * 0.7) * (0.6 + Math.random() * 0.8)
  }
  n.calls = n.calls.map(c => ({ ...c, t: c.t + 1 }))
  for (const c of n.calls) {
    if (c.at === 'talk' && c.t > c.long) { c.at = 'end'; c.t = 0 }
    if ((c.at === 'ring' || c.at === 'ask') && c.t > 170) { n.calls = n.calls.filter(x => x !== c); if (n.ask === c.id) n.ask = null; complain(n, `${TOWNS[c.from]} gave up waiting`); return }
    if (c.at === 'end' && c.t > 200) { n.calls = n.calls.filter(x => x !== c); complain(n, `${TOWNS[c.from]} was left on the line`); return }
  }
}
function touch(n, i) {
  const over = n.calls.find(c => c.at === 'end' && (c.from === i || c.to === i))
  if (over) { n.calls = n.calls.filter(c => c !== over); n.said = 'Line cleared'; return }
  const ring = n.calls.find(c => c.at === 'ring' && c.from === i)
  if (ring) { n.calls = n.calls.map(c => (c === ring ? { ...c, at: 'ask' } : c.at === 'ask' ? { ...c, at: 'ring' } : c)); n.ask = ring.id; return }
  const c = n.calls.find(q => q.id === n.ask)
  if (!c || c.from === i) return
  if (c.to === i) { n.calls = n.calls.map(q => (q === c ? { ...q, at: 'talk', t: 0 } : q)); n.ask = null; n.done += 1; n.said = `${TOWNS[c.from]} is speaking to ${TOWNS[c.to]}` }
  else if (busy(n, i)) n.said = `${TOWNS[i]} is engaged`
  else complain(n, `${TOWNS[c.from]} did not want ${TOWNS[i]}`)
}

export default function Exchange() {
  const [g, setG] = useState(fresh)
  const [best, setBest] = useSaved('calls', 0)
  const small = screen.narrow, cols = small ? 4 : 5, rows = 20 / cols, act = f => setG(o => { const n = { ...o }; f(n); return n })
  const begin = () => setG({ ...fresh(), state: 'play' })
  useInterval(() => act(tick), g.state === 'play' ? 66 : null)
  useEffect(() => { if (g.state === 'over' && g.done > best) setBest(g.done) }, [g.state])
  useKey('*', k => { const i = TOWNS.findIndex(t => t[0].toLowerCase() === k); if (g.state === 'play' && i >= 0) act(n => touch(n, i)) })
  useKey(['space', 'enter'], () => { if (g.state !== 'play') begin() })
  const W = small ? 366 : 760, H = small ? 520 : 700, cw = W / cols, ch = H / rows, at = i => [(i % cols + 0.5) * cw, (Math.floor(i / cols) + 0.5) * ch + 6], s = Math.min((screen.width - (small ? 24 : 420)) / W, (screen.height - (small ? 250 : 56)) / H)
  const ring = (i, r) => { const [x, y] = at(i); return `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0` }, lamp = i => { const [x, y] = at(i); return `M${x - 5} ${y - 34}a5 5 0 1 0 10 0a5 5 0 1 0 -10 0` }
  const all = TOWNS.map((_, i) => i), call = g.calls.find(c => c.id === g.ask), blink = g.t % 8 < 5
  const lit = g.calls.filter(c => c.at === 'ring' || c.at === 'ask').filter(c => c.t < 100 || blink).map(c => c.from), ended = g.calls.filter(c => c.at === 'end' && blink).flatMap(c => [c.from, c.to]), wires = g.calls.filter(c => c.at === 'talk' || c.at === 'end')
  const press = e => { if (g.state !== 'play') return begin(); const c = Math.floor(e.x / e.w * cols), r = Math.floor(e.y / e.h * rows); act(n => touch(n, Math.max(0, Math.min(19, r * cols + c)))) }
  const board = (
    <Draw w={W * s} h={H * s} view={[W, H]} onPress={press} label="Board" cursor="pointer">
      <Rect x={0} y={0} w={W} h={H} r={6} fill="surface" stroke="line" strokeW={1.5} />
      <Path d={all.filter(i => i % cols).filter(i => i < cols).map(i => `M${i * cw} 0V${H}`).join('') + Array.from({ length: rows - 1 }, (_, i) => `M0 ${(i + 1) * ch}H${W}`).join('')} stroke="#2e1a12" strokeW={2} />
      <Path d={all.map(i => { const [x, y] = at(i); return `M${x - cw * 0.38} ${y + 26}h${cw * 0.76}v21h${-cw * 0.76}z` }).join('')} fill="paper" />
      <Path d={all.map(i => ring(i, 16)).join('')} fill={{ from: '#e3bd6c', to: '#94682c', angle: 160 }} />
      <Path d={all.map(i => ring(i, 9)).join('')} fill="#140a06" />
      <Path d={all.map(lamp).join('')} fill="#5b2f1d" stroke="#94682c" strokeW={1.5} />
      <Path d={lit.map(lamp).join('')} fill="accent" stroke="#ffb53e55" strokeW={11} />
      <Path d={ended.map(lamp).join('')} fill="#8fe0b2" stroke="#8fe0b244" strokeW={8} />
      {call && <Path d={ring(call.from, 21)} stroke="accent" strokeW={3} />}
      {TOWNS.map((t, i) => <Label key={t} x={at(i)[0]} y={at(i)[1] + 41} anchor="center" size={small ? 14 : 16} font="slab" weight={600} color="ink">{t}</Label>)}
      {wires.map(c => { const a = at(c.from), b = at(c.to), low = Math.max(a[1], b[1]) + 40 + Math.abs(a[0] - b[0]) * 0.18; return <Fragment key={c.id}><Path d={`M${a[0]} ${a[1] + 3}C${a[0]} ${low} ${b[0]} ${low} ${b[0]} ${b[1] + 3}`} stroke="#0000004d" strokeW={9} /><Path d={`M${a[0]} ${a[1]}C${a[0]} ${low} ${b[0]} ${low} ${b[0]} ${b[1]}`} stroke={CORDS[c.id % 4]} strokeW={6} opacity={c.at === 'end' ? 0.6 : 1} /><Path d={ring(c.from, 7) + ring(c.to, 7)} fill="#efe0bd" /></Fragment> })}
    </Draw>
  )
  const slip = (
    <Col w="fill" bg="paper" pad={small ? [16, 12] : [24, 26]} gap={small ? 2 : 10} minH={small ? 112 : 250} justify={small ? 'center' : 'start'}>
      <Text size={14} color="#7d5c3c">{g.state === 'play' ? (call ? `${TOWNS[call.from]} would like` : 'Calls in hand') : g.state === 'over' ? 'End of the shift' : 'Night shift'}</Text>
      <Text size={small ? 38 : 54} weight={700} color="ink" leading={1.05} lines={small ? 1 : 2}>{g.state === 'play' ? (call ? TOWNS[call.to] : g.calls.filter(c => c.at !== 'end').length) : g.state === 'over' ? `${g.done} calls` : 'Twenty lines'}</Text>
      <Text size={small ? 14 : 16} color={g.said.includes('did not') || g.said.includes('gave up') || g.said.includes('left on') ? '#a8331c' : '#5d4229'} leading={1.4}>{g.state === 'ready' && !small ? 'Answer the lamp, hear who is wanted, then press that village. When both lamps turn green, press either to clear the line.' : g.said}</Text>
      {!small && g.state === 'over' && <Text size={15} color="#5d4229">{g.done > best || (g.done === best && best) ? 'Your best shift' : `Your best is ${best}`}</Text>}
    </Col>
  )
  const marks = <Row gap={7} label={`${g.cross} of ${LIMIT} complaints`}>{Array.from({ length: LIMIT }, (_, i) => <Row key={i} w={small ? 20 : 26} h={small ? 20 : 26} radius={20} border={i < g.cross ? 'bad' : 'line'} borderW={2} bg={i < g.cross ? 'bad' : undefined} />)}</Row>
  const start = <Row h={46} pad={[22, 0]} radius={3} justify="center" bg="accent" onPress={begin}><Text weight={700} size={16} color="onAccent">{g.state === 'over' ? 'Another shift' : 'Take the headset'}</Text></Row>
  return small ? (
    <Col w="fill" minH={screen.height} pad={[12, 12]} gap={10} justify="between" align="center">{slip}{board}<Row w="fill" h={46} justify="between">{g.state === 'play' ? <><Text size={26} weight={700}>{g.done}</Text>{marks}</> : <>{marks}{start}</>}</Row></Col>
  ) : (
    <Row w="fill" h={screen.height} justify="between" align="center" pad={[32, 28]} gap={32}>
      <Col w={330} h={H * s} justify="between">{slip}<Col gap={6}><Text size={96} weight={700} leading={1}>{g.done}</Text><Text size={16} color="muted">{`put through${best ? `, best ${best}` : ''}`}</Text></Col><Col gap={12}><Text size={16} color="muted">{`${LIMIT} complaints end the shift`}</Text>{marks}</Col>{g.state === 'play' ? <Text size={16} color="muted" leading={1.5}>Every village has its own letter on the keyboard.</Text> : start}</Col>
      {board}
    </Row>
  )
}
