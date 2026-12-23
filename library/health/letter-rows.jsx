export const page = { title: 'Letter rows', icon: 'eye', about: 'The last row you can read, eye by eye', style: {
  dark: false, colors: { bg: '#ffffff', surface: '#ffffff', raised: '#f0f0f0', line: '#d4d4d4', text: '#000000', muted: '#666666', accent: '#000000', onAccent: '#ffffff' },
  fonts: { body: 'sans', title: 'slab' }, sizes: { sm: 13, md: 15, lg: 18 }, radius: { control: 0, card: 0 } } }

const LETTERS = 'CDEFHKLNOPRTVZ', COUNT = [1, 2, 3, 4, 5, 6, 7, 8, 8], EYES = ['Right', 'Left', 'Both']
export const samples = { './reads': [[62, 6, 5, 7], [41, 6, 5, 7], [20, 7, 5, 7], [6, 6, 4, 7]].flatMap(([ago, ...rows]) => rows.map((row, i) => ({ day: today(-ago), eye: EYES[i], row }))) }
const MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '), short = d => `${+d.slice(8)} ${MON[+d.slice(5, 7) - 1]}`
// The same number always gives the same letters, and no letter twice in a row.
const deal = seed => { let s = seed * 7919 + 13; return COUNT.map(n => { const pool = LETTERS.split(''); return Array.from({ length: n }, () => { s = (s * 1103515245 + 12345) % 2147483648; return pool.splice(Math.floor(s / 65536) % pool.length, 1)[0] }) }) }

export default function LetterRows() {
  const reads = useRecords('./reads')
  const [seed, setSeed] = useState(4)
  const [eye, setEye] = useState('Right')
  const [far, setFar] = useSaved('far', '2 metres, desk lamp on')
  const [gl, setGl] = useSaved('glasses', false)
  const narrow = screen.narrow, rows = useMemo(() => deal(seed), [seed]), today1 = reads.where({ day: today(), eye })[0], H = narrow ? 520 : screen.height
  const sizes = COUNT.map((_, i) => (narrow ? 118 : 172) * Math.pow(0.735, i)), high = i => Math.max(narrow ? 34 : 36, sizes[i] * 1.02 + (narrow ? 8 : 12)), W = narrow ? screen.width : screen.width - 380
  const pick = row => { if (today1) reads.put(today1.id, { row, gl }); else reads.add({ day: today(), eye, row, gl }); setSeed(seed + 1); if (eye !== 'Both' && !today1) setEye(EYES[EYES.indexOf(eye) + 1]) }
  const lines = EYES.map(e => ({ e, list: reads.where({ eye: e }).by('day').slice(-8) })), days = [...new Set(reads.by('day').map(r => r.day))].slice(-8)
  const chart = (
    <Col w={narrow ? 'fill' : 380} minH={narrow ? undefined : screen.height} pad={narrow ? [16, 22] : [36, 32]} gap={narrow ? 20 : 22} justify="between" border="text" borders={narrow ? 't' : 'l'} borderW={2}>
      <Col w="fill" gap={12}>
        <Text font="title" size={narrow ? 26 : 34} weight={600} leading={1.15}>{eye === 'Both' ? 'Both eyes open' : `Cover the ${eye === 'Right' ? 'left' : 'right'} eye`}</Text>
        <Text color="muted">Stand where you always stand and press the smallest row you can read.</Text>
        <Row w="fill" gap={0} border="text">{EYES.map(e => <Row key={e} grow h={44} justify="center" bg={e === eye ? 'text' : undefined} onPress={() => { setEye(e); setSeed(seed + 1) }} label={`${e}`}><Text weight={600} color={e === eye ? 'bg' : 'text'}>{e}</Text></Row>)}</Row>
      </Col>
      <Col w="fill" gap={18}>
        {lines.map(({ e, list }) => (
          <Col key={e} w="fill" gap={4}>
            <Row w="fill"><Text grow weight={600}>{e}</Text><Text>{list.length ? `Row ${list.at(-1).row + 1}` : 'not yet'}</Text></Row>
            <Draw w="fill" h={58} label={`${e} over time`}>{({ w }) => { const x = d => (days.length < 2 ? 8 : 8 + days.indexOf(d) * (w - 16) / (days.length - 1)), y = r => 6 + r / 8 * 46; return <>
              {[0, 4, 8].map(r => <Line key={r} x1={0} x2={w} y1={y(r)} y2={y(r)} stroke="line" strokeW={1} />)}
              {list.length > 1 && <Path d={list.map((r, i) => (i ? `H${x(r.day)}V${y(r.row)}` : `M${x(r.day)} ${y(r.row)}`)).join('')} stroke="text" strokeW={2.4} />}
              {list.map(r => <Circle key={r.id} cx={x(r.day)} cy={y(r.row)} r={4} fill="text" />)}</> }}</Draw>
          </Col>))}
        {days.length > 1 && <Row w="fill" justify="between"><Text size="sm" color="muted">{short(days[0])}</Text><Text size="sm" color="muted">{short(days.at(-1))}</Text></Row>}
      </Col>
      <Col w="fill" gap={10}>
        <Row w="fill" border="text" borders="b" minH={40}><Entry grow label="Where you stand" value={far} onChange={setFar} /></Row>
        <Switch checked={gl} onChange={setGl}>With glasses</Switch>
        <Row gap={8}><Button kind="outline" icon="shuffle" onPress={() => setSeed(seed + 1)}>Other letters</Button>{today1 && <Button kind="quiet" icon="undo" onPress={() => reads.remove(today1.id)}>Undo</Button>}</Row>
        <Text size="sm" color="muted">For comparing with your own earlier days.</Text>
      </Col>
    </Col>)
  const Flow = narrow ? Col : Row
  return (
    <Flow w="fill" minH={screen.height} align="stretch" gap={0}>
      <Col w={W} minH={H} justify="center" align="center" gap={0} pad={[0, narrow ? 14 : 10]}>
        {rows.map((r, i) => (
          <Stack key={i} w={W} h={high(i)} onPress={() => pick(i)} label={`Row ${i + 1}`} hover={{ bg: 'raised' }}>
            <Text x={narrow ? 12 : 40} y={high(i) / 2 - 9} size={12} w={24} color="muted">{i + 1}</Text>
            <Row x={0} y={0} w={W} h={high(i)} justify="center" gap={sizes[i] * (narrow ? 0.32 : 0.5)}>
              {r.map((l, k) => <Text key={k} font="title" weight={700} size={sizes[i]} leading={1}>{l}</Text>)}
            </Row>
            {today1?.row === i && <Icon name="check" size={18} x={W - (narrow ? 34 : 60)} y={high(i) / 2 - 9} />}
          </Stack>))}
      </Col>
      {chart}
    </Flow>
  )
}
