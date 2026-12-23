export const page = { title: 'Site diary', icon: 'clipboard', about: 'One carbon sheet a day: weather, hands, work, delays', style: {
  dark: false, colors: { bg: '#8d9a8f', surface: '#fbfaf2', raised: '#ecebdc', line: '#a9b7c9', text: '#1f2b52', muted: '#5d6788', accent: '#b8232f', onAccent: '#fff8f0' },
  fonts: { body: 'type', title: 'type' }, radius: { control: 0, card: 0 }, sizes: { sm: 13, md: 15, lg: 17 } } }
const D = (back, sky, deg, hands, work, came, late, why) => ({ id: today(-back), sky, deg, hands, work, came, late, why })
export const samples = { './days': [
  D(0, 'Rain', 6, { Bricklayers: 3, Labourers: 2 }, 'Gable up to plate level on the north side. Covered at 14:00.', '1 pallet facings, 12 bags NHL 3.5', 2.5, 'Rain from 14:00, mortar washing out'),
  D(1, 'Cloud', 8, { Bricklayers: 3, Labourers: 2, Carpenters: 2 }, 'North gable 9 courses. Joists level 2 set out and fixed, bays 1 to 4.', 'Joists 47 × 220, 38 pieces', 0, ''),
  D(2, 'Clear', 5, { Labourers: 2, Carpenters: 2 }, 'Scaffold lift 3 handed over, tag dated. Wall plate bedded, south.', '', 1, 'Scaffold tag not signed until 09:00'),
  D(5, 'Cloud', 9, { Bricklayers: 3, Labourers: 1 }, 'South wall to plate. Lintels W4 and W5 in.', 'Lintels, 6 off', 0, ''),
  D(6, 'Wind', 7, { Bricklayers: 2, Labourers: 1 }, 'Blockwork stair core. Stopped lifting at midday, gusts 45 km/h.', '', 4, 'Crane stood down for wind')] }
const SKY = { Clear: 'sun', Cloud: 'cloud', Rain: 'rain', Wind: 'wind', Frost: 'snow' },
  TRADES = ['Bricklayers', 'Labourers', 'Carpenters', 'Electricians', 'Plumbers', 'Roofers']
const sum = d => Object.values(d?.hands ?? {}).reduce((a, b) => a + b, 0)
const Rule = ({ label, children }) => <Row w="fill" minH={34} gap={10} border="line" borders="b"><Text size="xs" upper track={1} color="muted" w={74}>{label}</Text>{children}</Row>

export default function SiteDiary() {
  const days = useRecords('./days'), n = screen.narrow, [back, setBack] = useState(0)
  const id = today(-back),
    blank = { sky: 'Cloud', deg: 10, hands: {}, work: '', came: '', late: 0, why: '' },
    d = days.get(id) ?? blank,
    put = x => days.put(id, days.get(id) ? x : { ...blank, ...x }), at = new Date(id + 'T12:00:00')
  const month = Array.from({ length: 28 }, (_, i) => today(i - 27)),
    four = month.map(x => days.get(x)),
    lost = four.reduce((s, x) => s + (x?.late ?? 0), 0), shifts = four.reduce((s, x) => s + sum(x), 0), no = String(214 - back).padStart(4, '0')
  const W = n ? screen.width - 24 : 600
  return (
    <Row w="fill" minH={screen.height} wrap={n} align="start" justify="center" gap={n ? 26 : 64} pad={n ? [12, 18] : [40, 40]}>
      <Stack w={W}>
        <Col x={8} y={10} w={W} h={n ? 560 : 640} bg="#f3c6c4" shadow={{ y: 3, blur: 10, color: '#00000033' }} /><Col x={4} y={5} w={W} h={n ? 560 : 640} bg="#f6e79c" />
        <Col w={W} minH={n ? 600 : 680} bg="surface" pad={n ? [18, 18] : [34, 28]} gap={n ? 12 : 16}>
          <Row w="fill" align="start"><Col grow gap={2}><Text size={n ? 21 : 27} weight={700} leading={1.1}>DAILY SITE RECORD</Text><Text color="muted" size="sm">Orchard Lane 12, plot 3</Text></Col>
            <Text size={n ? 21 : 27} color="accent" weight={700}>{no}</Text></Row>
          <Row w="fill" gap={8}><Button size="sm" icon="chevron-left" label="The day before" onPress={() => setBack(back + 1)} />
            <Text grow align="center" weight={700} size={n ? 15 : 17}>{at.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</Text>
            <Button size="sm" icon="chevron-right" label="The day after" off={!back} onPress={() => setBack(Math.max(0, back - 1))} /></Row>
          <Row w="fill" wrap gap={6}>{Object.entries(SKY).map(([s, icon]) => <Row key={s} h={38} pad={[9, 0]} gap={6} border={d.sky === s ? 'text' : 'line'} borderW={d.sky === s ? 2 : 1} onPress={() => put({ sky: s })} label={s}><Icon name={icon} size={17} />{!n && <Text>{s}</Text>}</Row>)}<Space />
            <Stepper value={d.deg} min={-20} max={42} onChange={deg => put({ deg })} /><Text>°C</Text></Row>
          <Col gap={0} border="text" borders="t" borderW={2}>
            <Grid cols={n ? 1 : 2} gap={[24, 0]}>{TRADES.map(t => { const v = d.hands?.[t] ?? 0; return <Row key={t} w="fill" h={n ? 44 : 38} gap={8} border="line" borders="b"><Text grow color={v ? 'text' : 'muted'}>{t}</Text>
              <Stepper value={v} max={40} onChange={x => put({ hands: { ...d.hands, [t]: x } })} /></Row> })}</Grid>
            <Rule label="Work"><Entry grow lines={n ? 4 : 3} label="Work done" placeholder="What got done, and where" value={d.work} onChange={work => put({ work })} size={16} /></Rule>
            <Rule label="Came"><Entry grow label="Deliveries" placeholder="Deliveries" value={d.came} onChange={came => put({ came })} /></Rule>
            <Rule label="Lost"><Stepper value={d.late} max={12} step={.5} onChange={late => put({ late })} /><Text>h</Text>
              <Entry grow label="Reason for delay" placeholder="Why" value={d.why} onChange={why => put({ why })} color={d.late ? 'accent' : 'text'} /></Rule>
          </Col>
        </Col>
      </Stack>
      <Col w={n ? 'fill' : 380} minW={300} gap={22} color="#f4f5ea" pad={n ? [6, 0] : [0, 6]}>
        <Row w="fill" gap={26}>{[[shifts, 'shifts worked'], [lost, 'hours lost']].map(([a, b]) => <Col key={b} gap={0} w="hug"><Text size={n ? 46 : 62} weight={700} leading={1}>{a}</Text>
          <Text>{b}, 4 weeks</Text></Col>)}</Row>
        <Draw w="fill" h={170} label="Hands on site for four weeks. Tap a day" cursor="pointer" onPress={e => setBack(27 - Math.max(0, Math.min(27, Math.floor(e.x / e.w * 28))))}>
          {({ w }) => { const s = w / 28; return <><Line x1={0} y1={118} x2={w} y2={118} stroke="#f4f5ea" strokeW={1} />{four.map((x, i) => <Fragment key={i}>{Array.from({ length: Math.min(9, sum(x)) }, (_, k) => <Rect key={k} x={i * s + 1.5} y={107 - k * 12} w={s - 3} h={9} fill={month[i] === id ? '#fbfaf2' : '#c9d2c2'} />)}{x?.late > 0 && <Rect x={i * s + 1.5} y={121} w={s - 3} h={x.late * 9} fill="#7c1620" />}{month[i] === id && !x && <Rect x={i * s + 1.5} y={107} w={s - 3} h={9} stroke="#fbfaf2" strokeW={1.5} />}</Fragment>)}</> }}
        </Draw>
        <Text color="#e6eadb" size="sm">Above the line, hands on site. Below it, hours lost.</Text>
        <Col gap={0}>{days.filter(x => x.late > 0).sort((a, b) => (a.id < b.id ? 1 : -1)).slice(0, 5).map(x => <Row key={x.id} w="fill" gap={12} pad={[0, 9]} border="#f4f5ea/50" borders="t" align="start" onPress={() => setBack(Math.max(0, Math.round((Date.parse(today()) - Date.parse(x.id)) / 864e5)))} label={`Open ${x.id}`}><Text w={48} weight={700}>{x.late} h</Text>
          <Text grow leading={1.35}>{x.why || 'No reason given'}</Text></Row>)}</Col>
        <Button icon="copy" onPress={() => app.copy(`${id}\n${d.sky}, ${d.deg} °C, ${sum(d)} on site\n${d.work}\nDeliveries: ${d.came || 'none'}\nLost: ${d.late} h ${d.why}`)}>Copy this sheet</Button>
      </Col>
    </Row>
  )
}
