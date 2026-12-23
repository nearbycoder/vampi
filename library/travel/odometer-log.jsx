export const page = { title: 'Odometer log', icon: 'car', about: 'Fill-ups, thirst and what a road trip costs', style: {
  dark: false, colors: { bg: '#b9d3c5', surface: '#e6efe6', raised: '#a5c3b3', line: '#7fa391', text: '#152821', muted: '#3e5b4e', accent: '#c93a23', onAccent: '#fff4ec', good: '#145c40', warn: '#7c4a00', bad: '#a92614' },
  fonts: { body: 'condensed', title: 'condensed' }, sizes: { sm: 15, md: 17, lg: 20 }, radius: { control: 8, card: 24 } } }
export const samples = { './fills': [{ km: 84210, l: 41.2, paid: 74.1, where: 'Avel ring road', day: today(-19) }, { km: 84795, l: 38.6, paid: 71.8, where: 'Rosenau', day: today(-15) }, { km: 85322, l: 36.9, paid: 64.2, where: 'Border station', day: today(-12) }, { km: 85948, l: 39.8, paid: 66.9, where: 'Marienfels', day: today(-8) }, { km: 86401, l: 34.4, paid: 63.3, where: 'Pass village', day: today(-5) }, { km: 87066, l: 40.3, paid: 70.1, where: 'Kestrel Bay', day: today(-1) }] }

// One drum of the odometer: three figures of a strip, the last one turning.
function Drum({ n, w, h, red }) {
  return <Draw w={w} h={h} label={String(Math.floor(n))}><Rect x={0} y={0} w={w} h={h} r={6} fill={red ? '#e9e3d2' : '#17181a'} />
    {[-1, 0, 1].map(k => <Label key={k} x={w / 2} y={h / 2 + (k - n % 1) * h * .92} anchor="center" base="middle" font="mono" size={h * .7} weight={600} color={red ? '#c93a23' : '#f7f3e6'}>{(Math.floor(n) + k + 10) % 10}</Label>)}
    <Rect x={0} y={0} w={w} h={h * .3} r={6} fill={{ from: '#000000b0', to: '#00000000' }} />
      <Rect x={0} y={h * .7} w={w} h={h * .3} r={6} fill={{ from: '#00000000', to: '#000000b0' }} /></Draw>
}

export default function Odometer() {
  const fills = useRecords('./fills', { sort: 'km' }), small = screen.narrow
  const [km, setKm] = useState('')
  const [l, setL] = useState('')
  const [paid, setPaid] = useState('')
  const [where, setWhere] = useState('')
  const [on, setOn] = useState(null)
  const [roll, setRoll] = useState(1)
  useInterval(() => setRoll(r => Math.min(1, r + .04)), roll < 1 ? 40 : null)
  const legs = fills.slice(1).map((f, i) => ({ ...f, dist: f.km - fills[i].km, use: f.l / Math.max(1, f.km - fills[i].km) * 100 })),
    dist = legs.reduce((a, f) => a + f.dist, 0), used = legs.reduce((a, f) => a + f.l, 0), cost = legs.reduce((a, f) => a + f.paid, 0), avg = dist ? used / dist * 100 : 0
  const last = fills.at(-1), was = fills.at(-2)?.km ?? 0, show = last ? was + (last.km - was) * (1 - (1 - roll) ** 3) : 0, pick = legs.find(f => f.id === on), now = pick ?? legs.at(-1), top = Math.max(10, ...legs.map(f => f.use)) * 1.1
  const add = () => { const k = Number(km), v = Number(l); if (!(k > 0) || !(v > 0) || (last && k <= last.km)) { app.notify(last && k <= last.km ? `The counter already stood at ${last.km}` : 'The counter and the litres are needed'); return } fills.add({ km: k, l: v, paid: Number(paid) || 0, where: where.trim() || 'On the road', day: today() }); setKm(''); setL(''); setPaid(''); setWhere(''); setRoll(0) }
  const D = small ? screen.width - 40 : 420, C = D / 2, R = C - 22, turn = v => 160 + Math.max(0, Math.min(1, (v - 3) / 11)) * 220,
    pt = (r, a) => [C + Math.cos(a * Math.PI / 180) * r, C + Math.sin(a * Math.PI / 180) * r], hand = turn(now?.use ?? 3), w = small ? (screen.width - 76) / 6 : 62
  return (
    <Col w="fill" minH={screen.height} align="center" gap={small ? 24 : 30} pad={small ? [16, 22] : [40, 34]}>
      <Row w="hug" gap={4} bg="#2c3a33" pad={small ? 10 : 14} radius={14}>{[5, 4, 3, 2, 1, 0].map(p => { const v = show / 10 ** p; return <Drum key={p} n={p ? Math.floor(v) % 10 + Math.max(0, (show % 10 ** p) / 10 ** p * 10 ** p - 10 ** p + 1) : v % 10} w={w} h={w * 1.35} red={p === 0} /> })}</Row>
      <Grid cols={small ? 1 : [420, 'fill']} maxW={1080} gap={small ? 20 : 60} align="center">
        <Stack w={D} h={D * .74} align="center">
          <Draw x={0} y={0} w={D} h={D * .74} label={`${now?.use.toFixed(1) ?? 0} litres for 100 kilometres`}>
            <Circle cx={C} cy={C} r={R + 14} fill="surface" stroke="text" strokeW={3} />
              <Arc cx={C} cy={C} r={R - 8} from={turn(3)} to={turn(6)} stroke="good" strokeW={9} cap="butt" />
              <Arc cx={C} cy={C} r={R - 8} from={turn(9)} to={turn(14)} stroke="accent" strokeW={9} cap="butt" />
            {Array.from({ length: 45 }, (_, i) => { const v = 3 + i / 4, big = i % 4 === 0, [a, b] = pt(R - 16, turn(v)), [c, d] = pt(R - (big ? 34 : 25), turn(v)), [e, f] = pt(R - 54, turn(v)); return <Fragment key={i}><Line x1={a} y1={b} x2={c} y2={d} stroke="text" strokeW={big ? 3 : 1.2} />
              {big && <Label x={e} y={f} anchor="center" base="middle" size={small ? 18 : 22} weight={600}>{v}</Label>}</Fragment> })}
            {avg > 0 && <Circle cx={pt(R + 2, turn(avg))[0]} cy={pt(R + 2, turn(avg))[1]} r={5} fill="text" />}
            <Line x1={C} y1={C} x2={pt(R - 40, hand)[0]} y2={pt(R - 40, hand)[1]} stroke="accent" strokeW={5} motion="spring" />
              <Circle cx={C} cy={C} r={15} fill="text" />
          </Draw>
          <Col y={D * .53} x={C - 90} w={180} align="center" gap={0}><Text size={small ? 38 : 46} weight={600} leading={1}>{now ? now.use.toFixed(1) : '–'}</Text>
            <Text color="muted">litres for 100 km</Text></Col>
        </Stack>
        <Col gap={18}>
          <Text size={small ? 26 : 34} leading={1.2} weight={500}>{legs.length ? `${dist.toLocaleString('en-US')} km on ${Math.round(used)} litres. ${Math.round(cost)} paid, ${(cost / dist * 100).toFixed(1)} for every 100 km.` : 'Two fill-ups make the first reading.'}</Text>
          <Row w="fill" h={150} gap={small ? 5 : 8} align="end">{legs.slice(-14).map(f => <Col key={f.id} grow maxW={90} h={150} justify="end" align="center" gap={4} onPress={() => setOn(on === f.id ? null : f.id)} label={`${f.where}, ${f.use.toFixed(1)}`}><Text size="sm" weight={600}>{f.use.toFixed(1)}</Text>
            <Col w="fill" h={Math.max(4, f.use / top * 118)} radius={[6, 6, 0, 0]} bg={f === now ? 'accent' : 'text'} motion="smooth" /></Col>)}</Row>
          {now && <Row w="fill" gap={12}><Text grow lines={1}>{now.where}, {now.day}: {now.dist} km since the last stop, {now.l} l for {now.paid.toFixed(2)}</Text>
            <Button kind="quiet" size="sm" icon="trash" label={`Remove ${now.where}`} onPress={() => { fills.remove(now.id); setOn(null) }} /></Row>}
        </Col>
      </Grid>
      <Grid maxW={1080} cols={small ? 2 : [150, 130, 130, 'fill', 130]} gap={10}><Input type="number" placeholder={last ? `Counter, ${last.km}+` : 'Counter'} value={km} onChange={setKm} />
        <Input type="number" placeholder="Litres" value={l} onChange={setL} />
        <Input type="number" placeholder="Paid" value={paid} onChange={setPaid} />
          <Input placeholder="Where" value={where} onChange={setWhere} onEnter={add} />
          <Button kind="primary" h={small ? 44 : 38} icon="plus" onPress={add}>Filled up</Button></Grid>
    </Col>
  )
}
