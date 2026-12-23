export const page = { title: 'Stamp sheet', icon: 'mail', about: 'Design a set, tear off the right postage', style: {
  dark: false, colors: { bg: '#d8d3e0', surface: '#fbf9f4', raised: '#c7c0d3', line: '#a59cb6', text: '#2a2338', muted: '#5d546e', accent: '#7a2e4d', onAccent: '#fbf9f4' },
  fonts: { body: 'serif', title: 'didone' }, radius: { control: 4, card: 0 } } }

const INKS = [['Claret', '#7a2e4d'], ['Slate blue', '#2f4f7a'], ['Bottle', '#2b5d4a'], ['Rust', '#b1502b'], ['Violet', '#5b4a8a'], ['Olive', '#6f6a2a']]
const MOTIFS = ['Heron', 'Bridge', 'Lamp', 'Wheat', 'Moon', 'Ship']
export const samples = { './stamps': [{ motif: 'Heron', cents: 5, ink: 2, hold: 6 }, { motif: 'Wheat', cents: 10, ink: 3, hold: 8 }, { motif: 'Lamp', cents: 25, ink: 0, hold: 6 }, { motif: 'Bridge', cents: 60, ink: 1, hold: 4 }, { motif: 'Ship', cents: 100, ink: 4, hold: 3 }] }
const price = c => (c >= 100 ? (c / 100).toFixed(2) : String(c))
function Picture({ kind, c }) {
  const p = '#fbf9f4', sky = Array.from({ length: 23 }, (_, i) => `M0 ${i * 4 + 2}H80`).join('')
  const hatch = <Path d={sky} stroke={c} strokeW={0.9} opacity={0.5} />
  if (kind === 'Heron') return <>{hatch}<Circle cx={58} cy={22} r={11} fill={p} /><Path d="M30 90V62M36 90V60" stroke={c} strokeW={1.6} /><Path d="M18 60C22 42 38 38 44 46C48 36 34 30 37 19C39 12 47 12 49 17L66 21L49 22C44 24 58 36 51 50C44 64 30 66 12 72Z" fill={c} stroke={p} strokeW={1.4} /><Path d="M4 92C6 74 8 66 5 52M70 92C69 76 72 66 70 54" stroke={c} strokeW={2} /></>
  if (kind === 'Bridge') return <>{hatch}<Path d="M0 60H80V68H0Z" fill={c} /><Path d="M20 20H26V78H20ZM54 20H60V78H54Z" fill={c}/><Path d="M-6 52Q10 50 23 22Q40 66 57 22Q70 50 86 52" stroke={c} strokeW={2.4} /><Path d="M28 34V60M32 42V60M36 47V60M40 49V60M44 47V60M48 42V60M52 34V60" stroke={c} strokeW={0.9} /><Path d="M0 78Q10 74 20 78T40 78T60 78T80 78" stroke={c} strokeW={1.8} /></>
  if (kind === 'Lamp') return <><Rect x={0} y={0} w={80} h={92} fill={c} /><Path d={Array.from({ length: 16 }, (_, i) => { const a = i / 16 * 6.283, c = Math.cos(a), s = Math.sin(a), r = i % 2 ? 32 : 40; return `M${40 + c * 24} ${36 + s * 24}L${40 + c * r} ${36 + s * r}` }).join('')} stroke={p} strokeW={1.5} /><Path d="M30 24H50L54 50H26ZM28 20H52M36 14H44V20H36ZM30 54H50L46 60H34Z" fill={p} stroke={p} strokeW={1.4} /><Path d="M40 30C46 36 45 44 40 46C35 44 34 36 40 30Z" fill={c} /><Path d="M37 60H43V92H37Z" fill={p} /></>
  if (kind === 'Wheat') return <>{hatch}{[24, 40, 56].map(x => <Fragment key={x}><Path d={`M40 92Q${x} 70 ${x} 28`} stroke={c} strokeW={1.8} />{[0, 1, 2, 3, 4].map(i => <Path key={i} d={`M${x} ${34 + i * 8}q-10 -4 -6 -14q6 4 6 14q10 -4 6 -14q-6 4 -6 14Z`} fill={c} stroke={p} strokeW={0.8} />)}<Path d={`M${x} 26V10`} stroke={c} strokeW={1.6} /></Fragment>)}</>
  if (kind === 'Moon') return <><Rect x={0} y={0} w={80} h={92} fill={c} /><Path d="M50 14A25 25 0 1 0 60 52A20 20 0 1 1 50 14Z" fill={p} /><Path d="M14 16h.1M66 12h.1M70 34h.1" stroke={p} strokeW={2.6} /><Path d="M0 76L18 60L30 70L50 54L80 78V92H0Z" fill={p} /></>
  return <>{hatch}<Path d="M8 66H72L64 80H18Z" fill={c} stroke={p} strokeW={1.2} /><Path d="M39 8V64" stroke={c} strokeW={2} /><Path d="M37 12Q34 40 10 60H37ZM42 14Q46 40 68 60H42Z" fill={c} stroke={p} strokeW={1.2} /><Path d="M0 86Q10 81 20 86T40 86T60 86T80 86" stroke={c} strokeW={2} /></>
}
function Stamp({ s, w, name, on, onPress }) {
  const c = INKS[s.ink][1], bite = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].flatMap(i => [[i * 10, 0], [i * 10, 130], [0, i * 10], [100, i * 10]]).filter(q => q[0] < 101)
  return (
    <Stack w={w} h={w * 1.3} label={`Stamp, ${price(s.cents)}, ${s.motif}`} onPress={onPress}><Draw x={0} y={0} w={w} h={w * 1.3} view={[100, 130]}>
      <Rect x={0} y={0} w={100} h={130} fill="surface" /><Path d={bite.map(([x, y]) => `M${x - 2.7} ${y}a2.7 2.7 0 1 0 5.4 0a2.7 2.7 0 1 0 -5.4 0Z`).join('')} fill={on ?? 'bg'} />
      <Rect x={9} y={9} w={82} h={112} stroke={c} strokeW={1} />
      <Rect x={10} y={10} w={80} h={92} fill={c} opacity={0.1} />
      <Rect x={10} y={102} w={80} h={19} fill={c} /><Label x={14} y={115.5} size={name.length > 10 ? 6.6 : 8} color="surface" font="serif" track={0.5}>{name.toUpperCase()}</Label><Label x={86} y={117} size={14} anchor="end" weight={700} color="surface" font="didone">{price(s.cents)}</Label>
    </Draw><Draw x={w * 0.1} y={w * 0.1} w={w * 0.8} h={w * 0.92} view={[80, 92]}><Picture kind={s.motif} c={c} /></Draw></Stack>
  )
}

// The fewest stamps that make the postage exactly, or the least over it.
const pay = (goal, stamps) => {
  const most = goal + 100, best = Array(most + 1).fill(null); best[0] = []
  for (const s of stamps) for (let copy = 0; copy < s.hold; copy++) for (let v = most; v >= s.cents; v--) { const had = best[v - s.cents]; if (had && (!best[v] || best[v].length > had.length + 1)) best[v] = [...had, s.id] }
  for (let v = goal; v <= most; v++) if (best[v]) return { sum: v, ids: best[v] }
  return null
}
const RATES = [['Postcard', 65, 20], ['Letter', 95, 20], ['Thick letter', 160, 50], ['Abroad', 185, 20]]

export default function StampSheet() {
  const stamps = useRecords('./stamps', { sort: 'cents' })
  const [name, setName] = useSaved('land', 'Merrow')
  const [openId, setOpenId] = useSaved('open', 's4')
  const [goal, setGoal] = useSaved('goal', 95)
  const slim = screen.narrow, s = stamps.get(openId) ?? stamps[0], way = pay(goal, stamps), save = f => stamps.put(s.id, f)
  const add = () => setOpenId(stamps.add({ motif: 'Moon', cents: 40, ink: 4, hold: 4 }))
  const use = () => { for (const st of stamps) { const n = way.ids.filter(i => i === st.id).length; if (n) stamps.put(st.id, { hold: st.hold - n }) } app.notify(`${way.ids.length} stamps used`) }
  const w = slim ? 98 : 146
  const sheet = <Row w="fill" gap={slim ? 10 : 20} wrap align="start">{stamps.length > 120 && <Text color="muted">The first 120 of {stamps.length}</Text>}{stamps.slice(0, 120).map(q => <Col key={q.id} gap={6} align="center" pad={6} bg={q.id === s?.id ? 'raised' : undefined}><Stamp s={q} w={w} name={name} on={q.id === s?.id ? 'raised' : 'bg'} onPress={() => setOpenId(q.id)} /><Text size="sm" color="muted">{q.hold ? `${q.hold} left` : 'none left'}</Text></Col>)}</Row>
  const envelope = (
    <Stack w={slim ? screen.width - 32 : 520} h={slim ? 214 : 270} bg="#efe3cb" shadow={{ y: 8, blur: 22, color: '#2a233833' }}>
      <Draw x={0} y={0} w={slim ? screen.width - 32 : 520} h={slim ? 214 : 270}>{({ h }) => [0, 1, 2].map(i => <Line key={i} x1={slim ? 24 : 50} x2={slim ? 190 : 250} y1={h - 84 + i * 24} y2={h - 84 + i * 24} stroke="#b7a684" strokeW={1.2} />)}</Draw>
      <Row w="fill" justify="end" align="start" gap={3} pad={14} wrap>{(way?.ids ?? []).slice(0, 10).map((id, i) => <Stamp key={i} s={stamps.get(id)} w={slim ? 52 : 66} name={name} on="#efe3cb" />)}</Row>
    </Stack>
  )
  const post = (
    <Col w={slim ? 'fill' : 520} gap={16}>{envelope}
      <Row w="fill" gap={8} wrap>{RATES.map(([n, c, g]) => <Button key={n} kind={goal === c ? 'primary' : 'outline'} tip={`Up to ${g} grams`} onPress={() => setGoal(c)}>{n}</Button>)}<Space /><Stepper value={goal} min={5} max={500} step={5} onChange={setGoal} /></Row>
      <Row w="fill" gap={12}><Text grow color={way ? 'text' : 'accent'}>{!way ? 'Not enough stamps.' : `Stamps: ${way.ids.length}. ${way.sum > goal ? `${way.sum - goal} more than needed` : 'Exactly right'}.`}</Text><Button kind="primary" off={!way} onPress={use}>Stick on</Button></Row></Col>
  )
  const editor = s ? (
    <Col grow={!slim} w={slim ? 'fill' : undefined} gap={16}>
      <Row w="fill" align="end"><Text font="title" size={48} leading={1}>{price(s.cents)}</Text><Space /><Button kind="quiet" icon="trash" label="Withdraw this stamp" onPress={() => stamps.remove(s.id)} /></Row>
      <Slider label="Value" min={5} max={250} step={5} value={s.cents} onChange={cents => save({ cents })} />
      <Grid cols={3} gap={6}>{MOTIFS.map(m => <Row key={m} h={slim ? 42 : 36} justify="center" border={s.motif === m ? 'text' : 'line'} bg={s.motif === m ? 'surface' : undefined} onPress={() => save({ motif: m })}><Text>{m}</Text></Row>)}</Grid>
      <Row w="fill" gap={8}>{INKS.map(([n, c], i) => <Col key={n} grow h={36} bg={c} border={s.ink === i ? 'text' : c} borderW={s.ink === i ? 3 : 0} label={n} tip={n} onPress={() => save({ ink: i })} />)}</Row>
      <Row w="fill"><Text color="muted" grow>In the drawer</Text><Stepper value={s.hold} min={0} max={40} onChange={hold => save({ hold })} /></Row>
    </Col>
  ) : <Text color="muted">No stamp chosen.</Text>
  const head = <Row w="fill" gap={12}><Entry grow value={name} label="Country" font="title" size={slim ? 34 : 44} onChange={v => setName(v.slice(0, 16))} /><Button icon="plus" off={stamps.length > (slim ? 11 : 6)} onPress={add}>Issue a stamp</Button></Row>
  if (slim) return <Col w="fill" gap={22} pad={[16, 18]}>{head}{sheet}{editor}{post}</Col>
  return <Col w="fill" minH={screen.height} pad={[48, 32]} gap={24} justify="between">{head}{sheet}<Row w="fill" gap={64} align="end">{post}{editor}</Row></Col>
}
