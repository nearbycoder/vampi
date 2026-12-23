export const page = { title: 'Reunion lights', icon: 'house', about: 'Who is still on the road, and which windows are lit', style: {
  dark: true, colors: { bg: '#141a33', surface: '#1d2545', raised: '#29335c', line: '#3d4a7a', text: '#f6eedd', muted: '#a9b2d3', accent: '#ffc35c', onAccent: '#1a1d2e', bad: '#ff9b8c' },
  fonts: { body: 'geo', title: 'didone' }, radius: { control: 20, card: 16 }, sizes: { md: 15, sm: 14 } } }
export const samples = { './parties': [['Tante Mirjam', 1, '11:30', 'Train, needs fetching', 'Blue room', true], ['The Okellos', 4, '12:15', 'Own car', 'Attic', true], ['Cousin Raf', 1, '13:40', 'Bus to the crossroads', 'Sofa', false], ['Leonor and Bas', 2, '15:00', 'Own car', 'Green room', false], ['Grandad Piet', 1, '15:30', 'Fetched by Bas', 'Downstairs', false], ['The Sundarams', 3, '17:20', 'Train, needs fetching', 'Garden house', false], ['Uncle Magnus', 1, '19:45', 'Late ferry', 'Study', false]].map(([name, n, at, by, room, here]) => ({ name, n, at, by, room, here })) }
const min = t => { const [h, m] = String(t).split(':').map(Number); return (h || 0) * 60 + (m || 0) }

export default function Reunion() {
  const parties = useRecords('./parties', { sort: 'at' }), small = screen.narrow
  const [name, setName] = useSaved('name', 'The Vermeers, all of us')
  const [on, setOn] = useState(null)
  const [draft, setDraft] = useState(null)
  const road = parties.filter(p => !p.here), home = parties.filter(p => p.here), sum = l => l.reduce((a, p) => a + p.n, 0), p = parties.get(on)
  const W = small ? screen.width : screen.width, H = small ? 640 : Math.max(470, screen.height - 280), hx = small ? W * .5 : W * .8, hy = H - (small ? 74 : 96), hw = small ? 210 : 270
  // The road winds up from the house to the horizon. Whoever comes soonest is nearest.
  const at = f => (small ? [W * .5 + Math.sin(f * 7.2) * W * .3 * (1 - f * .45), hy - 130 - f * (H - 350)] : [hx - 190 - f * (W * .7 - 130), hy - 6 - Math.sin(f * 3.1) * H * .2 - f * H * .42 + Math.sin(f * 9) * 22])
  const first = road.length ? min(road[0].at) : 0, last = road.length ? min(road.at(-1).at) : 0, place = q => { const f = last > first ? (min(q.at) - first) / (last - first) : .3, i = road.indexOf(q) / Math.max(1, road.length - 1); return .08 + (f + i) / 2 * .88 }
  const line = Array.from({ length: 41 }, (_, i) => at(i / 40).map(v => v.toFixed(1)).join(' ')).join('L')
  const lit = sum(home), panes = Array.from({ length: 12 }, (_, i) => i)
  const save = () => { if (!draft.name.trim() || !/^\d{1,2}:\d\d$/.test(draft.at)) { app.notify('A name and a time, as 16:20'); return } const { id, ...f } = draft; f.at = f.at.padStart(5, '0'); setOn(id ? (parties.put(id, f), id) : parties.add(f)); setDraft(null) }
  const fetch = road.filter(q => /needs fetching/i.test(q.by))
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Stack w={W} h={H}>
        <Draw x={0} y={0} w={W} h={H}>
          <Rect x={0} y={0} w={W} h={H} fill={{ from: '#0f1430', via: '#2b2f62', to: '#7a4a6a', angle: 180 }} />
          {Array.from({ length: 46 }, (_, i) => <Circle key={i} cx={(i * 197.3) % W} cy={(i * 83.7) % (H * .5)} r={i % 5 ? .9 : 1.6} fill="#f6eedd" opacity={0.35 + i % 4 * .15} />)}
          <Path d={`M0 ${H * .52}Q${W * .2} ${H * .38} ${W * .42} ${H * .5}T${W} ${H * .42}V${H}H0Z`} fill="#232a52" /><Path d={`M0 ${H * .72}Q${W * .3} ${H * .5} ${W * .6} ${H * .68}T${W} ${H * .62}V${H}H0Z`} fill="#1a2145" /><Path d={`M0 ${hy + 4}Q${W * .5} ${hy - 26} ${W} ${hy + 2}V${H}H0Z`} fill="#10152f" />
          <Path d={'M' + line} stroke="#565f95" strokeW={small ? 9 : 11} /><Path d={'M' + line} stroke="#141a33" strokeW={1.5} dash={[7, 9]} />
          <Rect x={hx - hw / 2} y={hy - 92} w={hw} h={100} fill="#0a0d20" /><Path d={`M${hx - hw / 2 - 16} ${hy - 92}L${hx - hw * .32} ${hy - 150}H${hx + hw * .32}L${hx + hw / 2 + 16} ${hy - 92}Z`} fill="#0a0d20" /><Rect x={hx + hw * .16} y={hy - 176} w={20} h={40} fill="#0a0d20" />
          {panes.map(i => { const cw = hw / 6, x = hx - hw / 2 + cw * (i % 6) + 7, y = hy - 82 + Math.floor(i / 6) * 42, yes = i < lit; return <Fragment key={i}><Rect x={x} y={y} w={cw - 14} h={27} r={2} fill={yes ? 'accent' : '#1d2545'} motion="smooth" /><Path d={`M${x + (cw - 14) / 2} ${y}v27M${x} ${y + 13}h${cw - 14}`} stroke="#0a0d20" strokeW={2} /></Fragment> })}
          {road.map(q => { const [x, y] = at(place(q)), big = q.id === on; return <Fragment key={q.id}><Circle cx={x} cy={y} r={big ? 26 : 19} fill="accent" opacity={0.16} motion="smooth" /><Circle cx={x - 4} cy={y} r={big ? 6 : 4.5} fill="accent" /><Circle cx={x + 6} cy={y} r={big ? 6 : 4.5} fill="accent" /></Fragment> })}
        </Draw>
        <Col x={small ? 18 : 48} y={small ? 20 : 34} w={small ? W - 36 : 560} gap={2}><Entry w="fill" value={name} onChange={setName} label="Whose reunion" color="muted" size={16} /><Text font="title" size={small ? 34 : 52} weight={700} leading={1.03}>{!parties.length ? 'Nobody is invited yet' : !road.length ? 'Every light is on' : `${sum(road)} still on the road`}</Text>
          {road[0] && <Text size={17}>{road[0].name} next, at {road[0].at}.{fetch.length ? ` Fetch ${fetch.map(q => q.name).join(' and ')}.` : ''}</Text>}</Col>
        {road.map((q, i) => { const [x, y] = at(place(q)), left = small ? x > W * .55 : false, w = small ? 128 : 124; return <Col key={q.id} x={Math.max(4, Math.min(W - w - 4, small ? (left ? x - w - 18 : x + 20) : x - w / 2))} y={small ? y - 20 : y + 18} w={w} align={small ? (left ? 'end' : 'start') : 'center'} gap={0} onPress={() => setOn(q.id === on ? null : q.id)} label={`${q.name}, ${q.at}`}><Text weight={600} lines={1} size={small ? 14 : 15}>{q.name}</Text><Text color="muted" size={14}>{q.at}</Text></Col> })}
        <Text x={hx - 80} y={hy + (small ? 22 : 30)} w={160} align="center" color="muted">{lit} at the house</Text>
      </Stack>
      <Row w="fill" wrap={small} gap={small ? 18 : 48} align="start" pad={small ? 18 : [48, 28]}>
        <Col w={small ? '100%' : 400} gap={12}>
          {p ? <><Text size={24} weight={600} leading={1.1}>{p.name}, {p.n}</Text><Text color="muted">{p.here ? 'Arrived' : `Expected ${p.at}`}. {p.by}. Sleeps in: {p.room || 'to be decided'}.</Text>
            <Row gap={8} wrap><Button kind="primary" size="lg" icon={p.here ? 'undo' : 'lamp'} onPress={() => parties.put(p.id, { here: !p.here })}>{p.here ? 'Not here yet' : 'They are here'}</Button><Button size="lg" onPress={() => setDraft(p)}>Change</Button></Row></>
            : <><Text size={20} weight={600}>Press a light on the road</Text><Text color="muted">When they arrive, their window in the house comes on.</Text><Button kind="primary" size="lg" icon="plus" onPress={() => setDraft({ name: '', n: 2, at: '', by: 'Own car', room: '', here: false })}>Someone else is coming</Button></>}</Col>
        <Grid w={small ? '100%' : undefined} cols={small ? 1 : 2} gap={small ? 0 : [36, 0]}>{parties.map(q => <Row key={q.id} w="fill" minH={small ? 44 : 34} gap={10} border="line" borders="b" onPress={() => setOn(q.id)} label={`Open ${q.name}`}><Dot tone={q.here ? 'accent' : 'line'} size={9} /><Text grow lines={1} weight={q.id === on ? 600 : 400}>{q.name}</Text><Text color="muted" lines={1}>{q.room || 'no bed yet'}</Text></Row>)}</Grid>
      </Row>
      {draft && <Dialog title={draft.id ? draft.name : 'On the way'} onClose={() => setDraft(null)} actions={<>{draft.id && <Button kind="danger" onPress={() => { parties.remove(draft.id); setOn(null); setDraft(null) }}>Not coming</Button>}<Button kind="primary" onPress={save}>Save</Button></>}>
        <Field label="Who" value={draft.name} onChange={v => setDraft({ ...draft, name: v })} focus /><Row w="fill" gap={16} align="end"><Field w={130} label="How many"><Stepper value={draft.n} min={1} max={12} onChange={n => setDraft({ ...draft, n })} /></Field><Field grow label="Arrives" placeholder="16:20" value={draft.at} onChange={v => setDraft({ ...draft, at: v })} /></Row>
        <Row w="fill" gap={12}><Field grow label="How" value={draft.by} onChange={by => setDraft({ ...draft, by })} /><Field grow label="Sleeps in" value={draft.room} onChange={room => setDraft({ ...draft, room })} /></Row></Dialog>}
    </Col>)
}
