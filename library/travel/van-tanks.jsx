export const page = { title: 'Van tanks', icon: 'truck', about: 'Water, waste, gas and battery of a camper, in days', style: {
  dark: false, colors: { bg: '#f7e8cf', surface: '#fff8ea', raised: '#efd9b4', line: '#d6b98a', text: '#33261a', muted: '#776149', accent: '#d8582a', onAccent: '#fff6e8', good: '#25705f', warn: '#a35a05', bad: '#b3301d' },
  fonts: { body: 'geo', title: 'black' }, radius: { control: 20, card: 18 } } }
export const samples = {
  './tanks': [{ id: 'water', name: 'Fresh water', unit: 'l', size: 90, now: 58, day: 17, dir: -1 }, { id: 'grey', name: 'Waste water', unit: 'l', size: 70, now: 21, day: 14, dir: 1 }, { id: 'gas', name: 'Gas', unit: 'kg', size: 11, now: 6.5, day: 0.45, dir: -1 }, { id: 'power', name: 'Battery', unit: '%', size: 100, now: 72, day: 22, dir: -1 }],
  './log': [{ day: today(-3), what: 'Filled fresh water at the mill' }, { day: today(-1), what: 'Emptied waste at the site in Carrow' }] }
const INK = { water: '#2f8fb0', grey: '#8d8a72', gas: '#d8582a', power: '#e0a82e' }, AT = { water: [96, 212, 150, 74], grey: [262, 250, 120, 42], gas: [470, 196, 58, 92], power: [396, 226, 62, 48] }

export default function Van() {
  const tanks = useRecords('./tanks'), log = useRecords('./log', { sort: '-day', limit: 5 }), small = screen.narrow
  const [sun, setSun] = useSaved('sun', 1)
  const [people, setPeople] = useSaved('people', 2)
  const [what, setWhat] = useState('')
  const W = small ? screen.width - 16 : Math.min(980, screen.width - 80), k = W / 760, H = 372 * k
  const rate = t => t.id === 'power' ? Math.max(0, t.day * people / 2 - sun * 9) : t.id === 'gas' ? t.day : t.day * people / 2
  const days = t => { const r = rate(t); return r <= 0 ? 99 : Math.max(0, (t.dir > 0 ? t.size - t.now : t.now) / r) }, first = [...tanks].sort((a, b) => days(a) - days(b))[0], d = first ? days(first) : 99
  const act = { water: 'Fill up with water', grey: 'Empty the waste', gas: 'Change the gas bottle', power: 'Plug in or drive' }
  const set = (t, v) => tanks.put(t.id, { now: Math.max(0, Math.min(t.size, Math.round(v * 10) / 10)) })
  const reset = t => { set(t, t.dir > 0 ? 0 : t.size); log.add({ day: today(), what: { water: 'Filled fresh water', grey: 'Emptied waste water', gas: 'New gas bottle', power: 'Battery charged full' }[t.id] }) }
  return (
    <Col w="fill" minH={screen.height} align="center" justify="center" gap={small ? 18 : 22} pad={small ? [16, 24] : [40, 28]}>
      <Col w={small ? 'fill' : W} gap={4}><Text font="title" size={small ? 34 : 52} leading={1.05} track={-1}>{!first ? 'No tanks' : d >= 14 ? 'Two weeks and more' : d < 1 ? 'Stop today' : `${Math.floor(d)} more ${Math.floor(d) === 1 ? 'night' : 'nights'} out here`}</Text>{first && <Text size={17} color="muted">{act[first.id]} {d < 1 ? 'before tonight' : `by ${['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][new Date(Date.parse(today(Math.floor(d)))).getUTCDay()]}`}. The rest lasts longer.</Text>}</Col>
      <Stack w={W} h={H}>
        <Draw x={0} y={0} w={W} h={H} view={[760, 372]}>
          <Circle cx={650} cy={46} r={15 + sun * 7} fill="#f0b63d" opacity={0.4 + sun * 0.2} motion="smooth" />
            <Rect x={0} y={333} w={760} h={3} fill="text" />
          <Path d="M46 296V96Q46 58 86 56L520 50Q560 50 584 84L632 164L704 186Q730 194 730 226V296Z" fill="surface" stroke="text" strokeW={5} />
          <Path d="M46 172H632L704 186Q722 192 728 206H46Z" fill="accent" opacity={0.92} />
            <Path d="M46 296V96Q46 58 86 56L520 50Q560 50 584 84L632 164L704 186Q730 194 730 226V296Z" stroke="text" strokeW={5} />
          <Path d="M546 82L570 88L612 160H546Z" fill="#bfe0df" stroke="text" strokeW={3.5} />
            <Rect x={100} y={84} w={130} h={62} r={12} fill="#bfe0df" stroke="text" strokeW={3.5} />
            <Rect x={262} y={84} w={90} h={62} r={12} fill="#bfe0df" stroke="text" strokeW={3.5} />
              <Path d="M110 134Q150 112 220 134" stroke="#ffffff" strokeW={4} opacity={0.8} />
          <Rect x={536} y={50} w={3} h={240} fill="text" opacity={0.6} /><Rect x={552} y={214} w={24} h={6} r={3} fill="text" />
            <Rect x={708} y={232} w={18} h={22} r={5} fill="#f0b63d" stroke="text" strokeW={3} />
          <Rect x={180} y={38} w={180} h={9} r={3} fill="#2b4a63" stroke="text" strokeW={3} />{[0, 1, 2].map(i => <Line key={i} x1={225 + i * 45} x2={225 + i * 45} y1={38} y2={47} stroke="surface" strokeW={1.5} />)}
          {[[156, 0], [628, 0]].map(([x]) => <Fragment key={x}><Circle cx={x} cy={300} r={42} fill="bg" />
            <Circle cx={x} cy={300} r={34} fill="text" /><Circle cx={x} cy={300} r={15} fill="raised" /></Fragment>)}
          {tanks.map(t => { const [x, y, w, h] = AT[t.id], v = t.now / t.size; return <Fragment key={t.id}><Rect x={x} y={y} w={w} h={h} r={9} fill="surface" />
            <Rect x={x + 3} y={y + 3 + (h - 6) * (1 - v)} w={w - 6} h={Math.max(0, (h - 6) * v)} r={5} fill={INK[t.id]} motion="spring" />
              <Rect x={x} y={y} w={w} h={h} r={9} stroke="text" strokeW={3.5} /></Fragment> })}
        </Draw>
        {tanks.map(t => { const [x, y, w, h] = AT[t.id]; return <Draw key={t.id} x={x * k} y={y * k} w={w * k} h={h * k} label={`${t.name}: drag to the level`} cursor="ns-resize" onPress={e => set(t, (1 - e.y / e.h) * t.size)} onDrag={e => set(t, (1 - e.y / e.h) * t.size)} /> })}
      </Stack>
      <Grid w={small ? undefined : W} cols={small ? 2 : 4} gap={[small ? 16 : 28, 22]}>
        {tanks.map(t => { const n = days(t); return <Col key={t.id} gap={7} border={INK[t.id]} borders="t" borderW={6} pad={[0, 10]}>
          <Text weight={600} size={16}>{t.name}</Text><Row align="end" gap={6}><Text font="title" size={34} leading={1} color={n < 1.5 ? 'bad' : 'text'}>{n > 60 ? '60+' : n.toFixed(1)}</Text><Text color="muted">days</Text></Row>
          <Text color="muted" size="sm">{t.now} of {t.size} {t.unit}, {+rate(t).toFixed(1)} a day</Text>
          <Row gap={2}><Button size="sm" icon={t.dir > 0 ? 'trash' : 'refresh'} onPress={() => reset(t)} label={act[t.id]}>{t.dir > 0 ? 'Emptied' : 'Full'}</Button>
            <Button size="sm" kind="quiet" icon="minus" label={`${t.name}: less a day`} onPress={() => tanks.put(t.id, { day: Math.max(0, +(t.day * .9).toFixed(2)) })} />
            <Button size="sm" kind="quiet" icon="plus" label={`${t.name}: more a day`} onPress={() => tanks.put(t.id, { day: +(t.day * 1.1 + .01).toFixed(2) })} /></Row></Col> })}
      </Grid>
      <Row w={small ? 'fill' : W} wrap gap={small ? 14 : 28} pad={[0, 6]}>
        <Row gap={10}><Text color="muted">Aboard</Text><Stepper value={people} min={1} max={6} onChange={setPeople} /></Row>
          <Choice value={sun} options={[{ value: 0, label: 'Grey' }, { value: 1, label: 'Mixed' }, { value: 2, label: 'Sunny' }]} onChange={setSun} />
        <Input w={small ? screen.width - 32 : 250} icon="edit" placeholder="Note where you filled up" value={what} onChange={setWhat} onEnter={() => { if (what.trim()) log.add({ day: today(), what: what.trim() }); setWhat('') }} />
      </Row>
      <Col w={small ? 'fill' : W} gap={0}>{log.map(l => <Row key={l.id} w="fill" minH={34} gap={14} border="line" borders="t"><Text color="muted" w={84}>{l.day}</Text>
        <Text grow>{l.what}</Text><Icon name="close" size={14} color="muted" label={`Remove ${l.what}`} onPress={() => log.remove(l.id)} /></Row>)}</Col>
    </Col>
  )
}
