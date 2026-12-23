export const page = { title: 'Homebrew', icon: 'flask', about: 'Float the hydrometer, read the strength', style: {
  dark: true, colors: { bg: '#1d1206', surface: '#2b1c0c', raised: '#3b2813', line: '#5a4122', text: '#fff1d6', muted: '#c5a878', accent: '#ffb52e', onAccent: '#1d1206' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 10, card: 16 } } }
export const samples = { './beers': [
  { id: 'b1', name: 'Harvest pale', ink: '#f0a21d', litres: 19, target: 1010, reads: [{ day: today(-9), sg: 1052 }, { day: today(-7), sg: 1034 }, { day: today(-4), sg: 1018 }, { day: today(-1), sg: 1013 }] },
  { id: 'b2', name: 'Oat stout', ink: '#3a1a0c', litres: 12, target: 1018, reads: [{ day: today(-3), sg: 1068 }, { day: today(-1), sg: 1041 }] }, { id: 'b3', name: 'Dry cider', ink: '#efd36a', litres: 10, target: 1000, reads: [{ day: today(-30), sg: 1048 }, { day: today(-20), sg: 1012 }, { day: today(-8), sg: 1001 }, { day: today(-2), sg: 1001 }] }] }
const LO = 990, HI = 1090, abv = (a, b) => Math.max(0, (a - b) * 0.13125), show = s => (s / 1000).toFixed(3), days = (a, b) => Math.round((new Date(b) - new Date(a)) / 864e5)

// The glass tube: a denser beer lifts the float, so its scale rises out of the surface.
function Tube({ w, h, sg, ink, live, onSet }) {
  const c = w / 2, top = h * 0.24, foot = h - 26, r = w * 0.36, each = (h * 0.44) / (HI - LO), y = v => top + (v - sg) * each, start = useRef(sg)
  const pull = e => { if (e.phase === 'start') start.current = sg; onSet(Math.round(Math.max(LO, Math.min(HI, start.current - e.dy / each)))) }
  const stemT = y(LO) - 30, stemB = y(HI) + 14, bulb = Math.min(foot - 30, stemB + h * 0.13)
  return (
    <Draw w={w} h={h} label={`Gravity ${show(sg)}`} cursor="ns-resize" onDrag={pull}>
      <Path d={`M${c - r} 14V${foot - 14}Q${c - r} ${foot} ${c - r + 14} ${foot}H${c + r - 14}Q${c + r} ${foot} ${c + r} ${foot - 14}V14`} fill="surface" stroke="line" strokeW={2} />
      <Path d={`M${c - r + 4} ${top}V${foot - 16}Q${c - r + 4} ${foot - 4} ${c - r + 18} ${foot - 4}H${c + r - 18}Q${c + r - 4} ${foot - 4} ${c + r - 4} ${foot - 16}V${top}Z`} fill={{ from: ink, to: ink === '#3a1a0c' ? '#1f0d05' : '#b96a0d' }} />
      <Rect x={c - r + 4} y={top - 15} w={r * 2 - 8} h={17} r={7} fill="#fff4da" opacity={0.92} />
      <Path d={`M${c - 25} ${stemT + 12}Q${c - 25} ${stemT} ${c} ${stemT}Q${c + 25} ${stemT} ${c + 25} ${stemT + 12}V${stemB}Q${c + 39} ${stemB + 12} ${c + 39} ${(stemB + bulb) / 2}Q${c + 39} ${bulb} ${c} ${bulb + 8}Q${c - 39} ${bulb} ${c - 39} ${(stemB + bulb) / 2}Q${c - 39} ${stemB + 12} ${c - 25} ${stemB}Z`} fill="#fffaf0" opacity={0.94} />
      <Circle cx={c} cy={(stemB + bulb) / 2 + 6} r={17} fill="#8c3b22" />
      {Array.from({ length: (HI - LO) / 2 + 1 }, (_, i) => LO + i * 2).map(v => <Fragment key={v}><Line x1={c - 25} x2={c - 25 + (v % 10 ? 9 : 17)} y1={y(v)} y2={y(v)} stroke="#40230a" strokeW={v % 10 ? 0.9 : 1.6} />{v % 10 === 0 && <Label x={c - 4} y={y(v)} base="middle" size={12} weight={600} color="#40230a">{String(v)}</Label>}</Fragment>)}
      <Line x1={c - r - 14} x2={c + r + 14} y1={top} y2={top} stroke="accent" strokeW={2} />
      {live && <Circle cx={c + r + 14} cy={top} r={6} fill="accent" />}
    </Draw>
  )
}
export default function Brew() {
  const beers = useRecords('./beers'), small = screen.narrow
  const [at, setAt] = useSaved('at', 'b1')
  const [sg, setSg] = useState(null)
  const b = beers.get(at) ?? beers[0], fresh = () => { setAt(beers.add({ name: 'New batch', ink: '#f0a21d', litres: 19, target: 1010, reads: [] })); setSg(1050) }
  if (!b) return <Col w="fill" minH={screen.height} align="center" justify="center" gap={16}><Text size={26} weight={600}>Nothing fermenting</Text><Button kind="primary" size="lg" onPress={fresh}>Start a batch</Button></Col>
  const r = b.reads, first = r[0]?.sg, last = r.at(-1), v = sg ?? last?.sg ?? 1050, og = first ?? v, strong = abv(og, v), eaten = og > 1000 ? Math.round((og - v) / (og - 1000) * 100) : 0
  const near = r.at(-2), still = near && last && Math.abs(near.sg - last.sg) <= 1 && days(near.day, last.day) >= 2, put = f => beers.put(b.id, f), Flow = small ? Col : Row
  const word = !r.length ? 'Read it before the yeast goes in' : still ? 'Steady for days. Bottle it' : last.sg <= b.target ? 'At its target. Check again in two days' : `${last.sg - b.target} ${last.sg - b.target === 1 ? 'point' : 'points'} to go`
  const keep = () => { put({ reads: [...r.filter(x => x.day !== today()), { day: today(), sg: v }] }); setSg(null) }
  return (
    <Flow w="fill" minH={screen.height} align={small ? 'stretch' : 'center'} justify="center" gap={small ? 14 : 70} pad={small ? [16, 16] : [56, 32]}>
      {small && <Scroll dir="x" w="fill" gap={18}>{beers.map(x => <Row key={x.id} h={36} onPress={() => { setAt(x.id); setSg(null) }}><Text weight={600} color={x.id === b.id ? 'accent' : 'muted'}>{x.name}</Text></Row>)}{beers.length < 8 && <Button size="sm" kind="quiet" icon="plus" label="Start a batch" onPress={fresh} />}</Scroll>}
      <Row justify="center" w={small ? 'fill' : 'hug'}><Tube w={small ? 200 : 270} h={small ? 420 : Math.min(720, screen.height - 64)} sg={v} ink={b.ink} live={sg !== null} onSet={setSg} /></Row>
      <Col w={small ? 'fill' : 620} gap={small ? 18 : 26}>
        {!small && <Row w="fill" gap={24}>{beers.map(x => <Row key={x.id} h={34} onPress={() => { setAt(x.id); setSg(null) }}><Text size={17} weight={600} color={x.id === b.id ? 'accent' : 'muted'}>{x.name}</Text></Row>)}{beers.length < 8 && <Button size="sm" kind="quiet" icon="plus" label="Start a batch" onPress={fresh} />}</Row>}
        <Row w="fill" align="end" gap={18}><Text size={small ? 78 : 132} weight={600} leading={0.86} track={-5}>{strong.toFixed(1)}%</Text><Col gap={0}><Text size={small ? 16 : 20} weight={600}>{sg !== null ? `if it reads ${show(v)}` : `at ${show(v)}`}</Text><Text color="muted">{eaten}% of the sugar gone</Text></Col></Row>
        <Text size={small ? 19 : 24} color="accent" weight={500}>{word}</Text>
        <Row gap={8} wrap><Button kind="primary" size="lg" onPress={keep}>{`Log ${show(v)} today`}</Button><Button size="lg" icon="minus" label="One point down" onPress={() => setSg(Math.max(LO, v - 1))} /><Button size="lg" icon="plus" label="One point up" onPress={() => setSg(Math.min(HI, v + 1))} />{sg !== null && <Button size="lg" kind="quiet" onPress={() => setSg(null)}>Undo</Button>}</Row>
        {r.length > 1 && <Chart kind="line" h={150} values={r.map(x => x.sg - LO)} labels={r.map(x => String(days(r[0].day, x.day)))} format={v => (1 + (v + LO - 1000) / 1000).toFixed(3)} />}
        <Flow w="fill" gap={small ? 10 : 20}>
          <Input w={small ? 'fill' : 220} label="Name" value={b.name} onChange={name => put({ name })} />
          <Row gap={10}><Text color="muted">Aim</Text><Stepper value={b.target} min={990} max={1040} onChange={target => put({ target })} /></Row>
          <Row gap={7}>{['#efd36a', '#f0a21d', '#b4501a', '#3a1a0c'].map(c => <Col key={c} w={26} h={26} radius={13} bg={c} border={c === b.ink ? 'text' : 'line'} borderW={2} label="Colour" onPress={() => put({ ink: c })}><Text> </Text></Col>)}<Button kind="quiet" icon="trash" label="Delete this batch" onPress={() => beers.remove(b.id)} /></Row>
        </Flow>
      </Col>
    </Flow>
  )
}
