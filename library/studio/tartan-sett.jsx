export const page = { title: 'Tartan sett', icon: 'columns', about: 'Thread counts woven both ways', style: {
  dark: true, colors: { bg: '#17191a', surface: '#202324', raised: '#2c3031', line: '#40464a', text: '#f3f0e8', muted: '#a9aca6', accent: '#f3f0e8', onAccent: '#17191a' },
  fonts: { body: 'serif', title: 'serif' }, radius: { control: 2, card: 2 } } }

const DYES = { K: ['Black', '#141515'], B: ['Navy', '#1f3157'], A: ['Azure', '#5f8fb0'], G: ['Bottle', '#17452f'], M: ['Moss', '#6f7d3f'], R: ['Red', '#b32024'], Y: ['Yellow', '#e0b02c'], W: ['White', '#ece8dc'], T: ['Tan', '#a57c4f'] }
export const samples = { './setts': [
  { name: 'Harbour watch', sett: [['B', 24], ['K', 4], ['B', 4], ['K', 4], ['B', 4], ['K', 20], ['G', 22], ['K', 3], ['W', 3], ['K', 3], ['G', 22], ['K', 20], ['B', 22], ['K', 3], ['R', 4]] },
  { name: 'Rowan', sett: [['R', 40], ['G', 10], ['R', 4], ['G', 16], ['W', 2], ['G', 16], ['R', 4], ['B', 12], ['Y', 2]] },
  { name: 'Peat and heather', sett: [['T', 26], ['K', 4], ['T', 6], ['M', 24], ['A', 4], ['M', 6], ['W', 2]] },
  { name: 'Lowland check', sett: [['W', 18], ['K', 18]] },
] }
// The sett is mirrored at both ends, so it runs forwards and back without a seam.
const mirror = s => [...s, ...s.slice(1, -1).toReversed()]
const stripes = (sett, u, long) => { const one = mirror(sett), out = []; let x = 0; for (let i = 0; x < long && i < 400; i++) { const [c, n] = one[i % one.length]; out.push({ c, x, w: n * u }); x += n * u } return out }
const joined = (l, f) => { const by = {}; for (const s of l) by[s.c] = (by[s.c] ?? '') + f(s); return Object.entries(by) }

function Cloth({ sett, u, w, h, fine }) {
  const across = joined(stripes(sett, u, w), s => `M${s.x.toFixed(1)} 0h${(s.w + 0.4).toFixed(1)}V${h}h${(-s.w - 0.4).toFixed(1)}Z`), down = joined(stripes(sett, u, h), s => `M0 ${s.x.toFixed(1)}v${(s.w + 0.4).toFixed(1)}H${w}v${(-s.w - 0.4).toFixed(1)}Z`)
  return <>{across.map(([c, d]) => <Path key={'w' + c} d={d} fill={DYES[c][1]} />)}{down.map(([c, d]) => <Path key={'f' + c} d={d} fill={DYES[c][1]} opacity={0.5} />)}
    {fine && <Path d={Array.from({ length: Math.ceil((w + h) / 5) }, (_, i) => `M${i * 5} 0L${i * 5 - h} ${h}`).join('')} stroke="#000000" strokeW={1.2} opacity={0.16} />}</>
}

export default function TartanSett() {
  const setts = useRecords('./setts')
  const [openId, setOpenId] = useSaved('open', 's1')
  const [size, setSize] = useSaved('size', 2)
  const [on, setOn] = useState(0)
  const slim = screen.narrow, t = setts.get(openId) ?? setts[0], H = slim ? 400 : screen.height
  const start = () => { setOpenId(setts.add({ name: 'New tartan', sett: [['B', 20], ['G', 20], ['Y', 2]] })); setOn(0) }
  if (!t) return <Col w="fill" h={screen.height} justify="center"><Empty icon="columns" title="No setts in the book" action={<Button kind="primary" onPress={start}>Warp a new one</Button>} /></Col>
  const sett = t.sett, k = Math.min(on, sett.length - 1), [dye, count] = sett[k], save = s => setts.put(t.id, { sett: s }), total = sett.reduce((a, s) => a + s[1], 0), repeat = mirror(sett).reduce((a, s) => a + s[1], 0)
  const swap = f => save(sett.map((s, i) => (i === k ? f(s) : s)))
  const bar = (
    <Row w="fill" h={slim ? 56 : 64} gap={0} align="stretch">{sett.map(([c, n], i) => <Col key={i} grow={n + 3} h="fill" bg={DYES[c][1]} border={i === k ? 'text' : '#00000055'} borders={i === k ? undefined : 'r'} borderW={i === k ? 3 : 1} label={`${DYES[c][0]}, ${n} threads`} onPress={() => setOn(i)} />)}</Row>
  )
  const panel = (
    <Col w={slim ? 'fill' : 420} h={slim ? undefined : H} bg="bg" pad={slim ? [16, 20] : [36, 36]} gap={slim ? 20 : 26} justify={slim ? 'start' : 'between'}>
      <Col w="fill" gap={8}><Row w="fill"><Entry grow value={t.name} label="Name" size={slim ? 28 : 36} font="title" onChange={name => setts.put(t.id, { name })} /><Button kind="quiet" icon="trash" label="Delete sett" onPress={() => { setts.remove(t.id); setOn(0) }} /></Row>
        <Text color="muted" leading={1.6}>{sett.map(([c, n], i) => (i === 0 || i === sett.length - 1 ? `${c}/${n}` : `${c}${n}`)).join('  ')}</Text></Col>
      <Col w="fill" gap={18}>
        {bar}
        <Row w="fill" gap={10}><Col grow gap={0}><Text size={22}>{DYES[dye][0]}</Text><Text size="sm" color="muted">{`Stripe ${k + 1} of ${sett.length}`}</Text></Col><Stepper value={count} min={2} max={60} step={2} onChange={n => swap(s => [s[0], n])} /></Row>
        <Row w="fill" gap={slim ? 5 : 7}>{Object.entries(DYES).map(([c, [n, hex]]) => <Stack key={c} grow h={40} bg={hex} border={c === dye ? 'text' : 'line'} borderW={c === dye ? 3 : 1} align="center" justify="center" label={n} tip={n} onPress={() => swap(s => [c, s[1]])}><Text size="sm" weight={600} color={'WYTA'.includes(c) ? '#141515' : '#f3f0e8'}>{c}</Text></Stack>)}</Row>
        <Row w="fill" gap={8}><Button icon="plus" off={sett.length > 17} onPress={() => { save(sett.toSpliced(k + 1, 0, [dye === 'W' ? 'K' : 'W', 4])); setOn(k + 1) }}>Stripe after</Button><Button icon="minus" off={sett.length < 3} onPress={() => { save(sett.toSpliced(k, 1)); setOn(Math.max(0, k - 1)) }}>Remove</Button></Row>
      </Col>
      <Col w="fill" gap={12}>
        <Row w="fill"><Text color="muted" grow>Threads in the sett</Text><Text>{total}</Text></Row><Row w="fill"><Text color="muted" grow>Full repeat at 14 threads a cm</Text><Text>{`${(repeat / 14).toFixed(1)} cm`}</Text></Row>
        <Row w="fill" gap={14}><Text color="muted">Closer</Text><Col grow><Slider label="How close the cloth is" min={1} max={5} step={0.25} value={size} onChange={setSize} /></Col></Row>
      </Col>
      <Row w="fill" gap={10} wrap><Col w={56} h={56} border="line" align="center" justify="center" label="New tartan" onPress={start}><Icon name="plus" /></Col>{setts.map(s => <Draw key={s.id} w={56} h={56} label={`Open ${s.name}`} onPress={() => { setOpenId(s.id); setOn(0) }}><Cloth sett={s.sett} u={0.32} w={56} h={56} /><Rect x={1} y={1} w={54} h={54} stroke={s.id === t.id ? 'text' : 'line'} strokeW={s.id === t.id ? 3 : 1} /></Draw>)}</Row>
    </Col>
  )
  const cloth = <Draw w={slim ? screen.width : screen.width - 420} h={H} label={`Cloth in ${t.name}`}>{({ w, h }) => <Cloth sett={sett} u={size} w={w} h={h} fine />}</Draw>
  return slim ? <Col w="fill" gap={0}>{cloth}{panel}</Col> : <Row w="fill" h={H} gap={0}>{cloth}{panel}</Row>
}
