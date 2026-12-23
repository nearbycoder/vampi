export const page = { title: 'Thirsty plants', icon: 'leaf', about: 'Houseplants that hang their leaves until you water them', style: {
  dark: false, colors: { bg: '#eef0ea', surface: '#ffffff', raised: '#dfe4d8', line: '#cdd4c4', text: '#22312a', muted: '#5f6e63', accent: '#2f6b4f', onAccent: '#ffffff', bad: '#a8321f', warn: '#b0601f' },
  fonts: { body: 'sans', title: 'serif' }, radius: { control: 8, card: 12 } } }
export const samples = { './plants': [
  { name: 'Monstera', kind: 'broad', every: 7, last: today(-3), pot: '#c98a5e', where: 'Living room' }, { name: 'Snake plant', kind: 'blade', every: 21, last: today(-9), pot: '#3f4a52', where: 'Bedroom' },
  { name: 'String of hearts', kind: 'trail', every: 12, last: today(-12), pot: '#e4ddd0', where: 'Kitchen' }, { name: 'Boston fern', kind: 'fern', every: 4, last: today(-7), pot: '#7d8f86', where: 'Bathroom' },
  { name: 'Golden barrel', kind: 'cactus', every: 28, last: today(-20), pot: '#c98a5e', where: 'Study' }, { name: 'Peace lily', kind: 'broad', every: 6, last: today(-6), pot: '#e4ddd0', where: 'Hall' }] }
const KINDS = { broad: 'Broad leaves', blade: 'Upright', trail: 'Trailing', fern: 'Fern', cactus: 'Cactus' }, POTS = ['#c98a5e', '#e4ddd0', '#7d8f86', '#3f4a52']
const daysSince = d => Math.round((Date.parse(today()) - Date.parse(d)) / 864e5), dry = p => daysSince(p.last) / p.every
const say = p => { const d = p.every - daysSince(p.last); return d < -1 ? `${-d} days late` : d === -1 ? 'a day late' : d === 0 ? 'Water today' : d === 1 ? 'Tomorrow' : `In ${d} days` }
const blade = (x, y, len, deg, fat, sag = 0) => { // a leaf whose tip falls as the plant dries
  const a = deg * Math.PI / 180, ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len + sag * len * 0.75, mx = x + Math.cos(a) * len * 0.55, my = y + Math.sin(a) * len * 0.62 - sag * 4, nx = -Math.sin(a) * fat, ny = Math.cos(a) * fat
  return `M${x} ${y}Q${mx + nx} ${my + ny} ${ex} ${ey}Q${mx - nx} ${my - ny} ${x} ${y}Z` }

const BIG = !screen.narrow
function Plant({ p }) {
  const t = dry(p), sag = Math.max(0, Math.min(1, (t - 0.7) * 1.3)), a = t > 1.2 ? '#8c8f4a' : t > 0.95 ? '#5f8a50' : '#2f7350', b = t > 1.2 ? '#a7a35c' : t > 0.95 ? '#7fa364' : '#4b9168'
  const leaves = {
    broad: () => [[-150, 58], [-30, 58], [-118, 74], [-62, 74], [-90, 82]].map(([d, l], i) => <Fragment key={d}><Path d={blade(80, 118, l, d, 26, sag * (i < 4 ? 1.1 : 0.35))} fill={i % 2 ? b : a} /><Path d={blade(80, 118, l * 0.9, d, 0.6, sag * (i < 4 ? 1.1 : 0.35))} stroke="#ffffff55" strokeW={1} /></Fragment>),
    blade: () => [[-108, 78], [-74, 86], [-96, 104], [-84, 70], [-120, 52], [-60, 56]].map(([d, l], i) => <Path key={d} d={blade(74 + i * 2.6, 122, l, d, 9, sag * 0.4)} fill={i % 2 ? b : a} stroke="#d8cf86" strokeW={1.2} />),
    trail: () => [40, 54, 68, 92, 106, 120].map((x, i) => { const l = [70, 44, 58, 50, 76, 40][i] * (1 - sag * 0.2); return <Fragment key={x}><Path d={`M80 118Q${x} 100 ${x} 124V${124 + l}`} stroke={a} strokeW={1.6} />{Array.from({ length: Math.floor(l / 13) }, (_, k) => <Path key={k} d={`M${x} ${134 + k * 13}q${k % 2 ? 11 : -11} -9 ${k % 2 ? 9 : -9} 3q${k % 2 ? -3 : 3} 4 ${k % 2 ? -9 : 9} -3Z`} fill={k % 2 ? b : a} />)}</Fragment> }),
    fern: () => Array.from({ length: 11 }, (_, i) => <Path key={i} d={blade(80, 120, 74 - Math.abs(i - 5) * 3, -170 + i * 16, 7, sag + 0.18)} fill={i % 2 ? b : a} />),
    cactus: () => <><Path d="M46 122C38 74 58 58 80 58S122 74 114 122Z" fill={a} />{[56, 68, 80, 92, 104].map(x => <Path key={x} d={`M${x} 120Q${80 + (x - 80) * 1.35} 84 ${80 + (x - 80) * 0.4} 60`} stroke="#e8dc9a" strokeW={1.6} dash={[1, 6]} />)}<Circle cx={80} cy={57} r={6} fill="#e6a0a8" /></> }
  const pot = <Path d="M50 120H110L104 166Q103 170 98 170H62Q57 170 56 166Z" fill={p.pot} />
  return <Draw w={BIG ? 190 : 160} h={BIG ? 245 : 206} view={[160, 206]} clip={false}>{p.kind === 'trail' ? <>{pot}{leaves.trail()}</> : <>{leaves[p.kind]()}{pot}</>}<Rect x={47} y={116} w={66} h={9} r={2} fill={p.pot} /><Rect x={47} y={124} w={66} h={2} fill="#00000022" /></Draw>
}

export default function ThirstyPlants() {
  const plants = useRecords('./plants')
  const [open, setOpen] = useState(null)
  const [edit, setEdit] = useState(null)
  const list = [...plants].sort((a, b) => dry(b) - dry(a)), due = plants.filter(p => dry(p) >= 1), one = plants.get(open)
  const water = p => plants.put(p.id, { last: today(), was: p.last }), per = screen.narrow ? 2 : 4, shelves = []
  for (let i = 0; i < Math.min(80, list.length); i += per) shelves.push(list.slice(i, i + per))
  const save = () => { if (edit.name.trim()) { plants.add({ ...edit, name: edit.name.trim(), last: today() }); setEdit(null) } }
  return (
    <Col w="fill" minH={screen.height} align="center" pad={screen.narrow ? [16, 22] : [48, 36]} gap={screen.narrow ? 20 : 12}>
      <Row w="fill" maxW={1060} gap={12} wrap={screen.narrow}>
        <Col grow gap={4} minW={230}><Text size={screen.narrow ? 27 : 34} font="serif" weight={500} leading={1.15}>{due.length ? `${due.map(p => p.name).join(', ')} ${due.length > 1 ? 'need' : 'needs'} water` : 'Everybody has had enough'}</Text></Col>
        {due.length > 1 && <Button kind="primary" icon="drop" onPress={() => due.forEach(water)}>Water all {due.length}</Button>}
        <Button icon="plus" onPress={() => setEdit({ name: '', kind: 'broad', pot: POTS[0], every: 7, where: '' })}>Plant</Button>
      </Row>
      {list.length > 80 && <Text color="muted">The 80 driest of {list.length}</Text>}
      {shelves.map((row, i) => (
        <Col key={i} w="fill" maxW={1060} gap={0}>
          <Row w="fill" align="end">
            {row.map(p => <Col key={p.id} grow align="center" onPress={() => setOpen(p.id)} label={`${p.name}, ${say(p)}`} hover={{ opacity: 0.85 }}><Plant p={p} /></Col>)}
            {Array.from({ length: per - row.length }, (_, k) => <Col key={'e' + k} grow />)}
          </Row>
          <Col w="fill" h={12} bg={{ from: '#dcc09a', to: '#c5a578' }} radius={2} shadow={{ y: 8, blur: 14, color: '#22312a22' }} />
          <Row w="fill" pad={[12, 0, 16, 0]} align="start">
            {row.map(p => <Col key={p.id} grow align="center" gap={2}><Text weight={600} align="center" lines={1}>{p.name}</Text><Text size="sm" color={dry(p) >= 1 ? 'warn' : 'muted'} weight={dry(p) >= 1 ? 600 : 400}>{say(p)}</Text>
              {dry(p) >= 1 && <Button size="sm" kind="quiet" icon="drop" color="accent" onPress={() => water(p)}>Watered</Button>}</Col>)}
            {Array.from({ length: per - row.length }, (_, k) => <Col key={'e' + k} grow />)}
          </Row>
        </Col>
      ))}
      {!plants.length && <Empty icon="leaf" title="An empty shelf" action={<Text color="muted">Add your first plant above.</Text>} />}
      {one && (
        <Sheet title={one.name} onClose={() => setOpen(null)}>
          <Col w="fill" bg="raised" radius={12} align="center" pad={12}><Plant p={one} /></Col>
          <Text color="muted">{one.where || 'Somewhere'}. Last watered {daysSince(one.last) ? `${daysSince(one.last)} ${daysSince(one.last) === 1 ? 'day' : 'days'} ago` : 'today'}.</Text>
          <Row w="fill"><Text grow>Water every</Text><Stepper value={one.every} min={1} max={60} onChange={v => plants.put(one.id, { every: v })} /><Text color="muted">days</Text></Row>
          <Button wide kind="primary" icon="drop" onPress={() => water(one)}>Watered today</Button>
          {one.was && one.last === today() && <Button wide icon="undo" onPress={() => plants.put(one.id, { last: one.was, was: null })}>I did not, undo</Button>}
          <Button wide kind="quiet" icon="trash" onPress={() => { plants.remove(one.id); setOpen(null) }}>Remove from the shelf</Button>
        </Sheet>
      )}
      {edit && (
        <Dialog title="A new plant" onClose={() => setEdit(null)} actions={<Button kind="primary" onPress={save}>Put on the shelf</Button>}>
          <Field label="Name" focus value={edit.name} onChange={v => setEdit({ ...edit, name: v })} placeholder="Rubber plant" /><Field label="Where it stands" value={edit.where} onChange={v => setEdit({ ...edit, where: v })} placeholder="Landing" />
          <Row w="fill" gap={12}><Select value={edit.kind} options={Object.entries(KINDS).map(([value, label]) => ({ value, label }))} onChange={v => setEdit({ ...edit, kind: v })} /><Space />{POTS.map(c => <Col key={c} w={28} h={28} radius={14} bg={c} border={edit.pot === c ? 'text' : 'line'} borderW={2} label={`Pot ${c}`} onPress={() => setEdit({ ...edit, pot: c })} />)}</Row>
          <Row w="fill"><Text grow>Days between watering</Text><Stepper value={edit.every} min={1} max={60} onChange={v => setEdit({ ...edit, every: v })} /></Row>
        </Dialog>
      )}
    </Col>
  )
}
