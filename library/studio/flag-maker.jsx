export const page = { title: 'Flag maker', icon: 'flag', about: 'Fields, crosses and stars', style: {
  dark: false, colors: { bg: '#cfe3ee', surface: '#e6f1f7', raised: '#b9d4e3', line: '#8fb3c6', text: '#14252f', muted: '#456272', accent: '#14252f', onAccent: '#ffffff' },
  fonts: { body: 'condensed', title: 'condensed' }, sizes: { xs: 12, sm: 15, md: 17, lg: 19 }, radius: { control: 3, card: 0 } } }

const DYES = [['White', '#f7f5ee', 1], ['Yellow', '#f2c230', 1], ['Red', '#c8262c', 0], ['Blue', '#1d4f91', 0], ['Green', '#1f7a4a', 0], ['Black', '#1b1b1d', 0], ['Sky', '#74b3d8', 0], ['Orange', '#e67a22', 0]]
// Fields are drawn 150 wide and 100 high with three colours: a, b and c.
const FIELDS = {
  Bands: [['M0 0H150V33.4H0Z', 0], ['M0 33.3H150V66.7H0Z', 1], ['M0 66.6H150V100H0Z', 2]], Pales: [['M0 0H50.1V100H0Z', 0], ['M50 0H100.1V100H50Z', 1], ['M100 0H150V100H100Z', 2]], Plain: [['M0 0H150V100H0Z', 0]],
  'Off-centre cross': [['M0 0H150V100H0Z', 0], ['M42 0H66V38H150V62H66V100H42V62H0V38H42Z', 1], ['M48 0H60V44H150V56H60V100H48V56H0V44H48Z', 2]], Saltire: [['M0 0H150V100H0Z', 0], ['M0 0H20L75 37L130 0H150V13L95 50L150 87V100H130L75 63L20 100H0V87L55 50L0 13Z', 1]],
  Wedge: [['M0 0H150V50.1H0Z', 0], ['M0 50H150V100H0Z', 1], ['M0 0L68 50L0 100Z', 2]], Bend: [['M0 0H150V100H0Z', 0], ['M0 100V72L108 0H150V28L42 100Z', 1]], Border: [['M0 0H150V100H0Z', 1], ['M14 14H136V86H14Z', 0]], Rays: [['M0 0H150V100H0Z', 0], [Array.from({ length: 8 }, (_, i) => { const a = i / 8 * 2 * Math.PI, b = a + Math.PI / 8; return `M75 50L${(75 + Math.cos(a) * 140).toFixed(1)} ${(50 + Math.sin(a) * 140).toFixed(1)}L${(75 + Math.cos(b) * 140).toFixed(1)} ${(50 + Math.sin(b) * 140).toFixed(1)}Z` }).join(''), 1]],
}
const star = (n, x, y, r, k) => 'M' + Array.from({ length: n * 2 }, (_, i) => { const a = i / n * Math.PI - Math.PI / 2, q = i % 2 ? r * k : r; return `${(x + Math.cos(a) * q).toFixed(1)} ${(y + Math.sin(a) * q).toFixed(1)}` }).join('L') + 'Z'
const CHARGES = { Nothing: () => '', Star: (x, y, r) => star(5, x, y, r, 0.38), Sun: (x, y, r) => star(16, x, y, r, 0.66), Disc: (x, y, r) => star(24, x, y, r * 0.8, 1), Crescent: (x, y, r) => `M${x + r * 0.4} ${y - r * 0.8}A${r * 0.9} ${r * 0.9} 0 1 0 ${x + r * 0.4} ${y + r * 0.8}A${r * 0.7} ${r * 0.7} 0 1 1 ${x + r * 0.4} ${y - r * 0.8}Z`, Lozenge: (x, y, r) => `M${x} ${y - r}L${x + r * 0.7} ${y}L${x} ${y + r}L${x - r * 0.7} ${y}Z`, 'Three stars': (x, y, r) => [-1, 0, 1].map(i => star(5, x + i * r * 0.95, y + (i ? r * 0.28 : -r * 0.28), r * 0.44, 0.38)).join(''), Peak: (x, y, r) => `M${x - r * 1.2} ${y + r * 0.7}L${x - r * 0.35} ${y - r * 0.7}L${x + r * 0.05} ${y - r * 0.05}L${x + r * 0.35} ${y - r * 0.45}L${x + r * 1.2} ${y + r * 0.7}Z` }
const SPOTS = { Middle: [75, 50], Hoist: [30, 50], Corner: [28, 27] }
export const samples = { './flags': [
  { name: 'Skerry Islands', field: 'Off-centre cross', c: [4, 0, 3], charge: 'Nothing', spot: 'Middle', dye: 0, size: 26 }, { name: 'Upper Marsh', field: 'Wedge', c: [4, 6, 0], charge: 'Star', spot: 'Hoist', dye: 2, size: 17 },
  { name: 'Port Calder', field: 'Bands', c: [3, 0, 3], charge: 'Sun', spot: 'Middle', dye: 1, size: 22 }, { name: 'High Pass', field: 'Plain', c: [2, 0, 0], charge: 'Peak', spot: 'Middle', dye: 0, size: 30 },
] }
const Cloth = ({ f }) => { const [x, y] = SPOTS[f.spot]; return <>{FIELDS[f.field].map(([d, i], k) => <Path key={k} d={d} fill={DYES[f.c[i]][1]} />)}<Path d={CHARGES[f.charge](x, y, f.size)} fill={DYES[f.dye][1]} /></> }

export default function FlagMaker() {
  const flags = useRecords('./flags')
  const [openId, setOpenId] = useSaved('open', 's1')
  const slim = screen.narrow, f = flags.get(openId) ?? flags[0], w = slim ? 340 : 620
  const add = () => setOpenId(flags.add({ name: 'New flag', field: 'Pales', c: [3, 0, 2], charge: 'Nothing', spot: 'Middle', dye: 1, size: 24 }))
  if (!f) return <Col w="fill" h={screen.height} justify="center"><Empty icon="flag" title="No flags in the locker" action={<Button kind="primary" onPress={add}>Sew one</Button>} /></Col>
  const save = q => flags.put(f.id, q), parts = [...new Set(FIELDS[f.field].map(q => q[1]))].sort(), used = [...new Set([...parts.map(i => f.c[i]), ...(f.charge === 'Nothing' ? [] : [f.dye])])]
  // Light on dark, dark on light: neighbours of the same kind run together at a distance.
  const meet = parts.slice(1).map(i => [f.c[i - 1], f.c[i]])
  const under = f.field === 'Wedge' && f.spot !== 'Middle' ? 2 : f.field === 'Pales' ? (f.spot === 'Middle' ? 1 : 0) : f.field === 'Bands' ? (f.spot === 'Corner' ? 0 : 1) : ['Off-centre cross', 'Saltire', 'Bend'].includes(f.field) && f.spot === 'Middle' ? 1 : 0
  if (f.charge !== 'Nothing') meet.push([f.c[under], f.dye])
  const same = meet.find(([a, b]) => a === b), weak = same ?? meet.find(([a, b]) => DYES[a][2] === DYES[b][2] && f.field !== 'Wedge')
  const notes = [[used.length < 4, used.length < 4 ? 'Easy to remember' : `${used.length} colours are hard to remember`], [!weak, weak ? (same ? `${DYES[weak[0]][0]} meets ${DYES[weak[1]][0].toLowerCase()} and disappears` : `${DYES[weak[0]][0]} against ${DYES[weak[1]][0].toLowerCase()} blurs far away`) : 'Light and dark take turns'], [f.charge === 'Nothing' || f.size > 13, f.size > 13 || f.charge === 'Nothing' ? 'Easy to draw from memory' : 'The figure is too small']]
  const pole = (
    <Row w="hug" gap={0} align="start"><Col w={slim ? 7 : 11} h={slim ? 270 : 640} radius={5} bg={{ from: '#f8f6f0', to: '#8a969c', angle: 90 }} />
      <Draw w={w} h={w * 2 / 3} view={[150, 100]} label={`Flag of ${f.name}`}><Cloth f={f} /><Path d="M22 0C16 34 30 66 22 100H36C42 66 30 34 36 0ZM78 0C70 34 86 66 78 100H94C101 66 88 34 94 0ZM130 0C124 34 138 66 130 100H140C146 66 134 34 140 0Z" fill="#000000" opacity={0.07} /></Draw></Row>
  )
  const Swatches = ({ value, onChange, name }) => <Row w="fill" gap={6}><Text color="muted" w={58}>{name}</Text>{DYES.map(([n, c], i) => <Col key={n} grow h={slim ? 36 : 28} bg={c} border={value === i ? 'text' : 'line'} borderW={value === i ? 3 : 1} label={`${name}: ${n}`} tip={n} onPress={() => onChange(i)} />)}</Row>
  const panel = (
    <Col grow={!slim} w={slim ? 'fill' : undefined} gap={slim ? 18 : 20}>
      <Row w="fill"><Entry grow value={f.name} label="Whose flag" font="title" size={slim ? 38 : 52} weight={600} onChange={name => save({ name })} /><Button kind="quiet" icon="trash" label="Delete flag" onPress={() => flags.remove(f.id)} /></Row>
      <Grid cols={5} gap={8}>{Object.keys(FIELDS).map(k => <Draw key={k} w={slim ? 62 : 74} h={slim ? 42 : 50} view={[150, 100]} label={k} onPress={() => save({ field: k })}>{FIELDS[k].map(([d, i], q) => <Path key={q} d={d} fill={DYES[f.c[i]][1]} />)}<Rect x={3} y={3} w={144} h={94} stroke="text" strokeW={f.field === k ? 9 : 1} /></Draw>)}</Grid>
      <Col w="fill" gap={7}>{parts.map((i, k) => <Swatches key={i} name={['First', 'Second', 'Third'][k]} value={f.c[i]} onChange={v => save({ c: f.c.map((q, j) => (j === i ? v : q)) })} />)}</Col>
      <Row w="fill" gap={slim ? 6 : 8} wrap>{Object.keys(CHARGES).map(k => <Col key={k} w={slim ? 37 : 42} h={40} align="center" justify="center" bg={f.charge === k ? 'accent' : 'surface'} label={k} tip={k} onPress={() => save({ charge: k })}>{k === 'Nothing' ? <Icon name="close" size={15} color={f.charge === k ? 'onAccent' : 'text'} /> : <Draw w={30} h={30} view={[60, 60]}><Path d={CHARGES[k](30, 30, k === 'Three stars' || k === 'Peak' ? 24 : 27)} fill={f.charge === k ? 'onAccent' : 'text'} /></Draw>}</Col>)}</Row>
      {f.charge !== 'Nothing' && <Col w="fill" gap={9}><Swatches name="Figure" value={f.dye} onChange={dye => save({ dye })} /><Row w="fill" gap={14}><Text color="muted" w={50}>Size</Text><Col grow><Slider label="Size of the figure" min={8} max={44} value={f.size} onChange={size => save({ size })} /></Col><Choice size="sm" value={f.spot} options={Object.keys(SPOTS)} onChange={spot => save({ spot })} /></Row></Col>}
      <Col w="fill" gap={6} border="line" borders="t" pad={[14, 0, 0, 0]}>{notes.map(([ok, t]) => <Row key={t} gap={10}><Icon name={ok ? 'check' : 'alert'} size={17} color={ok ? 'text' : '#a3261d'} /><Text color={ok ? 'text' : '#a3261d'}>{t}</Text></Row>)}</Col>
    </Col>
  )
  const locker = <Row gap={10} w={slim ? 'fill' : 'hug'} wrap><Col w={slim ? 60 : 78} h={slim ? 40 : 52} border="text" align="center" justify="center" label="New flag" onPress={add}><Icon name="plus" /></Col>{flags.map(q => <Draw key={q.id} w={slim ? 60 : 78} h={slim ? 40 : 52} view={[150, 100]} label={`Open ${q.name}`} onPress={() => setOpenId(q.id)}><Cloth f={q} />{q.id === f.id && <Rect x={3} y={3} w={144} h={94} stroke="text" strokeW={7} />}</Draw>)}</Row>
  if (slim) return <Col w="fill" gap={20} pad={[18, 20]}>{pole}{locker}{panel}</Col>
  return <Row w="fill" minH={screen.height} pad={[48, 0]} gap={52} align="center"><Stack w={640} h={screen.height}><Col x={0} y={70} w={640}>{pole}</Col><Col x={34} y={screen.height - 130} w={600}>{locker}</Col></Stack>{panel}</Row>
}
