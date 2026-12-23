export const page = { title: 'Mix revisions', icon: 'sliders', about: 'Fader levels of every mix, and what changed', style: {
  dark: true, colors: { bg: '#2f3a40', surface: '#3a474e', raised: '#4a5961', line: '#1d2529', text: '#eef1ee', muted: '#aebbbd', accent: '#e8503a', onAccent: '#1b0805', good: '#9fd08c' },
  fonts: { body: 'condensed', title: 'condensed' }, sizes: { xs: 13, sm: 15, md: 17, lg: 20 }, radius: { control: 3, card: 2 } } }
const STRIPS = [['Kick', '#2b6cb0'], ['Snare', '#2b6cb0'], ['Overheads', '#2b6cb0'], ['Bass', '#c08a1e'], ['Guitar L', '#3f8f5b'], ['Guitar R', '#3f8f5b'], ['Keys', '#7a5ea8'], ['Backing', '#c2410c'], ['Lead vocal', '#c2410c'], ['Master', '#d9dcd6']]
export const samples = { './mixes': [
  { at: 1, song: 'Glasshouse', note: 'First pass. Drums feel big, words get lost in the second verse.', by: 'Mara', levels: [-3, -4, -9, -5, -8, -8, -12, -14, -6, -1], pans: [0, 0, 0, 0, -70, 70, 20, 0, 0, 0] },
  { at: 2, song: 'Glasshouse', note: 'Vocal up, guitars wider and tucked in. Label wants more low end.', by: 'Noor', levels: [-3, -5, -10, -4, -10, -10, -12, -13, -4, -1], pans: [0, 0, 0, 0, -90, 90, 20, 0, 0, 0] },
  { at: 3, song: 'Glasshouse', note: 'Bass up a touch, keys back for the bridge. Snare still sharp at 3 kHz, ask for a softer one.', by: 'Mara', levels: [-2.5, -5.5, -10, -2.5, -10, -10, -9, -13, -3.5, -1], pans: [0, 0, 0, 0, -90, 90, 35, 0, 0, 0] } ] }
// The travel of a fader: ten decibels above zero, and the last tenth falls to silence.
const toY = db => db < -40 ? 0.98 : 0.06 + (10 - db) / 50 * 0.9, toDb = p => p > 0.97 ? -60 : Math.round(Math.max(-40, Math.min(10, 10 - (p - 0.06) / 0.9 * 50)) * 2) / 2
const say = db => db <= -60 ? 'off' : db > 0 ? '+' + db : String(db), diff = d => (d > 0 ? '+' : '') + Math.round(d * 10) / 10

function Strip({ i, mix, was, onLevel, onPan }) {
  const [name, tint] = STRIPS[i], h = screen.narrow ? 260 : 300, db = mix.levels[i], pan = mix.pans[i], a = (pan / 100 * 135 - 90) * Math.PI / 180
  return (
    <Col w={screen.narrow ? 74 : undefined} grow={!screen.narrow} align="center" gap={8} pad={[0, 12]} bg={name === 'Master' ? 'raised' : 'surface'} border="line" borders="r">
      <Draw w={46} h={46} label={`Pan of ${name}`} cursor="pointer" onPress={() => onPan(0)} onDrag={e => e.phase === 'move' && onPan(Math.round(Math.max(-100, Math.min(100, (e.x / e.w - 0.5) * 260)) / 5) * 5)}>
        <Circle cx={23} cy={24} r={18} fill="#161c1f" /><Circle cx={23} cy={23} r={14} fill={tint} /><Line x1={23 + Math.cos(a) * 4} y1={23 + Math.sin(a) * 4} x2={23 + Math.cos(a) * 13} y2={23 + Math.sin(a) * 13} stroke={name === 'Master' ? '#14191c' : '#ffffff'} strokeW={2.5} />
      </Draw>
      <Text size="xs" color="muted">{pan ? `${pan < 0 ? 'L' : 'R'} ${Math.abs(pan)}` : 'centre'}</Text>
      <Draw w={68} h={h} label={`Level of ${name}`} cursor="pointer" onDrag={e => onLevel(toDb(e.y / e.h))} onPress={e => onLevel(toDb(e.y / e.h))}>
        {[10, 5, 0, -5, -10, -20, -30, -40].map(d => <Fragment key={d}><Line x1={24} x2={d ? 30 : 48} y1={toY(d) * h} y2={toY(d) * h} stroke={d ? 'muted' : 'text'} strokeW={d ? 1 : 1.6} /><Label x={20} y={toY(d) * h} size={11} anchor="end" base="middle" color="muted">{Math.abs(d)}</Label></Fragment>)}
        <Rect x={37} y={6} w={5} h={h - 12} r={2.5} fill="#12171a" />
        {was && was.levels[i] !== db && <Rect x={26} y={toY(was.levels[i]) * h - 14} w={27} h={28} r={3} stroke="accent" strokeW={1.5} dash={[3, 3]} />}
        <Rect x={26} y={toY(db) * h - 14} w={27} h={28} r={3} fill={{ from: '#f2f3ef', via: '#b9beba', to: '#e4e6e1' }} stroke="#12171a" strokeW={1} motion="smooth" /><Line x1={27} x2={52} y1={toY(db) * h} y2={toY(db) * h} stroke="#12171a" strokeW={2} />
      </Draw>
      <Text size="lg" weight={600}>{say(db)}</Text>
      <Row w="fill" h={28} justify="center" bg="#f1efe6"><Text size="sm" weight={600} color="#1b1b1b" lines={1}>{name}</Text></Row>
    </Col>
  )
}
export default function MixRevisions() {
  const mixes = useRecords('./mixes', { sort: 'at' }), n = screen.narrow, Box = n ? Col : Row
  const [open, setOpen] = useSaved('open', 's3')
  const at = Math.max(0, mixes.findIndex(m => m.id === open)), mix = mixes[at], was = mixes[at - 1]
  const next = () => setOpen(mixes.add({ at: mixes.length ? mixes.at(-1).at + 1 : 1, song: mix?.song ?? 'Untitled', note: '', by: '', levels: mix?.levels ?? STRIPS.map(() => -10), pans: mix?.pans ?? STRIPS.map(() => 0) }))
  if (!mix) return <Col w="fill" minH={screen.height} justify="center"><Empty icon="sliders" title="No mixes yet" action={<Button kind="primary" onPress={next}>Start mix 1</Button>} /></Col>
  const set = (k, i, v) => mixes.put(mix.id, { [k]: mix[k].map((x, j) => j === i ? v : x) })
  const moved = was ? STRIPS.map(([name], i) => ({ name, d: mix.levels[i] - was.levels[i], p: mix.pans[i] !== was.pans[i] })).filter(x => x.d || x.p) : []
  return (
    <Col w="fill" minH={screen.height} gap={n ? 16 : 24} pad={n ? [0, 18] : [36, 32]}>
      <Row w="fill" gap={12} pad={n ? [14, 0] : 0} wrap={n}>
        <Entry grow minW={180} value={mix.song} onChange={song => mixes.put(mix.id, { song })} label="Song" size={n ? 32 : 44} weight={600} />
        <Row gap={4}>{mixes.map((m, i) => <Stack key={m.id} w={42} h={42} radius={3} bg={m.id === mix.id ? 'accent' : 'raised'} align="center" justify="center" onPress={() => setOpen(m.id)} label={`Mix ${i + 1}`}><Text size="lg" weight={600} color={m.id === mix.id ? 'onAccent' : 'text'}>{i + 1}</Text></Stack>)}<Button icon="plus" h={42} onPress={next}>Next mix</Button></Row>
      </Row>
      {n ? <Scroll dir="x" w="fill" gap={0} align="stretch">{STRIPS.map((_, i) => <Strip key={i} i={i} mix={mix} was={was} onLevel={v => set('levels', i, v)} onPan={v => set('pans', i, v)} />)}</Scroll>
        : <Row w="fill" gap={0} align="stretch" border="line" borders="tbl">{STRIPS.map((_, i) => <Strip key={i} i={i} mix={mix} was={was} onLevel={v => set('levels', i, v)} onPan={v => set('pans', i, v)} />)}</Row>}
      <Box w="fill" gap={n ? 16 : 40} pad={n ? [14, 0] : 0} align="start">
        <Col grow={!n} gap={8}><Text weight={600}>Notes on mix {at + 1}</Text><Input lines={3} placeholder="What to change next time" value={mix.note} onChange={note => mixes.put(mix.id, { note })} /></Col>
        <Col w={n ? 'fill' : 460} gap={8}>
          <Row w="fill"><Text grow weight={600}>{was ? `Moved since mix ${at}` : 'The first mix'}</Text><Button kind="quiet" size="sm" icon="trash" onPress={() => mixes.remove(mix.id)}>Remove mix</Button></Row>
          {moved.length ? <Row w="fill" gap={8} wrap>{moved.map(m => <Row key={m.name} h={30} gap={8} pad={[10, 0]} bg="surface"><Text>{m.name}</Text><Text weight={600} color={m.d > 0 ? 'good' : m.d < 0 ? '#ff9b88' : 'muted'}>{m.d ? `${diff(m.d)} dB` : 'panned'}</Text></Row>)}</Row> : <Text color="muted">{was ? 'Every fader stands where it stood.' : 'Set the faders, write a note, then start the next mix. Dashed outlines will show where they were.'}</Text>}
        </Col>
      </Box>
    </Col>
  )
}
