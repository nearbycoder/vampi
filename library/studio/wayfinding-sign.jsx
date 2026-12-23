export const page = { title: 'Sign panel', icon: 'compass', about: 'Arrows, words and pictures people read while walking', style: {
  dark: false, colors: { bg: '#cfcdc8', surface: '#e0deda', raised: '#bdbab4', line: '#a5a29b', text: '#191a1b', muted: '#55544f', accent: '#191a1b', onAccent: '#ffffff' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 2, card: 0 } } }

const PANELS = { Black: ['#17181a', '#f6f4ee', '#ffc91f'], Yellow: ['#ffc91f', '#17181a', '#17181a'], Blue: ['#0d4f8b', '#ffffff', '#ffd84a'], White: ['#fbfaf7', '#17181a', '#c5281c'] }
// Pictures and arrows fill a square of 40.
const PICS = {
  None: '', Platform: 'M10 5H30Q34 5 34 10V27Q34 31 30 31H10Q6 31 6 27V10Q6 5 10 5ZM10 10V19H18.5V10ZM21.5 10V19H30V10ZM10 23V27H15V23ZM25 23V27H30V23ZM9 33H14L10 38H5ZM26 33H31L35 38H30Z',
  Lift: 'M6 4H34V36H6ZM10 8V32H30V8ZM20 10L25 18H15ZM20 30L15 22H25Z', Stairs: 'M4 36V29H12V22H20V15H28V8H36V36Z', Coffee: 'M6 12H28V15H33Q36 15 36 19V22Q36 27 30 27H27Q25 32 19 32H15Q6 32 6 22ZM28 19V23H31Q32 23 32 21.5V19ZM4 34H30V37H4ZM11 3H14V9H11ZM19 3H22V9H19Z',
  Toilets: 'M9 8A3.5 3.5 0 1 1 16 8A3.5 3.5 0 1 1 9 8ZM8 13H17V25H15.5V37H9.5V25H8ZM24 8A3.5 3.5 0 1 1 31 8A3.5 3.5 0 1 1 24 8ZM25 13H30L34 27H30.5V37H24.5V27H21ZM18.8 4H20.2V37H18.8Z', Tickets: 'M3 11H37V17A3 3 0 0 0 37 23V29H3V23A3 3 0 0 0 3 17ZM12 14V26H14V14ZM18 15V17.5H31V15ZM18 21V23.5H27V21Z', Parking: 'M4 4H36V36H4ZM13 9V31H18V23H22Q29 23 29 16Q29 9 22 9ZM18 13H21Q24 13 24 16Q24 19 21 19H18Z', Exit: 'M4 4H22V9H9V31H22V36H4ZM16 17H26V10L37 20L26 30V23H16Z',
}
const turn = deg => { const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180); return [[17, 37], [17, 14], [8, 23], [8, 15.5], [20, 4], [32, 15.5], [32, 23], [23, 14], [23, 37]].map(([x, y], i) => `${i ? 'L' : 'M'}${(20 + (x - 20) * c - (y - 20) * s).toFixed(1)} ${(20 + (x - 20) * s + (y - 20) * c).toFixed(1)}`).join('') + 'Z' }
const WAYS = [270, 315, 0, 45, 90, 180], NAMES = { 0: 'Straight on', 45: 'Ahead right', 90: 'Right', 180: 'Back or down', 270: 'Left', 315: 'Ahead left' }
export const samples = { './rows': [{ words: 'Platforms 1 to 6', pic: 'Platform', way: 0, order: 1 }, { words: 'Tickets', pic: 'Tickets', way: 270, order: 2 }, { words: 'Harbour exit', pic: 'Exit', way: 90, order: 3 }, { words: 'Lift to bridge', pic: 'Lift', way: 45, order: 4 }, { words: 'Toilets', pic: 'Toilets', way: 90, order: 5 }] }
const Glyph = ({ d, size, color }) => <Draw w={size} h={size} view={[40, 40]}><Path d={d} fill={color} /></Draw>

export default function SignPanel() {
  const rows = useRecords('./rows', { sort: 'order' })
  const [openId, setOpenId] = useSaved('open', 's1')
  const [look, setLook] = useSaved('look', 'Black')
  const [far, setFar] = useSaved('metres', 12)
  const slim = screen.narrow, r = rows.get(openId) ?? rows[0], [bg, fg, tip] = PANELS[look]
  // About one centimetre of capital for every three metres, and never under 1.5 cm.
  const cap = Math.max(15, Math.round(far * 10 / 3)), em = cap / 0.7, longest = Math.max(8, ...rows.map(q => q.words.length)), rowMm = Math.round(em * 1.55), wideMm = Math.round((longest * em * 0.54 + em * 3.4) / 50) * 50, highMm = rowMm * Math.max(1, rows.length) + Math.round(em * 0.6)
  const W = slim ? screen.width - 28 : 700, rowH = Math.min(slim ? 58 : 98, (slim ? 330 : 570) / Math.max(1, rows.length)), size = Math.min(rowH * 0.58, (W - rowH * 2.1 - 30) / longest / 0.54), pic = Math.min(rowH * 0.66, size * 1.35)
  // Rows with the same arrow belong together, or people read the sign twice.
  const split = rows.find((q, i) => i > 1 && rows[i - 1].way !== q.way && rows.slice(0, i - 1).some(o => o.way === q.way))
  const add = () => setOpenId(rows.add({ words: 'Café', pic: 'Coffee', way: 270, order: Date.now() })), save = f => rows.put(r.id, f)
  const move = by => { const i = rows.findIndex(q => q.id === r.id), o = rows[i + by]; if (o) { const mine = r.order; rows.put(r.id, { order: o.order }); rows.put(o.id, { order: mine }) } }
  const group = () => { const order = []; for (const q of rows) if (!order.includes(q.way)) order.push(q.way); order.flatMap(w => rows.filter(q => q.way === w)).forEach((q, i) => rows.put(q.id, { order: i + 1 })) }
  const sign = (
    <Col w={W} gap={0} bg={bg} radius={4} pad={[0, slim ? 8 : 14]} shadow={{ y: slim ? 10 : 22, blur: slim ? 20 : 44, color: '#00000055' }}>
      {rows.map((q, i) => (
        <Row key={q.id} w="fill" h={rowH} gap={rowH * 0.2} pad={[slim ? 12 : 26, 0]} bg={q.id === r?.id ? fg + '1c' : undefined} border={i && rows[i - 1].way !== q.way ? fg + '66' : undefined} borders="t" label={`${q.words}, ${NAMES[q.way].toLowerCase()}`} onPress={() => setOpenId(q.id)}>
          <Glyph d={turn(q.way)} size={pic} color={tip} />{q.pic !== 'None' && <Glyph d={PICS[q.pic]} size={pic} color={fg} />}<Text grow size={size} weight={600} color={fg} lines={1} leading={1.3}>{q.words || ' '}</Text>
        </Row>
      ))}
      {!rows.length && <Col w="fill" h={200} align="center" justify="center"><Text color={fg}>A blank panel. Add a line.</Text></Col>}
    </Col>
  )
  const Tile = ({ on, d, name, onPress }) => <Col w={slim ? 48 : 46} h={slim ? 48 : 46} align="center" justify="center" bg={on ? 'accent' : 'surface'} label={name} tip={name} onPress={onPress}>{d ? <Glyph d={d} size={26} color={on ? 'onAccent' : 'text'} /> : <Icon name="close" size={16} color={on ? 'onAccent' : 'text'} />}</Col>
  const tools = (
    <Col grow={!slim} w={slim ? 'fill' : undefined} gap={slim ? 20 : 26}>
      {r ? <><Row w="fill" gap={4} border="text" borders="b" borderW={2}><Entry grow value={r.words} label="Words" size={26} weight={600} onChange={v => save({ words: v.slice(0, 26) })} /><Button kind="quiet" icon="arrow-up" label="Move up" onPress={() => move(-1)} /><Button kind="quiet" icon="arrow-down" label="Move down" onPress={() => move(1)} /><Button kind="quiet" icon="trash" label="Remove line" onPress={() => rows.remove(r.id)} /></Row>
        <Row w="fill" gap={6} wrap>{WAYS.map(w => <Tile key={w} name={NAMES[w]} d={turn(w)} on={r.way === w} onPress={() => save({ way: w })} />)}</Row>
        <Row w="fill" gap={6} wrap>{Object.keys(PICS).map(k => <Tile key={k} name={k} d={PICS[k]} on={r.pic === k} onPress={() => save({ pic: k })} />)}</Row></> : null}
      <Col w="fill" gap={8}><Row w="fill" align="end"><Text grow>Read from</Text><Text size={26} weight={600}>{`${far} m`}</Text></Row><Slider label="Reading distance in metres" min={3} max={45} value={far} onChange={setFar} /></Col>
      <Grid cols={3} gap={0}>{[['Capitals', `${cap} mm`], ['Panel', `${(wideMm / 1000).toFixed(2)} m wide`], ['', `${(highMm / 1000).toFixed(2)} m high`]].map(([a, b]) => <Col key={b} gap={2}><Text size="sm" color="muted">{a || ' '}</Text><Text weight={600}>{b}</Text></Col>)}</Grid>
      {rows.length > 6 ? <Text color="#8c1f12">More than six lines. People stop walking to read it.</Text> : split ? <Row w="fill" gap={12}><Text grow color="#8c1f12">{`The arrows for ${NAMES[split.way].toLowerCase()} are apart.`}</Text><Button size="sm" onPress={group}>Put together</Button></Row> : <Text color="muted">Lines that go the same way stand together.</Text>}
      <Row w="fill" gap={8} wrap><Button kind="primary" icon="plus" off={rows.length > 7} onPress={add}>Line</Button><Space />{Object.entries(PANELS).map(([k, c]) => <Col key={k} w={40} h={40} bg={c[0]} align="center" justify="center" border={look === k ? 'text' : 'line'} borderW={look === k ? 3 : 1} label={`${k} panel`} tip={k} onPress={() => setLook(k)}><Text color={c[1]} weight={700}>a</Text></Col>)}</Row>
    </Col>
  )
  if (slim) return <Col w="fill" gap={26} pad={[14, 20]}>{sign}{tools}</Col>
  return <Row w="fill" minH={screen.height} gap={52} pad={[48, 40]}><Col w={W} gap={0} align="center"><Row w={420} justify="between">{[0, 1].map(i => <Col key={i} w={8} h={70} bg="#8d8a84" />)}</Row>{sign}</Col>{tools}</Row>
}
