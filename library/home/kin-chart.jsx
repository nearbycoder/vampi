export const page = { title: 'Kin chart', icon: 'tree', about: 'The family tree, stitched on linen', style: {
  dark: false, colors: { bg: '#e6dcc8', surface: '#f6f0e3', raised: '#d8cbb0', line: '#bba98a', text: '#3a2420', muted: '#745a4c', accent: '#a3262a', onAccent: '#fbf5ea', bad: '#a3262a' },
  fonts: { body: 'serif', title: 'serif' }, radius: { control: 2, card: 2 }, sizes: { sm: 14, md: 16, lg: 19 } } }
// Everybody has an id, a pair of parents, a partner and years. The tree is worked out from that.
const kin = (id, name, from, to, mum, dad, mate) => ({ id, name, from, to: to ?? '', mum: mum ?? '', dad: dad ?? '', mate: mate ?? '' })
export const samples = { './kin': [kin('ruth', 'Ruth', 1931, 2014, '', '', 'emil'), kin('emil', 'Emil', 1928, 2003), kin('anna', 'Anna', 1956, null, 'ruth', 'emil', 'piet'), kin('piet', 'Piet', 1953), kin('karl', 'Karl', 1959, 2019, 'ruth', 'emil', 'sofia'), kin('sofia', 'Sofia', 1961), kin('hanne', 'Hanne', 1964, null, 'ruth', 'emil'), kin('milan', 'Milan', 1984, null, 'anna', 'piet', 'noor'), kin('noor', 'Noor', 1986), kin('lies', 'Lies', 1988, null, 'anna', 'piet'), kin('jan', 'Jan', 1991, null, 'sofia', 'karl'), kin('ada', 'Ada', 2015, null, 'noor', 'milan'), kin('tobi', 'Tobi', 2018, null, 'noor', 'milan')] }
// Cross-stitch patterns, one letter for each stitch.
const MOTIF = { heart: ['.xx.xx.', 'xxxxxxx', 'xxxxxxx', '.xxxxx.', '..xxx..', '...x...'], star: ['...g...', '.g.g.g.', '..ggg..', 'ggggggg', '..ggg..', '.g.g.g.', '...g...'], tree: ['....g....', '...ggg...', '..ggxgg..', '...ggg...', '..ggggg..', '.gxgggxg.', '...ggg...', '..ggggg..', '.ggxggxgg.', '....b....', '....b....'], bird: ['..bb.....', '.bbbb....', 'yb.bbb..b', '..bbbbbbb', '..bbbbb..', '...y.y...'] }
const THREAD = { x: '#a3262a', g: '#3f6b4c', b: '#33507d', y: '#c98a26' }
const cross = (rows, x, y, s, key) => ['x', 'g', 'b', 'y'].map(c => { let d = ''; rows.forEach((r, j) => r.split('').forEach((v, i) => { if (v === c) d += `M${x + i * s + 0.6} ${y + j * s + 0.6}l${s - 1.2} ${s - 1.2}m0 ${1.2 - s}l${1.2 - s} ${s - 1.2}` })); return !!d && <Path key={key + c} d={d} stroke={THREAD[c]} strokeW={s * 0.44} /> })

export default function KinChart() {
  const kins = useRecords('./kin')
  const [id, setId] = useState('milan')
  const get = k => kins.find(p => p.id === k), one = get(id), mates = p => kins.find(o => o.id !== p.id && (o.id === p.mate || o.mate === p.id)), kids = (p, m) => kins.filter(k => [k.mum, k.dad].includes(p.id) || (m && [k.mum, k.dad].includes(m.id))).sort((a, b) => a.from - b.from)
  // A branch is a person, the partner beside them and the children under them. Its width is known before it is placed.
  const BW = 124, seen = {}, spots = {}, wires = []
  const measure = p => { if (seen[p.id]) return null; seen[p.id] = true; const m = mates(p); if (m) seen[m.id] = true; const under = kids(p, m).map(measure).filter(Boolean); return { p, m, under, w: Math.max(m ? BW * 2 : BW, under.reduce((a, u) => a + u.w, 0)) } }
  const roots = kins.filter(p => !p.mum && !p.dad && !(mates(p) && (mates(p).mum || mates(p).dad))).sort((a, b) => a.from - b.from).map(measure).filter(Boolean)
  let deep = 0
  const place = (b, x, row) => {
    deep = Math.max(deep, row); const c = x + b.w / 2
    spots[b.p.id] = [b.m ? c - BW / 2 : c, row]; if (b.m) { spots[b.m.id] = [c + BW / 2, row]; wires.push({ mate: true, x: c, row }) }
    let u = x + (b.w - b.under.reduce((a, k) => a + k.w, 0)) / 2
    b.under.forEach(k => { wires.push({ from: c, to: u + k.w / 2 - (k.m ? BW / 2 : 0), row }); place(k, u, row + 1); u += k.w })
  }
  let across = 0; roots.forEach(r => { place(r, across, 0); across += r.w })
  const RH = 152, wide = screen.narrow ? screen.width : screen.width - 350, high = screen.narrow ? Math.max(420, (deep + 1) * RH * 0.78 + 84) : screen.height, s = Math.min(1.25, (wide - (screen.narrow ? 20 : 90)) / Math.max(1, across), (high - 110) / ((deep + 1) * RH)), big = screen.narrow ? Math.max(s, 0.78) : s, W = Math.max(wide, across * big + 40), ox = (W - across * big) / 2, oy = Math.max(screen.narrow ? 40 : 66, (high - (deep + 1) * RH * big) / 2), X = x => ox + x * big, Y = r => oy + (r * RH + 52) * big
  const put = v => kins.put(one.id, v), child = () => { const m = mates(one); setId(kins.add({ name: 'New name', from: Math.min(+today().slice(0, 4), +one.from + 28), to: '', mum: one.id, dad: m?.id ?? '', mate: '' })) }
  const mate = () => setId(kins.add({ name: 'New name', from: one.from, to: '', mum: '', dad: '', mate: one.id }))
  const border = Array.from({ length: Math.ceil(W / 48) }, (_, i) => i), living = kins.filter(p => !p.to).length
  const chart = (
    <Draw w={W} h={high} label="Family tree" cursor="pointer" onPress={e => { const hit = Object.entries(spots).find(([, [x, r]]) => Math.abs(X(x) - e.x) < 58 * big && Math.abs(Y(r) - e.y) < 48 * big); if (hit) setId(hit[0]) }}>
      <Path d={Array.from({ length: Math.ceil(W / 6) }, (_, i) => `M${i * 6} 0V${high}`).join('') + Array.from({ length: Math.ceil(high / 6) }, (_, i) => `M0 ${i * 6}H${W}`).join('')} stroke="#cdbf9f" strokeW={1} opacity={0.55} />
      {[14, high - 38].map(y => <Path key={y} d={border.map(i => `M${i * 48} ${y + 12}l12 -12l12 12l12 12l12 -12`).join('')} stroke="#a3262a" strokeW={3} dash={[4, 2.5]} />)}
      {wires.map((w, i) => w.mate ? <Fragment key={i}>{cross(MOTIF.heart, X(w.x) - 10.5 * big, Y(w.row) - 12 * big, 3 * big, i)}</Fragment> : <Path key={i} d={`M${X(w.from)} ${Y(w.row) + 14 * big}V${Y(w.row) + 74 * big}H${X(w.to)}V${Y(w.row + 1) - 50 * big}`} stroke="#3f6b4c" strokeW={3} dash={[6, 4]} />)}
      {Object.entries(spots).map(([k, [x, r]]) => { const p = get(k), on = k === one?.id, m = p.to ? MOTIF.star : +p.from > +today().slice(0, 4) - 18 ? MOTIF.bird : MOTIF.tree, z = m === MOTIF.tree ? 3 : 3.6
        return (
          <Fragment key={k}>
            {on && <Rect x={X(x) - 56 * big} y={Y(r) - 46 * big} w={112 * big} h={92 * big} fill="#f6f0e3" stroke="#a3262a" strokeW={2.5} dash={[6, 4]} />}
            {cross(m, X(x) - m[0].length * z * big / 2, Y(r) - 38 * big, z * big, k)}
            <Label x={X(x)} y={Y(r) + 17 * big} anchor="center" size={Math.max(15, 20 * big)} weight={700}>{p.name}</Label>
            <Label x={X(x)} y={Y(r) + 36 * big} anchor="center" size={Math.max(12, 14 * big)} color="muted">{p.to ? `${p.from} to ${p.to}` : `${p.from}`}</Label>
          </Fragment>
        )
      })}
    </Draw>
  )
  const Flow = screen.narrow ? Col : Row
  return (
    <Flow w="fill" minH={screen.height} align="stretch">
      {screen.narrow ? <Scroll w="fill" h={high} dir="x">{chart}</Scroll> : chart}
      <Col w={screen.narrow ? 'fill' : 350} bg="surface" gap={16} pad={screen.narrow ? [16, 22] : [32, 44]}>
        <Text size={screen.narrow ? 26 : 34} leading={1.1} weight={600}>{kins.length ? `${deep + 1} generations, ${living} living` : 'An empty cloth'}</Text>
        <Divider />
        {one ? <>
          <Entry value={one.name} onChange={name => put({ name })} size={24} weight={700} label="Name" />
          <Row w="fill" gap={12} align="end"><Field grow label="Born" type="number" value={String(one.from)} onChange={from => put({ from })} /><Field grow label="Died" type="number" value={String(one.to)} onChange={to => put({ to })} /></Row>
          <Text color="muted">{[get(one.mum), get(one.dad)].filter(Boolean).length ? `Child of ${[get(one.mum), get(one.dad)].filter(Boolean).map(p => p.name).join(' and ')}.` : 'Parents not known.'} {!!mates(one) && `With ${mates(one).name}.`}</Text>
          <Button wide kind="primary" icon="plus" off={kins.length > 40} onPress={child}>Child of {one.name}</Button>
          {!mates(one) && <Button wide onPress={mate}>Partner of {one.name}</Button>}
          {!kids(one).length && <Button wide kind="quiet" onPress={() => kins.remove(one.id)}>Unpick {one.name}</Button>}
        </> : kins.length ? <Text>Tap a name.</Text> : <Button kind="primary" onPress={() => setId(kins.add({ name: 'New name', from: 1950, to: '', mum: '', dad: '', mate: '' }))}>First person</Button>}
      </Col>
    </Flow>
  )
}
