export const page = { title: 'Music box strip', icon: 'wave', about: 'Punch a tune into paper, then turn the paper over', style: {
  dark: false, colors: { bg: '#b9cbbf', surface: '#fbf7ea', raised: '#a6bbae', line: '#e2d8bd', text: '#23342c', muted: '#4b6156', accent: '#b5432a', onAccent: '#fff8ea' },
  fonts: { body: 'serif', title: 'serif' }, sizes: { md: 16, sm: 14 }, radius: { control: 20, card: 3 } } }
const NOTES = [0, 1].flatMap(o => [...'CDEFGAB'].map(k => k + (o + 5))).concat('C7'), LEN = 32, at = (list, from = 0) => list.map(([s, p]) => `${s + from}:${p}`)
const BAR1 = [[0, 7], [2, 8], [4, 9], [6, 7]], BAR3 = [[0, 9], [2, 10], [4, 11]], BAR5 = [[0, 11], [1, 12], [2, 11], [3, 10], [4, 9], [6, 7]], BAR7 = [[0, 7], [2, 4], [4, 7]]
export const samples = { './strips': [{ name: 'Brother John', holes: [...at(BAR1), ...at(BAR3, 8), ...at(BAR5, 16), ...at(BAR7, 24)] }, { name: 'Descent', holes: Array.from({ length: 15 }, (_, i) => `${i * 2}:${14 - i}`) }] }

export default function MusicBoxStrip() {
  const strips = useRecords('./strips'), n = screen.narrow
  const [open, setOpen] = useSaved('open', 's1')
  const [speed, setSpeed] = useSaved('speed', 5)
  const [t, setT] = useState(null)
  const one = strips.get(open) ?? strips[0], holes = one?.holes ?? []
  useInterval(() => setT(v => v + 0.12 >= LEN + 1 ? null : v + 0.12), t === null ? null : 120 / speed)
  const cell = n ? 24 : 33, wide = n ? 15 * cell + 2 : LEN * cell, high = n ? LEN * 22 : 14 * cell, row = n ? 22 : cell
  const spot = h => { const [s, p] = h.split(':').map(Number); return n ? [(p + 0.5) * cell + 1, (s + 0.5) * row, p, s] : [(s + 0.5) * cell, high - p * cell, p, s] }
  const punch = e => { const s = Math.floor(n ? (e.y - 34) / row : (e.x - 74) / cell), p = n ? Math.floor((e.x - 1) / cell) : Math.round((high - (e.y - 26)) / cell); if (!one || s < 0 || s >= LEN || p < 0 || p > 14) return; const k = `${s}:${p}`; strips.put(one.id, { holes: holes.includes(k) ? holes.filter(h => h !== k) : [...holes, k] }) }
  const map = f => strips.put(one.id, { holes: holes.map(h => f(...h.split(':').map(Number)).join(':')) })
  const has = new Set(holes), close = holes.filter(h => { const [s, p] = h.split(':').map(Number); return has.has(`${s + 1}:${p}`) }).length, top = Math.max(0, ...holes.map(h => +h.split(':')[1])), low = Math.min(14, ...holes.map(h => +h.split(':')[1]))
  const step = t === null ? -1 : Math.floor(t), ring = new Set(holes.filter(h => +h.split(':')[0] === step).map(h => +h.split(':')[1]))
  const W = n ? wide : wide + 74 + 22, H = n ? high + 34 + 16 : high + 52
  return (
    <Col w="fill" minH={screen.height} gap={n ? 14 : 26} pad={n ? [13, 16] : [24, 32]} align="center" justify="center">
      <Row w="fill" gap={10} pad={n ? 0 : [20, 0]}>{one ? <Entry grow label="Name of the strip" value={one.name} onChange={name => strips.put(one.id, { name })} size={n ? 28 : 44} /> : <Text grow size={28}>No strips yet</Text>}
        <Button kind="primary" size="lg" icon={t === null ? 'play' : 'stop'} label={t === null ? 'Turn the crank' : 'Stop'} onPress={() => setT(t === null ? 0 : null)}>{n ? undefined : t === null ? 'Turn the crank' : 'Stop'}</Button></Row>
      <Draw w={W} h={H} onPress={punch} cursor="pointer" label="Paper strip">
        {n ? <Path d={`M0 0H${W}V${H - 14}L${W * 0.75} ${H}L${W * 0.5} ${H - 12}L${W * 0.25} ${H}L0 ${H - 14}Z`} fill="surface" strokeW={0} /> : <Path d={`M0 0H${W - 18}L${W} ${H * 0.2}L${W - 14} ${H * 0.4}L${W} ${H * 0.6}L${W - 14} ${H * 0.8}L${W - 4} ${H}H0Z`} fill="surface" strokeW={0} />}
        {NOTES.map((k, p) => { const a = n ? (p + 0.5) * cell + 1 : 26 + high - p * cell, hit = ring.has(p); return <Fragment key={k}>{n ? <Line x1={a} x2={a} y1={34} y2={34 + high} stroke="line" strokeW={1.2} /> : <Line x1={74} x2={74 + wide} y1={a} y2={a} stroke="line" strokeW={1.2} />}
          {hit && <Circle cx={n ? a : 40} cy={n ? 18 : a} r={n ? 11 : 15} fill="accent" />}<Label x={n ? a : 40} y={n ? 18 : a} anchor="center" base="middle" size={n ? 13 : 16} color={hit ? 'onAccent' : p % 7 ? 'muted' : 'text'} weight={p % 7 ? 400 : 700}>{k[0]}</Label></Fragment> })}
        {Array.from({ length: LEN + 1 }, (_, s) => { const v = n ? 34 + s * row : 74 + s * cell, main = s % 8 === 0; return n ? <Line key={s} x1={cell / 2} x2={W - cell / 2} y1={v} y2={v} stroke={main ? '#bfae83' : 'line'} strokeW={main ? 1.6 : 0.8} dash={main ? undefined : [2, 4]} /> : <Line key={s} x1={v} x2={v} y1={26} y2={26 + high} stroke={main ? '#bfae83' : 'line'} strokeW={main ? 1.6 : 0.8} dash={main ? undefined : [2, 4]} /> })}
        {holes.map(h => { const [x, y, p, s] = spot(h), X = n ? x : x + 74, Y = n ? y + 34 : y + 26; return <Circle key={h} cx={X} cy={Y} r={n ? 7.5 : 10} fill={s === step ? 'accent' : has.has(`${s + 1}:${p}`) || has.has(`${s - 1}:${p}`) ? '#b5432a' : '#23342c'} /> })}
        {t !== null && (n ? <Line x1={0} x2={W} y1={34 + Math.min(LEN, t) * row} y2={34 + Math.min(LEN, t) * row} stroke="accent" strokeW={2.5} /> : <Line x1={74 + Math.min(LEN, t) * cell} x2={74 + Math.min(LEN, t) * cell} y1={4} y2={H - 4} stroke="accent" strokeW={2.5} />)}
      </Draw>
      <Row w="fill" gap={8} pad={n ? 0 : [20, 0]} wrap>
        {one && <><Button onPress={() => map((s, p) => [s, 14 - p])}>Turn over</Button><Button onPress={() => map((s, p) => [LEN - 1 - s, p])}>Feed backwards</Button><Button icon="chevron-up" label="One note higher" onPress={() => top < 14 && holes.length && map((s, p) => [s, p + 1])} /><Button icon="chevron-down" label="One note lower" onPress={() => low > 0 && holes.length && map((s, p) => [s, p - 1])} /></>}
        <Text w={n ? 'fill' : 330} color={close ? 'accent' : 'muted'} size="sm">{close ? `${close} ${close === 1 ? 'tooth is' : 'teeth are'} plucked again too soon. Leave a gap between the red holes.` : holes.length ? `${holes.length} holes, every tooth has time to ring` : 'Press the paper to punch a hole'}</Text>{!n && <Space />}
        {strips.map(s => <Button key={s.id} kind={s.id === one?.id ? 'primary' : 'plain'} onPress={() => { setOpen(s.id); setT(null) }}>{s.name || 'Untitled'}</Button>)}<Button icon="plus" label="New strip" onPress={() => setOpen(strips.add({ name: 'New strip', holes: [] }))} />{one && <Button icon="trash" label="Remove strip" onPress={() => strips.remove(one.id)} />}
      </Row>
    </Col>
  )
}
