export const page = { title: 'Plakat', icon: 'layout', about: 'Posters on a strict grid', style: {
  dark: false, colors: { bg: '#ffffff', surface: '#ffffff', raised: '#f0f0ee', line: '#111111', text: '#111111', muted: '#666663', accent: '#e4251b', onAccent: '#ffffff' },
  fonts: { body: 'sans', title: 'sans' }, radius: { control: 0, card: 0, pill: 0 }, control: { h: 34, touch: 44, pad: 12 } } }

export const samples = { './posters': [
  { title: 'Musik im Raum', line: 'Six evenings of new music', when: '9 – 14 March 2027', where: 'Tonhalle, small hall', form: 'Arcs', tone: 0 },
  { title: 'Concrete', line: 'Letters without pictures', when: 'Until 30 May', where: 'Museum of Print, room 4', form: 'Steps', tone: 1 },
  { title: 'Light Matter', line: 'Photograms 1922 to 1968', when: '2 – 27 June', where: 'Kunsthalle, north wing', form: 'Disc', tone: 2 },
  { title: 'Der Film', line: 'Documentary week', when: '4 – 10 October', where: 'Kino Rex, doors at 19.30', form: 'Beams', tone: 3 },
] }
const TONES = [['#e4251b', '#ffffff', '#111111'], ['#f3f1ea', '#111111', '#e4251b'], ['#f5c400', '#111111', '#ffffff'], ['#111111', '#ffffff', '#e4251b'], ['#1546c0', '#ffffff', '#f5c400']]
const FORMS = ['Arcs', 'Steps', 'Disc', 'Beams', 'None']

// The poster is 500 by 707 units: four columns with a margin of 28. `top` is where the words end.
function Art({ form, ink, hot, top }) {
  const high = 679 - top, k = high / 440
  if (form === 'Arcs') return [0, 1, 2, 3, 4, 5].map(i => <Arc key={i} cx={28} cy={679} r={(60 + i * i * 9 + i * 34) * k} from={-88 + i * 4} to={-88 + 40 + i * 9} stroke={i === 3 ? hot : ink} strokeW={(9 + i * 7) * k} cap="butt" />)
  if (form === 'Steps') return [0, 1, 2, 3, 4, 5, 6].map(i => <Rect key={i} x={28 + i * 63.4} y={679 - high * (i + 2) / 8} w={63.4} h={high * (i + 2) / 8} fill={i === 5 ? hot : ink} opacity={i === 5 ? 1 : 0.16 + i * 0.13} />)
  if (form === 'Disc') return <><Circle cx={472 - high / 2} cy={679 - high / 2} r={high / 2} fill={ink} /><Circle cx={472 - high * 0.68} cy={679 - high * 0.6} r={high * 0.27} fill={hot} /><Circle cx={472 - high * 0.3} cy={679 - high * 0.24} r={high * 0.09} fill={hot} /></>
  if (form === 'Beams') return [0, 1, 2, 3, 4, 5, 6, 7].map(i => <Poly key={i} closed points={[[500, top + i * 26 * k], [500, top + 4 + i * 30 * k], [28, 700 - i * 4 + i * i], [28, 692 - i * 10 + i * i]]} fill={i === 2 ? hot : ink} />)
  return null
}
function Poster({ p, w, onPress }) {
  const [bg, ink, hot] = TONES[p.tone] ?? TONES[0]
  const lines = (p.title || 'Untitled').split(/\s+/).slice(0, 4), long = Math.max(...lines.map(l => l.length)), size = Math.min(128, 444 / (long * 0.56), 300 / lines.length), foot = 72 + size * 0.88 * lines.length
  return (
    <Draw w={w} h={Math.round(w * 1.414)} view={[500, 707]} bg={bg} label={`Poster ${p.title}`} onPress={onPress}>
      <Art form={p.form} ink={ink} hot={hot} top={foot + 26} />
      {lines.map((l, i) => <Label key={i} x={28 - size * 0.05} y={34 + size * 0.86 + i * size * 0.88} size={size} weight={700} track={-size * 0.045} color={ink}>{l}</Label>)}
      {[p.line, p.when, p.where].map((t, i) => <Label key={i} x={i ? 258 : 28} y={i === 2 ? foot : foot - 18} size={14.5} weight={i === 1 ? 700 : 500} color={ink}>{t ?? ''}</Label>)}
    </Draw>
  )
}

export default function Plakat() {
  const posters = useRecords('./posters')
  const [openId, setOpenId] = useSaved('open', 's1')
  const [rules, setRules] = useState(false)
  const slim = screen.narrow, p = posters.get(openId) ?? posters[0]
  const set = f => posters.put(p.id, f)
  const add = () => setOpenId(posters.add({ title: 'New Title', line: 'What it is', when: 'When', where: 'Where', form: 'Disc', tone: posters.length % 5 }))
  const high = slim ? 0 : screen.height - 72, w = slim ? screen.width - 32 : Math.min(560, Math.round(high / 1.414))
  const Line = ({ name, k }) => (
    <Row w="fill" gap={12} minH={slim ? 46 : 40} border="line" borders="t"><Text size="sm" color="muted" w={64}>{name}</Text><Entry grow label={name} value={p[k] ?? ''} weight={600} onChange={v => set({ [k]: v })} /></Row>
  )
  const row = (
    <Grid cols={slim ? 4 : 5} gap={12}>
      <Col w={slim ? 80 : 84} h={slim ? 113 : 119} border="line" align="center" justify="center" label="New poster" onPress={add}><Icon name="plus" /></Col>
      {posters.map(q => <Col key={q.id} gap={6} label={`Open ${q.title}`} onPress={() => setOpenId(q.id)}><Poster p={q} w={slim ? 80 : 84} /><Col w={slim ? 80 : 84} h={3} bg={q.id === p?.id ? 'accent' : 'bg'} /></Col>)}
    </Grid>
  )
  if (!p) return <Page title="Plakat"><Empty icon="layout" title="No posters yet" action={<Button kind="primary" onPress={add}>Set the first one</Button>} /></Page>
  const Side = slim ? Col : Row
  return (
    <Side w="fill" minH={screen.height} gap={slim ? 24 : 56} pad={slim ? 16 : [36, 36]} align="start">
      <Stack w={w} h={Math.round(w * 1.414)} shadow={{ y: 14, blur: 40, color: '#00000038' }}>
        <Poster p={p} w={w} />
        {rules && <Draw w={w} h={Math.round(w * 1.414)} view={[500, 707]}>
          {[0, 1, 2, 3].map(i => <Rect key={i} x={28 + i * 115} y={28} w={99} h={651} fill="#00a0ff33" />)}{[0, 1, 2, 3, 4, 5].map(i => <Line2 key={i} y={28 + i * 130.2} />)}
        </Draw>}
      </Stack>
      <Col grow={!slim} gap={28} h={slim ? undefined : Math.round(w * 1.414)}>
        <Row w="fill" align="start">
          <Text size={slim ? 34 : 52} weight={700} leading={0.95} track={-1.5} grow>{'Plakat'}</Text>
          <Button kind="quiet" icon="grid" label="Show the grid" onPress={() => setRules(!rules)}>Grid</Button>
          <Button kind="quiet" icon="trash" label="Delete poster" onPress={() => posters.remove(p.id)} />
        </Row>
        <Col gap={0} border="line" borders="b"><Line name="Title" k="title" /><Line name="Line" k="line" /><Line name="When" k="when" /><Line name="Where" k="where" /></Col>
        <Row w="fill" gap={slim ? 14 : 18} wrap>{FORMS.map(f => <Text key={f} size={slim ? 19 : 24} weight={700} color={p.form === f ? 'accent' : 'text'} track={-0.5} onPress={() => set({ form: f })}>{f}</Text>)}</Row>
        <Row w="fill" gap={0}>{TONES.map(([a, b, c], i) => <Row key={i} grow h={48} bg={a} align="end" border={p.tone === i ? 'text' : 'raised'} borderW={p.tone === i ? 3 : 1} label={`Colours ${i + 1}`} onPress={() => set({ tone: i })}><Col grow h={12} bg={b} /><Col grow h={12} bg={c} /></Row>)}</Row>
        {!slim && <Space />}
        {row}
      </Col>
    </Side>
  )
}
const Line2 = ({ y }) => <Line x1={0} x2={500} y1={y} y2={y} stroke="#00a0ff88" strokeW={1} />
