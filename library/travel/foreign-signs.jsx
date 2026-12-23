export const page = { title: 'Foreign signs', icon: 'car', about: 'What the sign says, in the units you feel', style: {
  dark: true, colors: { bg: '#0a5a3c', surface: '#0d6b48', raised: '#127a54', line: '#ffffff', text: '#ffffff', muted: '#c5e3d5', accent: '#ffffff', onAccent: '#0a5a3c', bad: '#ffd0c4' },
  fonts: { body: 'condensed', title: 'condensed' }, sizes: { sm: 16, md: 18, lg: 21 }, radius: { control: 10, card: 24 }, line: 2 } }
// Each sign: units there and at home, how to turn one into the other, where it starts and how far it goes.
const SIGN = {
  Speed: { a: 'mph', b: 'km/h', to: v => v * 1.609344, min: 5, max: 85, step: 5, back: v => v / 1.609344, say: v => v < 40 ? 'Walls close, people crossing' : v < 80 ? 'Town road or a bend' : v < 105 ? 'Open road' : 'Motorway' },
  Height: { a: 'ft', b: 'm', to: v => v * .3048, min: 6, max: 18, step: .25, back: v => v / .3048, say: v => v < 2.2 ? 'A car, and nothing on the roof' : v < 2.8 ? 'No van with a high roof' : v < 3.4 ? 'Most campers pass' : 'Lorries pass' },
  Distance: { a: 'mi', b: 'km', to: v => v * 1.609344, min: 1, max: 300, step: 1, back: v => v / 1.609344, say: v => v < 5 ? `About ${Math.round(v * 2.4) * 5} minutes on foot` : `About ${v / 90 < 1 ? `${Math.round(v / 90 * 60)} minutes` : `${(v / 90).toFixed(1)} hours`} on an open road` },
  Weight: { a: 'lb', b: 'kg', to: v => v * .45359237, min: 1000, max: 16000, step: 250, back: v => v / .45359237, say: v => v < 2000 ? 'A small car' : v < 3500 ? 'A loaded van is at its limit' : 'Lorries only' },
  Warmth: { a: '°F', b: '°C', to: v => (v - 32) / 1.8, min: -10, max: 115, step: 1, back: v => v * 1.8 + 32, say: v => v <= 0 ? 'Ice on the bridge' : v < 12 ? 'Coat and gloves' : v < 20 ? 'A jumper will do' : v < 29 ? 'Shirt sleeves' : 'Shade and water' },
}
const inches = v => { const f = Math.floor(v + 1e-6), i = Math.round((v - f) * 12); return `${f}′ ${i}″` }, tidy = (v, k) => k === 'Height' ? v.toFixed(1) : String(Math.round(v))

export default function Signs() {
  const small = screen.narrow, kept = useRecords('./kept', { sort: '-at', limit: 12 })
  const [kind, setKind] = useSaved('kind', 'Speed')
  const [vals, setVals] = useSaved('vals', { Speed: 45, Height: 9.5, Distance: 28, Weight: 6000, Warmth: 68 })
  const [turned, setTurned] = useSaved('turned', false)
  const [grab, setGrab] = useState(0)
  const [where, setWhere] = useState('')
  const s = SIGN[kind], v = vals[kind], home = s.to(v), there = kind === 'Height' ? inches(v) : tidy(v, kind), big = turned ? tidy(home, kind) : there, other = turned ? there : tidy(home, kind), D = small ? 250 : Math.min(400, screen.height - 330), c = D / 2
  const put = x => setVals({ ...vals, [kind]: Math.max(s.min, Math.min(s.max, Math.round(x / s.step) * s.step)) }), drag = e => { if (e.phase === 'start') setGrab(v); else put(grab - e.dy / D * (s.max - s.min) * .6) }
  useKey('up', () => put(v + s.step)); useKey('down', () => put(v - s.step))
  const red = '#c8202c', ink = '#15171a', f = big.length > 4 ? .2 : big.length > 3 ? .25 : big.length > 2 ? .31 : .38
  return (
    <Col w="fill" minH={screen.height} pad={small ? 10 : 18}>
      <Col w="fill" grow border="line" borderW={small ? 4 : 6} radius={small ? 22 : 34} pad={small ? [16, 20] : [44, 32]} gap={small ? 18 : 24} justify="between">
        <Row w="fill" wrap gap={small ? 8 : 12}>{Object.keys(SIGN).map(k => <Row key={k} h={small ? 40 : 46} pad={[small ? 12 : 18, 0]} radius={10} bg={k === kind ? 'text' : undefined} onPress={() => setKind(k)} label={k} motion="smooth"><Text size={small ? 18 : 22} weight={600} color={k === kind ? 'bg' : 'text'}>{k}</Text></Row>)}</Row>
        <Row w="fill" wrap={small} justify="center" gap={small ? 14 : 70}>
          <Stack w={D} h={D}>
            <Draw x={0} y={0} w={D} h={D} onDrag={drag} label={`Sign: ${big}. Drag up or down`} cursor="ns-resize">
              {kind === 'Speed' && <><Circle cx={c} cy={c} r={c - 2} fill="#ffffff" /><Circle cx={c} cy={c} r={c * .86} fill="#ffffff" stroke={red} strokeW={c * .2} /></>}
              {kind === 'Height' && <><Circle cx={c} cy={c} r={c - 2} fill="#ffffff" /><Circle cx={c} cy={c} r={c * .86} stroke={red} strokeW={c * .2} />
                <Path d={`M${c - 18} ${D * .24}h36L${c} ${D * .33}ZM${c - 18} ${D * .76}h36L${c} ${D * .67}Z`} fill={ink} /></>}
              {kind === 'Distance' && <><Rect x={2} y={D * .16} w={D - 4} h={D * .68} r={16} fill="#ffffff" />
                <Rect x={12} y={D * .16 + 10} w={D - 24} h={D * .68 - 20} r={9} stroke={ink} strokeW={4} />
                <Path d={`M${D * .8} ${D * .3}h${D * .08}v${D * .08}M${D * .88} ${D * .3}L${D * .74} ${D * .44}`} stroke={ink} strokeW={6} /></>}
              {kind === 'Weight' && <><Circle cx={c} cy={c} r={c - 2} fill="#ffffff" /><Circle cx={c} cy={c} r={c * .86} stroke={red} strokeW={c * .2} />
                <Path d={`M${c - 26} ${D * .32}h52l8 ${D * .06}h-68ZM${c - 8} ${D * .32}a8 8 0 1 1 16 0`} fill={ink} /></>}
              {kind === 'Warmth' && <><Path d={`M${c} 6L${D - 4} ${D * .9}Q${D - 4} ${D * .95} ${D * .93} ${D * .95}H${D * .07}Q4 ${D * .95} 4 ${D * .9}Z`} fill="#ffffff" stroke={red} strokeW={c * .15} /></>}
              <Label x={c} y={c * (kind === 'Warmth' ? 1.32 : kind === 'Speed' ? .96 : 1.02)} anchor="center" base="middle" size={D * (kind === 'Warmth' ? .24 : f)} weight={700} color={ink} font="title">{big}</Label>
                <Label x={c} y={kind === 'Distance' ? D * .74 : kind === 'Warmth' ? D * .84 : D * .78} anchor="center" size={D * .075} weight={600} color={ink}>{kind === 'Height' || kind === 'Weight' ? '' : turned ? s.b : s.a}</Label>
            </Draw>
          </Stack>
          <Col w="hug" gap={0} minW={small ? 300 : 360} align={small ? 'center' : 'start'}><Text size={small ? 26 : 34} weight={500} color="muted">is</Text>
            <Row w="hug" align="end" gap={12}><Text font="title" size={small ? 120 : 210} weight={600} leading={0.86} track={-2}>{other}</Text>
            <Text size={small ? 32 : 50} weight={600} leading={1.2}>{turned ? s.a : s.b}</Text></Row>
              <Text size={small ? 21 : 27} weight={500} leading={1.5}>{s.say(home)}</Text></Col>
        </Row>
        <Col gap={14}>
          <Slider label={kind} value={v} min={s.min} max={s.max} step={s.step} onChange={put} />
          <Row w="fill" wrap gap={10}><Button size="lg" icon="repeat" kind="outline" onPress={() => setTurned(!turned)}>{turned ? `Signs in ${s.b}` : `Signs in ${s.a}`}</Button>
            <Input w={small ? screen.width - 60 : 270} h={44} placeholder="Keep it: where is this sign?" value={where} onChange={setWhere} onEnter={() => { if (where.trim()) kept.add({ kind, v, where: where.trim(), at: now() }); setWhere('') }} />
            {kept.map(k => <Row key={k.id} h={44} pad={[14, 0]} gap={10} radius={10} bg="raised" onPress={() => { setKind(k.kind); setVals({ ...vals, [k.kind]: k.v }) }} label={k.where}><Text weight={600}>{k.where}</Text>
              <Text color="muted">{tidy(SIGN[k.kind].to(k.v), k.kind)} {SIGN[k.kind].b}</Text>
                <Icon name="close" size={15} label={`Remove ${k.where}`} onPress={() => kept.remove(k.id)} /></Row>)}</Row>
        </Col>
      </Col>
    </Col>
  )
}
export const samples = { './kept': [{ kind: 'Height', v: 9.75, where: 'Bridge before the camp', at: 1 }, { kind: 'Speed', v: 30, where: 'Village by the bay', at: 2 }] }
