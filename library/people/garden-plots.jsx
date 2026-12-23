export const page = { title: 'Garden plots', icon: 'leaf', about: 'The community garden from above: who digs where, and who waits', style: {
  dark: false, colors: { bg: '#e9dfc6', surface: '#f7f1e0', raised: '#ddd0b0', line: '#b9a987', text: '#2c2a1c', muted: '#655e45', accent: '#3f6b2f', onAccent: '#ffffff', warn: '#a3520e', bad: '#a3301c' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 6, card: 8 }, sizes: { md: 16, sm: 14 } } }
const PLAN = [[2, 2, 20, 24], [24, 2, 20, 24], [46, 2, 26, 11], [46, 15, 26, 11], [74, 2, 24, 24], [2, 32, 14, 30], [18, 32, 26, 14], [18, 48, 26, 14], [46, 32, 16, 30], [64, 48, 34, 14]]
export const samples = { './plots': [['Teresa Quintana', 'beans,cabbage', 3], ['Olu Fashola', 'potatoes,sunflowers', 1], ['Wei Zhang', 'cabbage', 6], ['Annika Holm', 'strawberries', 34], ['The school', 'sunflowers,carrots,squash', 9], ['Jamal Rashad', 'carrots,beans', 2], ['Bernadette Kiwanuka', 'squash', 5], ['', '', 60], ['Pavel Novotný', 'potatoes,cabbage', 26], ['Rua family', 'squash,strawberries,carrots', 4]].map(([who, crops, seen]) => ({ who, crops: crops.split(',').filter(Boolean), seen: today(-seen) })),
'./waiting': [['Clémence Roy', 210], ['Suresh Pillai', 120], ['Halina Brandt', 45]].map(([name, d]) => ({ name, since: today(-d) })) }
const CROPS = { beans: '#7fb04f', cabbage: '#a9cf8b', carrots: '#ef8a32', potatoes: '#5f7f3a', sunflowers: '#f3bd2b', strawberries: '#d43d35', squash: '#4c8a3f' }
const days = d => Math.max(0, Math.round((Date.parse(today()) - Date.parse(d)) / 864e5))

// One crop fills the rectangle x y w h of a bed, in rows a hand could have sown.
function Crop({ kind, x, y, w, h }) {
  const step = { squash: 6.2, sunflowers: 5, cabbage: 4.4, potatoes: 4, beans: 3.6, strawberries: 3.6, carrots: 3 }[kind] ?? 4, nx = Math.max(1, Math.floor(w / step)), ny = Math.max(1, Math.floor(h / step)), c = CROPS[kind] ?? '#888888'
  const at = Array.from({ length: nx * ny }, (_, i) => [x + (i % nx + .5) * w / nx, y + (Math.floor(i / nx) + .5) * h / ny, i])
  if (kind === 'beans') return <>{Array.from({ length: nx }, (_, i) => <Line key={'l' + i} x1={x + (i + .5) * w / nx} y1={y + 1} x2={x + (i + .5) * w / nx} y2={y + h - 1} stroke="#d9c79a" strokeW={.35} />)}{at.map(([a, b, i]) => <Circle key={i} cx={a + (i % 2 ? .5 : -.5)} cy={b} r={1} fill={c} />)}</>
  return <>{at.map(([a, b, i]) => <Fragment key={i}>
    {kind === 'cabbage' && <><Circle cx={a} cy={b} r={1.8} fill="#6f9c55" /><Circle cx={a} cy={b} r={1.05} fill={c} /></>}
    {kind === 'sunflowers' && <><Circle cx={a} cy={b} r={1.95} fill={c} /><Circle cx={a} cy={b} r={.9} fill="#5a3516" /></>}
    {kind === 'squash' && <>{[[-1.3, -.8], [1.3, -.9], [-.5, 1.1]].map(([u, v]) => <Circle key={u} cx={a + u} cy={b + v} r={1.6} fill={c} />)}<Circle cx={a + 1.2} cy={b + 1.1} r={1.25} fill="#e79a2e" /></>}
    {kind === 'potatoes' && <Circle cx={a} cy={b} r={1.45} fill={i % 3 ? c : '#7b9a4d'} />}
    {kind === 'strawberries' && <><Circle cx={a} cy={b} r={1.3} fill="#4d8240" /><Circle cx={a + .5} cy={b + .5} r={.6} fill={c} /></>}
    {kind === 'carrots' && <Path d={`M${a} ${b + 1}l-1 -2M${a} ${b + 1}v-2.3M${a} ${b + 1}l1 -2`} stroke={i % 4 ? '#78a94b' : c} strokeW={.45} />}
  </Fragment>)}</>
}

export default function Garden() {
  const plots = useRecords('./plots'), waiting = useRecords('./waiting', { sort: 'since' }), small = screen.narrow
  const [on, setOn] = useState(3)
  const [name, setName] = useState('')
  const turn = small, W = small ? screen.width - 24 : Math.min(800, screen.width - 420), k = W / (turn ? 64 : 100), H = (turn ? 100 : 64) * k
  const box = ([x, y, w, h]) => (turn ? [y, x, h, w] : [x, y, w, h])
  const p = plots[on] ?? plots[0], free = plots.filter(x => !x.who), held = plots.filter(x => x.who), wild = held.filter(x => days(x.seen) > 21), week = Math.floor(Date.parse(today()) / 6048e5), tap = held.length ? held[week % held.length] : null
  const give = () => { const w = waiting[0]; if (!w) { app.notify('Nobody is waiting'); return } plots.put(p.id, { who: w.name, crops: [], seen: today() }); waiting.remove(w.id) }
  const queue = () => { if (!name.trim()) return; waiting.add({ name: name.trim(), since: today() }); setName('') }
  const label = x => (x.who || 'Free').split(' ').slice(0, x.who.startsWith('The ') ? 2 : 1).join(' ')
  const plan = (
    <Stack w={W} h={H}>
      <Draw w={W} h={H} view={turn ? [64, 100] : [100, 64]} label="Plan of the garden">
        {PLAN.map((r, i) => { const [x, y, w, h] = box(r), q = plots[i]; if (!q) return null; const n = q.crops.length, wideBed = w >= h, tall = h - 2 - 27 / k
          return <Fragment key={i}><Rect x={x} y={y} w={w} h={h} r={.8} fill={q.who ? '#6b4a30' : '#b9b07a'} />
            {q.crops.map((c, j) => <Crop key={c} kind={c} x={x + 1 + (wideBed ? j * (w - 2) / n : 0)} y={y + 1 + (wideBed ? 0 : j * tall / n)} w={wideBed ? (w - 2) / n : w - 2} h={wideBed ? tall : tall / n} />)}
            {!q.who && Array.from({ length: 16 }, (_, j) => <Path key={j} d={`M${x + 2 + (j * 7.3) % (w - 4)} ${y + 3 + (j * 4.7) % (h - 5)}l-.7 -1.6m.7 1.6l.5 -2`} stroke="#7d8347" strokeW={.4} />)}
            {i === on && <Rect x={x - .7} y={y - .7} w={w + 1.4} h={h + 1.4} r={1.3} stroke="#2c2a1c" strokeW={.7} />}</Fragment> })}
        {(() => { const [x, y, w, h] = box([64, 32, 15, 13]), [a, b] = turn ? [38.5, 90] : [89, 38.5]; return <><Rect x={x} y={y} w={w} h={h} fill="#8a4b38" /><Path d={`M${x} ${y + h / 2}H${x + w}`} stroke="#6d3828" strokeW={.6} /><Circle cx={a} cy={b} r={5.4} fill="#7fb3c8" /><Circle cx={a} cy={b} r={4.4} fill="#a8d3e2" /></> })()}
      </Draw>
      {PLAN.map((r, i) => { const [x, y, w, h] = box(r).map(v => v * k), q = plots[i]; return q ? <Stack key={i} x={x} y={y} w={w} h={h} align="start" justify="end" pad={6} onPress={() => setOn(i)} label={`Plot ${i + 1}, ${q.who || 'free'}`}><Row w="hug" gap={5} pad={[7, 2]} radius={3} bg={i === on ? '#2c2a1c' : '#f7f1e0'}><Text size={small ? 12 : 13} weight={600} color={i === on ? '#f7f1e0' : '#2c2a1c'}>{i + 1}</Text>{(!small || w > 74) && <Text size={small ? 12 : 13} color={i === on ? '#f7f1e0' : '#2c2a1c'} lines={1}>{label(q)}</Text>}{wild.includes(q) && <Col w={7} h={7} radius={4} bg="#e2701d" />}</Row></Stack> : null })}
    </Stack>)
  return (
    <Row w="fill" minH={screen.height} wrap={small} justify="center" align={small ? 'start' : 'center'} gap={small ? 20 : 44} pad={small ? [12, 16] : 30}>
      {plan}
      <Col w={small ? 'fill' : 310} gap={20} pad={small ? [6, 0] : 0}>
        {p && <Col w="fill" gap={10}>
          <Text size={small ? 26 : 30} weight={700} leading={1.1}>Plot {on + 1}</Text>
          <Entry w="fill" value={p.who} onChange={who => plots.put(p.id, { who })} label="Who has it" placeholder="Nobody has it" size={19} />
          <Text size="sm" color={p.who && days(p.seen) > 21 ? 'warn' : 'muted'}>{PLAN[on][2] * PLAN[on][3] / 4} square metres. {!p.who ? 'Grass and thistles.' : days(p.seen) ? `Last dug ${days(p.seen)} days ago.` : 'Dug today.'}</Text>
          {p.who ? <><Row gap={6} wrap>{Object.entries(CROPS).map(([c, col]) => { const has = p.crops.includes(c); return <Row key={c} h={small ? 42 : 34} gap={7} pad={[10, 0]} radius={17} bg={has ? 'surface' : 'bg'} border={has ? 'text' : 'line'} opacity={!has && p.crops.length > 2 ? .5 : 1} onPress={() => (has || p.crops.length < 3) && plots.put(p.id, { crops: has ? p.crops.filter(y => y !== c) : [...p.crops, c] })} label={c}><Col w={10} h={10} radius={5} bg={col} /><Text size="sm">{c}</Text></Row> })}</Row>
            <Row gap={8} wrap><Button kind="primary" h={small ? 44 : 36} onPress={() => plots.put(p.id, { seen: today() })}>Someone dug today</Button><Button kind="outline" h={small ? 44 : 36} onPress={() => plots.put(p.id, { who: '', crops: [] })}>Give it up</Button></Row></>
            : <Button kind="primary" size="lg" onPress={give}>{waiting[0] ? `Give it to ${waiting[0].name}` : 'Nobody is waiting'}</Button>}</Col>}
        <Col w="fill" gap={4} border="line" borders="t" pad={[0, 14, 0, 0]}><Text weight={700}>Waiting{free.length ? `, ${free.length} free` : ''}</Text>
          {waiting.map((w, i) => <Row key={w.id} w="fill" minH={small ? 42 : 32} gap={8}><Text w={18} color="muted">{i + 1}</Text><Text grow lines={1}>{w.name}</Text><Text size="sm" color="muted">{days(w.since)} days</Text><Button kind="quiet" size="sm" icon="close" label={`Take ${w.name} off the list`} onPress={() => waiting.remove(w.id)} /></Row>)}
          <Input w="fill" icon="plus" placeholder="Add to the list" value={name} onChange={setName} onEnter={queue} /></Col>
        <Text size="sm" color="muted" leading={1.5}>{tap ? `${tap.who} has the tap and the shed key this week.` : 'Nobody has the shed key.'}{wild.length ? ` Not dug for three weeks: ${wild.map(x => x.who).join(', ')}.` : ''}</Text>
      </Col>
    </Row>)
}
