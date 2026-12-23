export const page = { title: 'Peak line', icon: 'mountain', about: 'Your summits side by side, at true height', style: {
  dark: false, colors: { bg: '#f8dcc8', surface: '#fff4ea', raised: '#f1c6ab', line: '#d9a184', text: '#2a1d33', muted: '#6f5560', accent: '#d0502f', onAccent: '#fff5ec', bad: '#a92a1a' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 18, card: 16 } } }
export const samples = { './peaks': [['Knott End', 612, '2021-04-18', 'First one with Ada on my back'], ['High Carrow', 978, '2022-09-03', 'Wind took the hat'],
  ['Little Tarn Edge', 731, '2023-05-27', ''], ['Monte Vell', 2416, '2024-08-14', 'Up at three, on top at sunrise'], ['Dent of Orsola', 3082, '', 'Needs a guide and a rope'],
  ['Halvorhorn', 1874, '2025-07-02', 'Fog, then not'], ['The Saddle Stone', 1352, '2025-10-11', 'Larches gone yellow'], ['Grey Sister', 2790, '', 'Hut opens in June'],
    ['Kestrel Down', 344, '2026-02-08', 'Lunch in the lee of the wall']].map(([name, m, on, note]) => ({ name, m, on, note })) }
const LAYERS = ['#e9a98f', '#b9697a', '#6b4668', '#3a2a49']
const jag = (s, i) => Math.abs(Math.sin(s * 12.9898 + i * 78.233) * 43758.5453) % 1

export default function Peaks() {
  const peaks = useRecords('./peaks', { sort: 'm' }), small = screen.narrow
  const [on, setOn] = useState(null)
  const [draft, setDraft] = useState(null)
  const [drawn, setDrawn] = useState('height')
  // By height, or with the highest in the middle as a range would stand.
  const list = drawn === 'height' ? [...peaks] : [...peaks.filter((_, i) => i % 2 === 0), ...peaks.filter((_, i) => i % 2).toReversed()],
    p = peaks.get(on) ?? peaks.findLast(q => q.on) ?? peaks[0]
  const step = small ? 74 : Math.max(96, (screen.width - 160) / Math.max(1, list.length)),
    W = Math.max(screen.width, list.length * step + (small ? 90 : 160)),
    H = small ? 470 : Math.max(420, screen.height - 210),
      top = Math.max(1000, ...peaks.map(q => q.m)) * 1.12, y = m => H - m / top * (H - 60), x = i => (small ? 60 : 110) + (i + .3) * step
  const done = peaks.filter(q => q.on),
    sum = done.reduce((a, q) => a + q.m, 0), next = peaks.filter(q => !q.on)[0]
  const body = (q, i, half) => { const px = x(i), py = y(q.m), L = []; for (let k = 1; k <= 5; k++) L.push([px - half * k / 5 - (jag(q.m, k) - .5) * 14, py + (H - py) * k / 5 * (.86 + jag(q.m, k) * .2)]); const R = []; for (let k = 1; k <= 5; k++) R.push([px + half * k / 5 + (jag(q.m, k + 9) - .5) * 14, py + (H - py) * k / 5 * (.86 + jag(q.m, k + 9) * .2)]); return [...L.toReversed(), [px, py], ...R, [px + half * 1.3, H + 20], [px - half * 1.3, H + 20]] }
  const save = () => { const m = Number(draft.m); if (!draft.name.trim() || !(m > 0)) { app.notify('A summit needs a name and its metres'); return } const { id, ...f } = draft; setOn(id ? (peaks.put(id, { ...f, m }), id) : peaks.add({ ...f, m })); setDraft(null) }
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Stack w="fill" h={H} bg={{ from: '#b9cfe0', via: '#f7d8c0', to: '#f3ab84' }} clip>
        <Scroll dir="x" w="fill" h={H} gap={0}>
          <Draw w={W} h={H} label="All summits" onPress={e => { const i = Math.round((e.x - (small ? 60 : 110)) / step - .3); if (list[i]) setOn(list[i].id) }}>
            <Circle cx={W * .72} cy={H * .42} r={small ? 38 : 58} fill="#fff1dc" />
            {[500, 1000, 1500, 2000, 2500, 3000, 4000, 5000].filter(m => m < top && (top < 3500 || m % 1000 === 0)).map(m => <Fragment key={m}><Line x1={0} x2={W} y1={y(m)} y2={y(m)} stroke="text" strokeW={1} opacity={0.14} />
              <Label x={14} y={y(m) - 5} size={12} color="muted">{m}</Label></Fragment>)}
            {[...list.keys()].sort((a, b) => list[b].m - list[a].m).map(i => { const q = list[i], tone = LAYERS[3 - Math.min(3, Math.floor(q.m / top * 4.2))], me = q === p; return <Fragment key={q.id}><Poly closed points={body(q, i, 60 + (H - y(q.m)) * .42)} fill={me ? 'accent' : tone} motion="smooth" />
              {q.m > 1500 && <Poly closed points={[[x(i), y(q.m)], [x(i) - 17, y(q.m) + 34], [x(i) - 6, y(q.m) + 27], [x(i) + 2, y(q.m) + 38], [x(i) + 9, y(q.m) + 26], [x(i) + 17, y(q.m) + 33]]} fill="#fff4ea" />}</Fragment> })}
            {list.map((q, i) => <Fragment key={q.id + 'l'}>{q.on ? <><Line x1={x(i)} x2={x(i)} y1={y(q.m)} y2={y(q.m) - 26} stroke="text" strokeW={2} />
              <Path d={`M${x(i)} ${y(q.m) - 26}l15 5l-15 6Z`} fill="accent" /></> : <Circle cx={x(i)} cy={y(q.m) - 9} r={4} stroke="text" strokeW={1.6} />}
              {(q === p || !small && step > 90) && <Label x={x(i)} y={y(q.m) - 36} anchor="center" size={13} weight={q === p ? 700 : 500}>{q.name}</Label>}</Fragment>)}
          </Draw>
        </Scroll>
        <Row x={small ? 20 : 44} y={small ? 18 : 30} w={small ? screen.width - 40 : 560} align="end" gap={14}><Text size={small ? 44 : 72} weight={600} leading={0.95} track={-3}>{sum.toLocaleString('en-US')}</Text>
          <Text size={16} leading={1.3}>metres of summits{'\n'}on {done.length} {done.length === 1 ? 'day' : 'days'}</Text></Row>
      </Stack>
      <Row w="fill" grow wrap={small} bg="surface" pad={small ? 20 : [44, 26]} gap={small ? 18 : 40}>
        {p ? <Col grow gap={4} minW={small ? screen.width - 40 : 0}><Row gap={12} align="baseline"><Text size={small ? 28 : 36} weight={600} leading={1.1}>{p.name}</Text>
          <Text size={20} color="muted">{p.m} m</Text></Row>
          <Text size={17} color="muted">{p.on ? `${p.on}. ` : 'Not yet. '}{p.note}{!p.on && done.length > 0 ? ` ${Math.max(0, p.m - done.at(-1).m)} m higher than your highest.` : ''}</Text></Col> : <Text grow size={18}>Add the first hill you walked up.</Text>}
        <Row gap={8} wrap>{p && <Button size="lg" kind={p.on ? 'plain' : 'primary'} icon={p.on ? 'undo' : 'flag'} onPress={() => peaks.put(p.id, { on: p.on ? '' : today() })}>{p.on ? 'Not climbed' : 'On top today'}</Button>}{p && <Button size="lg" icon="edit" label={`Change ${p.name}`} onPress={() => setDraft(p)} />}
          <Button size="lg" icon="layers" label="Order by height, or as a range" onPress={() => setDrawn(drawn === 'height' ? 'range' : 'height')} />
          <Button size="lg" kind={p?.on ? 'primary' : 'plain'} icon="plus" onPress={() => setDraft({ name: '', m: '', on: '', note: '' })}>Summit</Button></Row>
      </Row>
      {draft && <Dialog title={draft.id ? 'Change summit' : 'New summit'} onClose={() => setDraft(null)} actions={<>{draft.id && <Button kind="danger" onPress={() => { peaks.remove(draft.id); setDraft(null) }}>Delete</Button>}
        <Button kind="primary" onPress={save}>Save</Button></>}>
        <Row w="fill" gap={12}><Field grow label="Name" value={draft.name} onChange={v => setDraft({ ...draft, name: v })} focus />
          <Field w={100} type="number" label="Metres" value={String(draft.m)} onChange={v => setDraft({ ...draft, m: v })} /></Row>
          <Field label="Climbed on" help="Leave empty for one you still want" value={draft.on} onChange={v => setDraft({ ...draft, on: v })} placeholder={today()} />
            <Field label="Note" value={draft.note} onChange={v => setDraft({ ...draft, note: v })} /></Dialog>}
    </Col>
  )
}
