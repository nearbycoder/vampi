export const page = { title: 'Seam', icon: 'mountain', about: 'Dig for ore and get back up in time', style: {
  dark: false, colors: { bg: '#e9e2d0', surface: '#f6f1e3', raised: '#ddd3bb', line: '#bba987', text: '#2a231a', muted: '#6d5f4a', accent: '#8a3b1f', onAccent: '#fbf3e4' },
  fonts: { body: 'slab', title: 'slab' }, radius: { control: 2, card: 2 } } }

const W = 13, BEDS = [[0, '#b98f5c', 'Loam'], [6, '#a5744a', 'Clay'], [14, '#8f8468', 'Limestone'], [24, '#6f6a66', 'Shale'], [36, '#574b52', 'Basalt'], [52, '#3d3440', 'Deep rock']]
const ORES = { coal: { name: 'Coal', color: '#1f1c1b', pay: 6, from: 1 }, copper: { name: 'Copper', color: '#d9762f', pay: 14, from: 5 }, silver: { name: 'Silver', color: '#e8e6df', pay: 32, from: 13 }, gold: { name: 'Gold', color: '#f0bf36', pay: 75, from: 23 }, ruby: { name: 'Ruby', color: '#d3263f', pay: 180, from: 37 } }
const KIT = { tank: { name: 'Air tank', cost: 60, about: v => `${55 + v * 25} breaths` }, bag: { name: 'Ore bag', cost: 45, about: v => `Holds ${6 + v * 4}` }, pick: { name: 'Drill', cost: 80, about: v => `Rock costs ${Math.max(1, 4 - v)}` } }
const noise = (x, y, s) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v) }
const bedAt = y => BEDS.findLast(b => y >= b[0]), cap = (kit, k) => (k === 'tank' ? 55 + kit.tank * 25 : 6 + kit.bag * 4)
// What lies at a place never changes, so only what is dug has to be kept.
function at(x, y, s) {
  if (y < 1) return null
  const v = noise(x, y, s), kinds = Object.keys(ORES).filter(k => y >= ORES[k].from)
  if (v < 0.07 && y > 3) return 'rock'
  if (v > 0.84) return kinds[Math.max(0, kinds.length - 1 - Math.floor(noise(y, x, s) * 3))]
  return null
}
const fresh = () => ({ seed: Math.floor(Math.random() * 900), x: 6, y: 0, dug: { '6,1': 1, '6,2': 1, '5,2': 1 }, air: 55, bag: [], money: 0, deep: 0, kit: { tank: 0, bag: 0, pick: 0 }, lost: '' })

export default function Seam() {
  const [g, setG] = useSaved('mine', fresh())
  const small = screen.narrow, cell = small ? screen.width / 9 : 60, across = small ? 9 : W, high = small ? screen.height - 214 : screen.height, rows = Math.ceil(high / cell) + 1
  const move = (dx, dy) => setG(o => {
    if (o.lost) return o
    const x = o.x + dx, y = o.y + dy, id = `${x},${y}`
    if (x < 0 || x >= W || y < 0) return o
    const what = o.dug[id] || y === 0 ? null : at(x, y, o.seed), n = { ...o, x, y, lost: '' }
    const cost = y === 0 && o.y === 0 ? 0 : o.dug[id] || y === 0 ? 1 : what === 'rock' ? 2 * Math.max(1, 4 - o.kit.pick) : 2
    n.air = o.air - cost
    if (y > 0) { n.dug = { ...o.dug, [id]: 1 }; if (what && what !== 'rock' && o.bag.length < cap(o.kit, 'bag')) n.bag = [...o.bag, what] }
    n.deep = Math.max(o.deep, y)
    if (y === 0) { n.air = cap(o.kit, 'tank'); n.money = o.money + n.bag.reduce((a, k) => a + ORES[k].pay, 0); n.bag = [] }
    else if (n.air <= 0) { n.air = 0; n.lost = `Out of air at ${y * 5} metres. ${n.bag.length ? 'The bag stays below.' : ''}` }
    return n
  })
  const rescue = () => setG(o => ({ ...o, x: 6, y: 0, bag: [], air: cap(o.kit, 'tank'), lost: '' }))
  const buy = k => setG(o => { const cost = KIT[k].cost * (o.kit[k] + 1) ** 2; if (o.money < cost || o.kit[k] > 4) return o; const kit = { ...o.kit, [k]: o.kit[k] + 1 }; return { ...o, money: o.money - cost, kit, air: k === 'tank' ? cap(kit, 'tank') : o.air } })
  useKey('left', () => move(-1, 0)); useKey('right', () => move(1, 0)); useKey('up', () => move(0, -1)); useKey('down', () => move(0, 1)); useKey(['space', 'enter'], () => g.lost && rescue())
  const top = Math.max(-2, g.y - Math.floor(rows * 0.45)), left = small ? Math.max(0, Math.min(W - 9, g.x - 4)) : 0
  const cells = Array.from({ length: rows }, (_, r) => Array.from({ length: across }, (_, c) => ({ x: left + c, y: top + r }))).flat().filter(p => p.y > 0)
  const px = x => (x - left) * cell, py = y => (y - top) * cell, box = (p, i) => `M${px(p.x) + i} ${py(p.y) + i}h${cell - i * 2}v${cell - i * 2}h${-cell + i * 2}z`
  const found = cells.map(p => ({ ...p, k: g.dug[`${p.x},${p.y}`] ? 'dug' : at(p.x, p.y, g.seed) })), gem = (p, a) => { const x = px(p.x) + cell / 2, y = py(p.y) + cell / 2, r = cell * a; return `M${x - r} ${y}L${x - r * 0.4} ${y - r * 0.8}L${x + r * 0.7} ${y - r * 0.5}L${x + r} ${y + r * 0.3}L${x + r * 0.2} ${y + r * 0.9}L${x - r * 0.7} ${y + r * 0.6}Z` }
  const goTo = e => { const dx = e.x - px(g.x) - cell / 2, dy = e.y - py(g.y) - cell / 2; Math.abs(dx) > Math.abs(dy) ? move(Math.sign(dx), 0) : move(0, Math.sign(dy) || 1) }
  const wide = across * cell, need = g.y, full = g.bag.length >= cap(g.kit, 'bag')
  const mine = (
    <Draw w={wide} h={high} onPress={goTo} label="Mine">
      <Rect x={0} y={0} w={wide} h={Math.max(0, py(1))} fill="#dfe6e0" />
      {BEDS.map(([y, c, name], i) => { const a = py(Math.max(1, y)), b = py(BEDS[i + 1]?.[0] ?? 999); return b > 0 && a < high && <Fragment key={name}><Path d={`M0 ${a}${Array.from({ length: 9 }, (_, j) => `L${(j + 0.5) * wide / 9} ${a + (y ? Math.sin(j * 2.1 + i) * cell * 0.16 : 0)}`).join('')}L${wide} ${a}V${high + 9}H0Z`} fill={c} /><Path d={Array.from({ length: 5 }, (_, j) => `M${(j * 0.21 + i * 0.07) % 1 * wide} ${a + cell * (1.3 + j * 1.7)}h${cell * 0.8}m${cell * 0.3} 0h${cell * 0.4}`).join('')} stroke="#ffffff" strokeW={1.5} opacity={0.16} /></Fragment> })}
      <Path d={found.filter(p => p.k === 'rock').map(p => gem(p, 0.44)).join('')} fill="#2f2b2b" opacity={0.55} />
      {Object.entries(ORES).map(([k, o]) => <Path key={k} d={found.filter(p => p.k === k).map(p => gem(p, 0.27)).join('')} fill={o.color} />)}
      <Path d={found.filter(p => p.k && p.k !== 'rock' && p.k !== 'dug' && p.k !== 'coal').map(p => `M${px(p.x) + cell * 0.36} ${py(p.y) + cell * 0.4}l${cell * 0.16} ${-cell * 0.06}`).join('')} stroke="#ffffff" strokeW={2} opacity={0.7} />
      <Path d={found.filter(p => p.k === 'dug').map(p => box(p, -0.5)).join('')} fill="#1d1613" opacity={0.86} />
      <Path d={`M0 ${py(1)}H${wide}`} stroke="#5f7a4a" strokeW={5} />
      <Path d={`M${px(5.2)} ${py(1)}V${py(-0.5)}L${px(6.5)} ${py(-1.1)}L${px(7.8)} ${py(-0.5)}V${py(1)}M${px(5.2)} ${py(0)}L${px(7.8)} ${py(1)}M${px(7.8)} ${py(0)}L${px(5.2)} ${py(1)}`} stroke="text" strokeW={3} opacity={0.8} />
      <Path d={`M${px(6.5)} ${py(-1.1)}V${py(g.x === 6 ? g.y + 0.2 : 1)}`} stroke="#8a7a60" strokeW={1.5} />
      <Rect x={px(g.x) + cell * 0.24} y={py(g.y) + cell * 0.3} w={cell * 0.52} h={cell * 0.62} r={cell * 0.16} fill="#f3b229" /><Circle cx={px(g.x) + cell * 0.5} cy={py(g.y) + cell * 0.3} r={cell * 0.17} fill="#fff3cd" /><Path d={`M${px(g.x) + cell * 0.24} ${py(g.y) + cell * 0.66}h${cell * 0.52}`} stroke="text" strokeW={3} />
      {Array.from({ length: rows }, (_, r) => top + r).filter(y => y > 0 && y % 5 === 0).map(y => <Label key={y} x={wide - 8} y={py(y) + cell / 2} anchor="end" base="middle" size={13} font="slab" color="#ffffff">{`${y * 5} m`}</Label>)}
    </Draw>
  )
  const air = g.air / cap(g.kit, 'tank'), short = g.air < need + 8 && g.y > 0
  const gauge = <Col w="fill" gap={5}><Row w="fill" justify="between"><Text size={14} color={short ? 'accent' : 'muted'}>{short ? 'Turn back now' : 'Air'}</Text><Text size={14}>{`${g.air}, ${need} to the top`}</Text></Row><Progress value={air} h={10} color={short ? 'accent' : 'text'} /></Col>
  const bag = <Row gap={4} wrap label={`${g.bag.length} in the bag`}>{Array.from({ length: cap(g.kit, 'bag') }, (_, i) => <Col key={i} w={small ? 14 : 18} h={small ? 14 : 18} radius={3} bg={g.bag[i] ? ORES[g.bag[i]].color : undefined} border={full ? 'accent' : 'line'} />)}</Row>
  const shop = <Grid w="fill" cols={small ? 3 : 1} gap={small ? 6 : 8}>{Object.entries(KIT).map(([k, q]) => { const cost = q.cost * (g.kit[k] + 1) ** 2, can = g.y === 0 && g.money >= cost && g.kit[k] < 5; return <Col key={k} pad={small ? [8, 7] : [12, 10]} gap={2} border={can ? 'text' : 'line'} bg="surface" opacity={can || g.y === 0 ? 1 : 0.6} onPress={() => can && buy(k)} label={`Buy ${q.name}`}><Text size={small ? 13 : 16} weight={700} lines={1}>{q.name}</Text><Text size={small ? 12 : 14} color="muted" lines={1}>{q.about(g.kit[k])}</Text><Text size={small ? 13 : 14} weight={600} color={can ? 'accent' : 'muted'}>{g.kit[k] > 4 ? 'Best there is' : `${cost} to better`}</Text></Col> })}</Grid>
  const lost = g.lost && <Dialog title="No air" actions={<Button kind="primary" onPress={rescue}>Winch up</Button>}><Text leading={1.5}>{g.lost}</Text></Dialog>
  return small ? <Col w="fill" minH={screen.height}>{mine}<Col w="fill" h={214} gap={9} pad={[12, 10]} bg="bg"><Row w="fill" justify="between"><Text size={26} weight={700} leading={1}>{g.money}</Text>{bag}</Row>{gauge}{shop}</Col>{lost}</Col> : (
    <Row w="fill" h={screen.height} align="stretch" justify="between">
      {mine}
      <Col grow pad={[32, 30]} gap={26} justify="between">
        <Col gap={4}><Text size={18} color="muted">Seam</Text><Text size={68} weight={700} leading={1}>{g.money}</Text><Text size={15} color="muted">{g.y ? `${bedAt(g.y)[2]}, ${g.y * 5} metres down. Deepest ${g.deep * 5}` : 'At the head of the shaft. Ore is sold here.'}</Text></Col>
        <Col gap={18}>{gauge}<Col gap={8}><Text size={14} color={full ? 'accent' : 'muted'}>{full ? 'The bag is full' : 'Bag'}</Text>{bag}</Col></Col>
        <Col gap={8}>{shop}<Text size={13} color="muted">{g.y ? 'Come up to buy' : 'Arrow keys dig. Better gear lets you go deeper.'}</Text></Col>
        <Row gap={16} wrap>{Object.values(ORES).map(o => <Row key={o.name} gap={6}><Col w={12} h={12} radius={3} bg={o.color} border="line" /><Text size={13}>{`${o.name} ${o.pay}`}</Text></Row>)}<Text size={13} color="muted" onPress={() => setG(fresh())} underline label="Reset to a new mine">New mine</Text></Row>
      </Col>{lost}
    </Row>
  )
}
