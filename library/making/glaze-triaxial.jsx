export const page = { title: 'Glaze triaxial', icon: 'palette', about: 'Three glazes, twenty-one test tiles, one keeper', style: {
  dark: false, colors: { bg: '#eadfd6', surface: '#f8f2ec', raised: '#dccdc1', line: '#bfa999', text: '#2d2019', muted: '#75604f', accent: '#2d2019', onAccent: '#f8f2ec' },
  fonts: { body: 'sans', title: 'serif' }, radius: { control: 20, card: 10 } } }
export const samples = {
  './bases': [{ name: 'Celadon', ink: '#9fc2ac' }, { name: 'Iron red', ink: '#8c3a20' }, { name: 'Titanium white', ink: '#efe9dc' }],
  './tests': [{ id: '3-2-0', stars: 4, face: 'Gloss', note: 'Olive, breaks rust on the rim' }, { id: '1-3-1', stars: 5, face: 'Satin', note: 'Warm brown with cream veins. Use on the bowls.' }, { id: '0-5-0', stars: 2, face: 'Matt', note: 'Dry where thin' }, { id: '2-0-3', stars: 3, face: 'Runs', note: 'Ran 8 mm onto the shelf' }],
}
const FACES = ['Gloss', 'Satin', 'Matt', 'Runs', 'Crazed', 'Pinholes'],
  INKS = ['#9fc2ac', '#8c3a20', '#efe9dc', '#27425e', '#c9992f', '#2b2724', '#5d8a8d', '#b56a78']
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))
// Glazes darken each other, so colours are blended in the way of pigments: by the product rather than the mean.
const blend = (inks, parts) => '#' + [0, 1, 2].map(c => Math.round(inks.reduce((p, k, i) => p * Math.pow(Math.max(8, rgb(k)[c]) / 255, parts[i] / 5), 1) * 255).toString(16).padStart(2, '0')).join('')
const GRID = Array.from({ length: 6 }, (_, r) => Array.from({ length: r + 1 }, (_, k) => [5 - r, r - k, k])).flat()

export default function GlazeTriaxial() {
  const n = screen.narrow, bases = [...useRecords('./bases')].slice(0, 3),
    all = useRecords('./bases'),
    tests = useRecords('./tests'),
    [on, setOn] = useState('1-3-1'), [grams, setGrams] = useSaved('batch', 500), [dye, setDye] = useState(null)
  const inks = [0, 1, 2].map(i => bases[i]?.ink ?? '#cccccc'),
    names = [0, 1, 2].map(i => bases[i]?.name ?? 'Glaze'),
    parts = on.split('-').map(Number), t = tests.get(on), set = x => tests.put(on, { stars: 0, face: '', note: '', ...(t ?? {}), ...x })
  const W = n ? screen.width - 24 : Math.min(screen.width - 470, (screen.height - 100) * 1.08),
    s = W / 6,
    high = s * .86, H = high * 6 + 34,
    best = [...tests].sort((a, b) => b.stars - a.stars).filter(x => x.stars > 3).slice(0, 4)
  const pos = ([, b, c]) => { const r = b + c; return [W / 2 + (c - r / 2) * s, high * (r + .5) + 8] }
  return (
    <Row w="fill" minH={screen.height} wrap={n} align="center" justify="center" gap={n ? 18 : 56} pad={n ? [12, 14] : [36, 30]}>
      <Draw w={W} h={H} label="The test tiles. Tap one" cursor="pointer" onPress={e => { const q = GRID.map(p => [p, Math.hypot(pos(p)[0] - e.x, pos(p)[1] - e.y)]).sort((a, b) => a[1] - b[1])[0]; if (q[1] < s * .7) setOn(q[0].join('-')) }}>
        {GRID.map(p => { const id = p.join('-'), [x, y] = pos(p), q = s * .4, c = blend(inks, p), k = tests.get(id), lit = rgb(c).reduce((a, b) => a + b, 0) > 380, pic = id === on
          return <Fragment key={id}>
            {pic && <Rect x={x - q - 6} y={y - q - 6} w={q * 2 + 12} h={q * 2 + 12} r={q * .3 + 5} stroke="text" strokeW={3} />}
            <Rect x={x - q} y={y - q + 4} w={q * 2} h={q * 2} r={q * .3} fill="#2d2019" opacity={.2} /><Rect x={x - q} y={y - q} w={q * 2} h={q * 2} r={q * .3} fill="#c9a48a" />
              <Path d={`M${x - q} ${y + q * .5}V${y - q * .7}q0 ${-q * .3} ${q * .3} ${-q * .3}h${q * 1.4}q${q * .3} 0 ${q * .3} ${q * .3}V${y + q * .5}q${-q * .3} ${q * .2} ${-q * .6} ${q * .04}t${-q * .7} ${q * .1}t${-q * .7} ${-q * .14}Z`} fill={c} />
            <Path d={`M${x - q * .68} ${y - q * .2}V${y - q * .5}q0 ${-q * .2} ${q * .2} ${-q * .2}h${q * .5}`} stroke="#ffffff" strokeW={q * .1} opacity={.45} />
            {k?.stars > 0 && <Label x={x} y={y + q * .1} anchor="center" base="middle" size={Math.max(12, q * .55)} weight={700} color={lit ? '#2d2019' : '#ffffff'}>{k.stars}</Label>}
          </Fragment> })}
        <Label x={W / 2 + s * .55} y={high * .5 + 12} size={n ? 14 : 18} weight={600}>{names[0]}</Label><Label x={2} y={H - 4} size={n ? 14 : 18} weight={600}>{names[1]}</Label>
          <Label x={W - 2} y={H - 4} anchor="end" size={n ? 14 : 18} weight={600}>{names[2]}</Label>
      </Draw>
      <Col w={n ? 'fill' : 360} minW={280} gap={n ? 16 : 20}>
        <Row w="fill" gap={16}><Col w={74} h={74} radius={12} bg={blend(inks, parts)} />
          <Col grow gap={2}><Text font="serif" weight={600} size={30} leading={1.1}>{parts.map(p => p * 20).join(' : ')}</Text>
          <Text color="muted">{parts.map((p, i) => p && `${p * 20}% ${names[i].toLowerCase()}`).filter(Boolean).join(', ')}</Text></Col></Row>
        <Row w="fill" gap={12}>{[1, 2, 3, 4, 5].map(i => <Stack key={i} w={38} h={38} radius={19} bg={(t?.stars ?? 0) >= i ? 'text' : undefined} border="text" borderW={1.5} align="center" justify="center" onPress={() => set({ stars: t?.stars === i ? 0 : i })} label={`${i} of 5`}><Text weight={600} color={(t?.stars ?? 0) >= i ? 'surface' : 'text'}>{i}</Text></Stack>)}</Row>
        <Row w="fill" wrap gap={6}>{FACES.map(f => <Row key={f} h={36} pad={[13, 0]} radius={18} bg={t?.face === f ? 'text' : 'surface'} onPress={() => set({ face: t?.face === f ? '' : f })} label={f}><Text color={t?.face === f ? 'surface' : 'text'}>{f}</Text></Row>)}</Row>
        <Input lines={2} label="What came out of the kiln" placeholder="What came out of the kiln" value={t?.note ?? ''} onChange={note => set({ note })} />
        <Col gap={0} border="line" borders="t">{parts.map((p, i) => <Row key={i} w="fill" h={42} gap={10} border="line" borders="b"><Stack w={24} h={24} radius={12} bg={inks[i]} border="line" onPress={() => setDye(dye === i ? null : i)} label={`Colour of ${names[i]}`} />
          <Entry grow label="Name of the glaze" value={names[i]} onChange={name => bases[i] ? all.put(bases[i].id, { name }) : all.add({ name, ink: INKS[i] })} />
          <Text weight={600}>{Math.round(grams * p / 5)} g</Text></Row>)}</Col>
        {dye !== null && <Row w="fill" gap={8}>{INKS.map(c => <Col key={c} grow h={32} radius={6} bg={c} border="line" onPress={() => { if (bases[dye]) all.put(bases[dye].id, { ink: c }); setDye(null) }} label={`Colour ${c}`} />)}</Row>}
        <Row w="fill"><Text grow>Dry batch, grams</Text><Stepper value={grams} min={100} max={5000} step={100} onChange={setGrams} /></Row>
        {best.length > 0 && <Col gap={6}><Text weight={600}>Worth keeping</Text>{best.map(b => <Row key={b.id} w="fill" gap={10} align="start" onPress={() => setOn(b.id)} label={`Tile ${b.id}`}><Col w={18} h={18} radius={4} bg={blend(inks, b.id.split('-').map(Number))} />
          <Text grow color="muted" leading={1.35}>{b.note || b.face || 'No note'}</Text></Row>)}</Col>}
        <Text size="sm" color="muted" leading={1.5}>The colours here are a guess; the kiln has the last word.</Text>
      </Col>
    </Row>
  )
}
