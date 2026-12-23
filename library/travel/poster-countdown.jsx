export const page = { title: 'Poster countdown', icon: 'image', about: 'A travel poster that counts the days', style: {
  dark: true, colors: { bg: '#14213d', surface: '#fdf3dd', raised: '#f3e3c0', line: '#d8c497', text: '#1f1a12', muted: '#6b5f48', accent: '#c8452b', onAccent: '#fff5e6', bad: '#b8321c' },
  fonts: { body: 'geo', title: 'display' }, radius: { control: 4, card: 6 } } }
export const samples = { './trips': [{ place: 'Lake Orsola', line: 'By the noon steamer', day: today(23), scene: 'lake' }, { place: 'Monte Vell', line: 'First snow, last bus', day: today(58), scene: 'peak' },
  { place: 'Sidi Karam', line: 'Two nights in the dunes', day: today(121), scene: 'dune' }, { place: 'Port Avel', line: 'Boats, bread, long evenings', day: today(190), scene: 'coast' }] }
const INK = { lake: ['#f6c56b', '#ef8a4b', '#d95d39', '#2c5f77', '#1a3f55', '#fff1cf'], peak: ['#9fd0d6', '#e8f0e4', '#5a8aa0', '#325a75', '#1d3a52', '#ffffff'], dune: ['#f3a14d', '#fbd28b', '#d4702f', '#a84a24', '#6f2c1c', '#fff0cf'], coast: ['#f4d9b0', '#f7ecd0', '#2f8f9d', '#1c6b7d', '#f0634a', '#153e4b'] }
const ridge = (w, h, y, high, n, seed) => { if (w < h) { n = Math.ceil(n * .55); high *= .8 } let d = `M0 ${h}L0 ${y}`; for (let i = 1; i <= n; i++) { const r = Math.abs(Math.sin(seed * 12.9 + i * 78.2)) ; d += `L${(w * i / n).toFixed(0)} ${(y - high * (i % 2 ? .45 + r * .55 : r * .3)).toFixed(0)}` } return d + `L${w} ${h}Z` }
const swell = (w, h, y, a, k, s) => { let d = `M0 ${h}`; for (let i = 0; i <= 24; i++) d += `L${(w * i / 24).toFixed(0)} ${(y + Math.sin(i / 24 * k + s) * a).toFixed(0)}`; return d + `L${w} ${h}Z` }

function Scene({ kind, w, h }) {
  const c = INK[kind], cx = w * (w > h ? .68 : .6), r = Math.min(w, h) * .19
  return (
    <>
      <Rect x={0} y={0} w={w} h={h} fill={{ from: c[0], to: c[1] }} />
      {kind !== 'peak' && Array.from({ length: 14 }, (_, i) => { const a = (i * 13.8 - 180) * Math.PI / 180, b = a + .11, R = w + h; return <Poly key={i} closed points={[[cx, h * .46], [cx + Math.cos(a) * R, h * .46 + Math.sin(a) * R], [cx + Math.cos(b) * R, h * .46 + Math.sin(b) * R]]} fill={c[5]} opacity={0.16} /> })}
      <Circle cx={cx} cy={h * (kind === 'peak' ? .24 : .46)} r={kind === 'peak' ? r * .6 : r} fill={c[5]} />
      {kind === 'lake' && <><Path d={ridge(w, h, h * .6, h * .3, 9, 3)} fill={c[2]} /><Path d={ridge(w, h, h * .63, h * .16, 13, 8)} fill={c[3]} /><Rect x={0} y={h * .63} w={w} h={h} fill={c[4]} />
        {[0, 1, 2, 3, 4, 5].slice(0, w < h ? 2 : 6).map(i => <Rect key={i} x={cx - r * (1 - i * .13)} y={h * (.655 + i * .035)} w={r * 2 * (1 - i * .13)} h={h * .011} fill={c[0]} opacity={0.9 - i * .12} />)}
        <Path d={`M${cx - r * .75} ${h * .62}h${r * 1.4}l${-r * .2} ${h * .03}h${-r}Z M${cx - r * .3} ${h * .62}v${-h * .035}h${r * .55}v${h * .035}Z M${cx} ${h * .585}v${-h * .05}h${r * .13}v${h * .05}Z`} fill={c[5]} /></>}
      {kind === 'peak' && <><Path d={ridge(w, h, h * .75, h * .34, 7, 5)} fill={c[2]} /><Path d={`M${cx - w * .3} ${h}L${cx} ${h * .28}L${cx + w * .34} ${h}Z`} fill={c[3]} />
        <Path d={`M${cx} ${h * .28}L${cx - w * .3 * .3} ${h * .5}L${cx - w * .03} ${h * .45}L${cx + w * .015} ${h * .52}L${cx + w * .06} ${h * .44}L${cx + w * .34 * .29} ${h * .49}Z`} fill={c[5]} /><Path d={ridge(w, h, h * .86, h * .1, 26, 2)} fill={c[4]} /></>}
      {kind === 'dune' && <><Path d={swell(w, h, h * .6, h * .06, 5, 1)} fill={c[2]} /><Path d={swell(w, h, h * .7, h * .08, 4, 3.4)} fill={c[3]} /><Path d={swell(w, h, h * .84, h * .06, 6, 5)} fill={c[4]} /></>}
      {kind === 'coast' && <><Rect x={0} y={h * .56} w={w} h={h} fill={c[2]} /><Path d={swell(w, h, h * .7, h * .012, 30, 0)} fill={c[3]} /><Path d={swell(w, h, h * .84, h * .012, 26, 2)} fill={c[5]} />
        {[[.42, 1], [.62, 1.5], [.86, .8]].map(([x, s], i) => <Fragment key={i}><Path d={`M${w * x} ${h * .66}v${-h * .13 * s}l${h * .075 * s} ${h * .12 * s}Z`} fill={i === 1 ? c[4] : '#ffffff'} />
          <Path d={`M${w * x - h * .035 * s} ${h * .67}h${h * .12 * s}l${-h * .02 * s} ${h * .018 * s}h${-h * .08 * s}Z`} fill="#ffffff" /></Fragment>)}</>}
    </>
  )
}

export default function Poster() {
  const trips = useRecords('./trips', { sort: 'day' }), small = screen.narrow
  const [open, setOpen] = useState(null)
  const [draft, setDraft] = useState(null)
  const t = trips.get(open) ?? trips.find(x => x.day >= today()) ?? trips.at(-1), W = screen.width, H = screen.height
  const days = t && Math.round((Date.parse(t.day) - Date.parse(today())) / 864e5), dark = t && t.scene === 'coast' ? '#153e4b' : t?.scene === 'peak' ? '#12324a' : '#4a1c10'
  const step = d => t && setOpen(trips[(trips.indexOf(t) + d + trips.length) % trips.length]?.id)
  useKey('left', () => step(-1)); useKey('right', () => step(1))
  const save = () => { if (!draft.place.trim() || !/^\d{4}-\d\d-\d\d$/.test(draft.day)) { app.notify('A poster needs a place and a date'); return } const { id, ...f } = draft; setOpen(id ? (trips.put(id, f), id) : trips.add(f)); setDraft(null) }
  return (
    <Stack w="fill" h={H} clip bg="bg">
      {t && <Draw key={t.id} x={0} y={0} w={W} h={H} label={t.place}><Scene kind={t.scene} w={W} h={H} /></Draw>}
      {t && <Col x={small ? 22 : 56} y={small ? 28 : 40} w={small ? W - 44 : W * .62} gap={small ? 6 : 8}>
        <Text font="display" upper size={small ? 62 : Math.min(148, W * 1.05 / Math.max(6, t.place.length))} leading={1.02} color={dark}>{t.place}</Text>
        <Text size={small ? 17 : 22} weight={500} color={dark}>{t.line}</Text>
      </Col>}
      {t && <Row x={small ? 22 : 56} y={H - (small ? 214 : 212)} w={small ? W - 44 : 700} align="end" gap={16}>
        <Text font="display" size={small ? 104 : 150} leading={0.95} color="#fff5e0">{Math.abs(days)}</Text>
        <Col w="hug" gap={0} pad={[0, 0, small ? 8 : 14, 0]}><Text size={small ? 20 : 26} weight={600} color="#fff5e0">{days === 0 ? 'days: it is today' : days < 0 ? 'days since' : days === 1 ? 'day to go' : 'days to go'}</Text><Text size={16} color="#fff5e0">{[[Math.floor(Math.abs(days) / 7), 'week'], [Math.abs(days) % 7, 'day']].map(([v, w]) => `${v} ${w}${v === 1 ? '' : 's'}`).join(' and ')}</Text></Col>
      </Row>}
      {!t && <Col w="fill" h="fill" justify="center"><Styled with={{ colors: { text: '#fdf3dd', muted: '#cbbf9f' } }}><Empty icon="map" title="No posters yet">Name a place and the day you leave.</Empty></Styled></Col>}
      <Row x={0} y={H - 72} w={W} h={72} pad={[small ? 16 : 56, 0]} gap={8} bg="#120d08/55">
        <Scroll dir="x" grow gap={6}>{trips.map(x => <Row key={x.id} h={40} pad={[12, 0]} radius={4} bg={x === t ? 'surface' : 'surface/15'} onPress={() => setOpen(x.id)} label={x.place} motion="smooth"><Text lines={1} weight={500} color={x === t ? 'text' : '#fff5e0'}>{x.place}</Text></Row>)}</Scroll>
        {t && <Button h={40} icon="edit" label="Change poster" onPress={() => setDraft(t)} />}<Button h={40} kind="primary" icon="plus" label="New poster" onPress={() => setDraft({ place: '', line: '', day: today(30), scene: 'coast' })} />
      </Row>
      {draft && <Dialog title={draft.id ? 'Change poster' : 'New poster'} onClose={() => setDraft(null)} actions={<>{draft.id && <Button kind="danger" onPress={() => { trips.remove(draft.id); setDraft(null) }}>Delete</Button>}<Button kind="primary" onPress={save}>Hang it</Button></>}>
        <Field label="Place" value={draft.place} onChange={v => setDraft({ ...draft, place: v })} focus /><Field label="A line under it" value={draft.line} onChange={v => setDraft({ ...draft, line: v })} />
          <Field label="You leave on" help="Year, month, day: 2027-05-14" value={draft.day} onChange={v => setDraft({ ...draft, day: v })} />
        <Grid cols={4} gap={8}>{Object.keys(INK).map(k => <Stack key={k} w="fill" h={92} radius={4} clip border={draft.scene === k ? 'accent' : 'line'} borderW={draft.scene === k ? 3 : 1} onPress={() => setDraft({ ...draft, scene: k })} label={k}><Draw w={small ? 80 : 90} h={92} x={0} y={0}><Scene kind={k} w={small ? 80 : 90} h={92} /></Draw></Stack>)}</Grid>
      </Dialog>}
    </Stack>
  )
}
