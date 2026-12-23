export const page = { title: 'Seed tray', icon: 'sprout', about: 'Forty cells: sown, up, potted on or lost', style: {
  dark: false, colors: { bg: '#e9ece2', surface: '#fbfcf7', raised: '#d6dccb', line: '#bcc5ae', text: '#20281d', muted: '#5c6853', accent: '#3d7a35', onAccent: '#ffffff', bad: '#a2482a' },
  fonts: { body: 'mono', title: 'mono' }, radius: { control: 4, card: 6 }, sizes: { sm: 13, md: 14, lg: 17 } } }
// A cell is one letter: . empty, s sown, u up, p potted on, x lost.
const fill = s => s.padEnd(40, '.')
export const samples = { './trays': [
  { name: 'Leek ‘Musselburgh’', sown: today(-19), takes: 14, cells: fill('uuuusuuuuuuxuuuuuuusuuuuuuuusuuusuuusxuu'), place: 'Kitchen sill', tag: '#f2c230' },
  { name: 'Chilli ‘Hungarian Wax’', sown: today(-11), takes: 12, cells: fill('ssussssusuusssssssuusssu'), place: 'Heated mat', tag: '#e2542f' },
  { name: 'Sweet pea ‘Matucana’', sown: today(-46), takes: 16, cells: fill('ppppppppuuuuupppxpuuuuup'), place: 'Cold frame', tag: '#8d5fa8' }] }
const STATES = { '.': 'Empty', s: 'Sown', u: 'Up', p: 'Potted on', x: 'Lost' }, NEXT = { '.': 's', s: 'u', u: 'p', p: 'x', x: '.' }, TAGS = ['#f2c230', '#e2542f', '#8d5fa8', '#3f7da6', '#ffffff']
const age = d => Math.round((Date.parse(today()) - Date.parse(d)) / 864e5), count = (t, l) => [...t.cells].filter(c => l.includes(c)).length

function Cell({ state, x, y, s, old }) {
  const c = s / 2, cx = x + c, cy = y + c, r = s * 0.42, grown = Math.min(1, 0.55 + old / 60)
  return (
    <>
      <Rect x={x + 3} y={y + 3} w={s - 6} h={s - 6} r={s * 0.14} fill={state === '.' ? '#1d211e' : state === 'p' ? '#262b27' : '#4b3828'} />
      {state === '.' && <Circle cx={cx} cy={cy} r={s * 0.07} fill="#3b423c" />}
      {'sux'.includes(state) && <Path d={`M${cx - r * 0.6} ${cy - r * 0.5}h.1M${cx + r * 0.5} ${cy - r * 0.6}h.1M${cx - r * 0.4} ${cy + r * 0.6}h.1M${cx + r * 0.65} ${cy + r * 0.4}h.1`} stroke="#6b523c" strokeW={s * 0.07} />}
      {state === 's' && <Path d={`M${cx - 2} ${cy}h4`} stroke="#d9c08a" strokeW={s * 0.09} />}
      {state === 'u' && [45, 225, 135, 315].slice(0, old > 16 ? 4 : 2).map((a, i) => { const t = a * Math.PI / 180, l = r * grown * (i > 1 ? 0.7 : 1), ex = cx + Math.cos(t) * l, ey = cy + Math.sin(t) * l, nx = -Math.sin(t) * l * 0.6, ny = Math.cos(t) * l * 0.6, mx = (cx + ex) / 2, my = (cy + ey) / 2
        return <Path key={a} d={`M${cx} ${cy}Q${mx + nx} ${my + ny} ${ex} ${ey}Q${mx - nx} ${my - ny} ${cx} ${cy}Z`} fill={i > 1 ? '#a6d468' : '#7cb84a'} /> })}
      {state === 'x' && <Path d={`M${cx - r * 0.3} ${cy - r * 0.3}l${r * 0.6} ${r * 0.6}m0 ${-r * 0.6}l${-r * 0.6} ${r * 0.6}`} stroke="#c98a6a" strokeW={2.5} />}
      {state === 'p' && <Rect x={x + s * 0.22} y={y + s * 0.22} w={s * 0.56} h={s * 0.56} r={s * 0.08} stroke="#58655a" strokeW={1.5} dash={[3, 4]} />}
    </>
  )
}

export default function SeedTray() {
  const trays = useRecords('./trays')
  const [id, setId] = useState('s1')
  const [brush, setBrush] = useState(null)
  const [name, setName] = useState('')
  const t = trays.get(id) ?? trays[0], cols = screen.narrow ? 5 : 8, rows = 40 / cols
  const w = screen.narrow ? screen.width - 28 : Math.min(720, (screen.height - 210) * 1.5), s = (w - 28) / cols, h = s * rows + 28
  const paint = e => { const c = Math.floor((e.x - 14) / s), r = Math.floor((e.y - 14) / s), i = r * cols + c; if (!t || c < 0 || c >= cols || r < 0 || r >= rows) return
    const was = t.cells[i], to = brush ?? NEXT[was]; if (was !== to) trays.put(t.id, { cells: t.cells.slice(0, i) + to + t.cells.slice(i + 1) }) }
  const add = () => { if (name.trim()) setId(trays.add({ name: name.trim(), sown: today(), takes: 10, cells: fill(''), place: '', tag: TAGS[trays.length % 5] })); setName('') }
  const sown = t ? count(t, 'supx') : 0, up = t ? count(t, 'up') : 0, days = t ? age(t.sown) : 0
  const say = !t ? '' : !sown ? 'Nothing sown. Tap a cell, or pick a state and drag.' : days < t.takes - 3 ? `Too early to judge: they need about ${t.takes} days.` : up / sown > 0.75 ? 'A good batch of seed.' : days > t.takes + 7 ? `${count(t, 's')} are probably not coming.` : 'Most should show this week.'
  return (
    <Row w="fill" minH={screen.height} wrap={screen.narrow} align="start" justify="center" gap={screen.narrow ? 24 : 56} pad={screen.narrow ? [14, 20] : [40, 48]}>
      <Col w={w} gap={0}>
        <Row w="fill" gap={4} align="end" pad={[14, 0]}>
          {trays.map(o => { const on = o.id === t.id; return ( // white plastic labels, pushed into the edge of the tray
            <Col key={o.id} w={screen.narrow ? 104 : 170} h={on ? 74 : 56} pad={[10, 9]} gap={3} radius={[6, 6, 0, 0]} bg="surface" border="line" borders="tlr" onPress={() => setId(o.id)} label={o.name} motion="spring">
              <Row w="fill" gap={7}><Col w={10} h={10} radius={5} bg={o.tag} border="text" /><Text size="sm" weight={on ? 700 : 400} grow lines={1}>{o.name.split(' ')[0]}</Text></Row><Text size={12} color="muted" lines={1}>{age(o.sown)} days</Text>
            </Col>) })}
        </Row>
        {t && <Draw w={w} h={h} label={`Tray of ${t.name}`} cursor="pointer" onPress={paint} onDrag={e => brush && paint(e)}><Rect x={0} y={0} w={w} h={h} r={12} fill="#2c322d" /><Rect x={6} y={6} w={w - 12} h={h - 12} r={9} stroke="#454e47" strokeW={2} />{[...t.cells].map((c, i) => <Cell key={i} state={c} old={days} x={14 + i % cols * s} y={14 + Math.floor(i / cols) * s} s={s} />)}</Draw>}
        <Row w="fill" gap={6} wrap pad={[0, 14]}>
          {[[null, 'Next step'], ...Object.entries(STATES)].map(([k, l]) => <Button key={l} size="sm" kind={brush === k ? 'primary' : 'outline'} onPress={() => setBrush(k)}>{l}</Button>)}
        </Row>
      </Col>
      {t ? (
        <Col w={screen.narrow ? 'fill' : 330} gap={20} pad={screen.narrow ? 0 : [0, 74]}>
          <Entry value={t.name} onChange={v => trays.put(t.id, { name: v })} size={20} weight={700} label="What is in the tray" />
          <Col gap={0}><Text size={76} weight={700} leading={1} track={-4}>{sown ? Math.round(up / sown * 100) : 0}%</Text><Text>came up, {up} of {sown} cells</Text></Col>
          <Text color="muted">{say}</Text>
          <Col w="fill" gap={0}>
            <Row w="fill" h={46} border="line" borders="t"><Text grow>Sown {days ? `${days} ${days === 1 ? 'day' : 'days'} ago` : 'today'}</Text><Button size="sm" icon="minus" label="A day later" off={days < 1} onPress={() => trays.put(t.id, { sown: today(1 - days) })} /><Button size="sm" icon="plus" label="A day earlier" onPress={() => trays.put(t.id, { sown: today(-1 - days) })} /></Row>
            <Row w="fill" h={46} border="line" borders="t"><Text grow>Days to come up</Text><Stepper value={t.takes} min={2} max={60} onChange={takes => trays.put(t.id, { takes })} /></Row>
            <Row w="fill" h={46} border="line" borders="tb" gap={12}><Text>Stands</Text><Entry grow value={t.place} onChange={place => trays.put(t.id, { place })} placeholder="on the sill" align="end" label="Where it stands" /></Row>
          </Col>
          <Input placeholder="Sow another tray" icon="plus" value={name} onChange={setName} onEnter={add} /><Button kind="quiet" icon="trash" onPress={() => trays.remove(t.id)}>Remove this tray</Button>
        </Col>
      ) : <Col w={320} gap={12}><Text size="lg" weight={700}>No trays yet</Text><Input placeholder="What are you sowing?" value={name} onChange={setName} onEnter={add} /></Col>}
    </Row>
  )
}
