export const page = { title: 'Belts', icon: 'medal', about: 'What is left before the next grading', style: {
  dark: false, colors: { bg: '#efebe4', surface: '#ffffff', raised: '#e2dcd1', line: '#cfc7b9', text: '#1c1a18', muted: '#6e675d', accent: '#b01e23', onAccent: '#ffffff' },
  fonts: { body: 'sans', title: 'display' }, sizes: { md: 15 }, radius: { control: 2, card: 2 } } }
const BELTS = [
  ['White', '#fdfdfb', ['Backward breakfall', 'Side breakfall', 'O soto otoshi', 'De ashi barai', 'Kesa gatame', 'Mune gatame']],
  ['Yellow', '#f5c518', ['Forward rolling fall', 'O soto gari', 'Ippon seoi nage', 'O uchi gari', 'Kuzure kesa gatame', 'Escape from kesa gatame']],
  ['Orange', '#f08019', ['Ko uchi gari', 'Tai otoshi', 'Tsuri komi goshi', 'Harai goshi', 'Kami shiho gatame', 'Turn over from all fours', 'Two throws joined']],
  ['Green', '#2a8c4a', ['Uchi mata', 'Ko soto gake', 'Tomoe nage', 'Yoko shiho gatame', 'Juji gatame', 'Hadaka jime', 'Counter to o soto gari']],
  ['Blue', '#1f56b3', ['Sasae tsuri komi ashi', 'Ura nage', 'Tani otoshi', 'Ude garami', 'Okuri eri jime', 'Throw into a hold', 'Five minutes of randori']],
  ['Brown', '#6b3f1f', ['Nage no kata, first set', 'Kata guruma', 'Sankaku jime', 'Sankaku gatame', 'Teach one throw', 'Referee two bouts']],
  ['Black', '#161412', []],
]
const LEVELS = ['Not yet', 'Slowly', 'In practice', 'Against anyone']

function Belt({ color, w, h, stripe, tips }) {
  const y = h * 0.42, t = h * 0.21, c = w / 2, dark = '#00000030'
  return (
    <Draw w={w} h={h}>
      <Path d={`M0 ${y - t / 2}h${w}v${t}h${-w}Z`} fill={color} stroke="#00000022" strokeW={1} />
      {[0.25, 0.5, 0.75].map(k => <Line key={k} x1={0} x2={w} y1={y - t / 2 + t * k} y2={y - t / 2 + t * k} stroke={dark} strokeW={1} />)}
      {[-1, 1].map(s => <Fragment key={s}>
        <Path d={`M${c + s * t * 0.2} ${y}L${c + s * t * 2.3} ${h - 6}l${s * t * 0.95} ${-t * 0.42}L${c + s * t * 0.95} ${y - t * 0.2}Z`} fill={color} stroke="#00000033" strokeW={1} />
        {s === 1 && Array.from({ length: tips }, (_, i) => { const k = 0.68 + i * 0.08, a = [c + t * (0.2 + 2.1 * k), y + (h - 6 - y) * k], b = [c + t * (0.95 + 2.3 * k), y - t * 0.2 + (h - 6 - t * 0.42 - y + t * 0.2) * k]; return <Line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={stripe} strokeW={t * 0.12} cap="butt" /> })}
      </Fragment>)}
      <Path d={`M${c - t * 0.85} ${y - t * 0.62}L${c + t * 0.7} ${y - t * 0.72}L${c + t * 0.95} ${y + t * 0.55}L${c - t * 0.65} ${y + t * 0.75}Z`} fill={color} stroke="#00000044" strokeW={1.5} />
      <Line x1={c - t * 0.6} y1={y + t * 0.3} x2={c + t * 0.75} y2={y - t * 0.3} stroke={dark} strokeW={2} />
    </Draw>
  )
}

export default function Belts() {
  const [has, setHas] = useSaved('has', 2)
  const [marks, setMarks] = useSaved('marks', { 'Ko uchi gari': 3, 'Tai otoshi': 2, 'Tsuri komi goshi': 1, 'Harai goshi': 2, 'Kami shiho gatame': 3, 'Turn over from all fours': 3, 'Forward rolling fall': 3 })
  const [look, setLook] = useState(null)
  const small = screen.narrow, i = look ?? has, [name, color, list] = BELTS[i], next = BELTS[i + 1], ready = list.filter(m => (marks[m] ?? 0) >= 2).length, part = list.length ? ready / list.length : 1
  const w = small ? screen.width : screen.width
  return (
    <Col w="fill" minH={screen.height} gap={0} justify="between">
      <Row w="fill" pad={small ? [18, 18, 0, 18] : [44, 56, 0, 56]} align="start" gap={20}>
        <Col grow gap={6}><Text font="title" upper size={small ? 62 : 118} leading={1}>{name}</Text>
          <Text color="muted" size="lg">{!next ? 'There is always more to learn.' : i < has ? 'You wear this one already, and more.' : i > has ? `Still ${i - has} away.` : ready === list.length ? `Ready to grade for ${next[0].toLowerCase()}.` : `${list.length - ready} left before you can grade for ${next[0].toLowerCase()}.`}</Text></Col>
        {i === has && next && <Button kind="primary" size="lg" off={ready < list.length} onPress={() => { setHas(has + 1); setLook(null) }}>Graded</Button>}
        {i !== has && !small && <Button size="lg" onPress={() => { setHas(i); setLook(null) }}>I wear this</Button>}
      </Row>
      <Belt color={color} w={w} h={small ? 200 : 300} stripe={next?.[1] ?? '#b01e23'} tips={Math.round(part * 3)} />
      <Grid cols={small ? 1 : 2} gap={small ? 0 : [48, 0]} pad={[small ? 18 : 56, 0]}>
        {list.map(m => { const v = marks[m] ?? 0; return (
          <Row key={m} w="fill" h={small ? 54 : 50} gap={14} border="line" borders="t" onPress={() => setMarks({ ...marks, [m]: (v + 1) % 4 })} label={`${m}, ${LEVELS[v]}`}>
            <Text grow weight={v >= 2 ? 600 : 400} lines={1}>{m}</Text><Text size="sm" color="muted">{LEVELS[v]}</Text>
            <Row gap={3}>{[1, 2, 3].map(k => <Col key={k} w={16} h={16} bg={v >= k ? 'accent' : 'raised'} motion="smooth" />)}</Row>
          </Row>) })}
        {!list.length && <Text color="muted">No list for this one. Teach the others.</Text>}
      </Grid>
      <Row w="fill" gap={0} pad={[small ? 22 : 24, 0, 0, 0]}>{BELTS.map(([n, c], k) => <Col key={n} grow h={small ? 58 : 66} bg={c} justify="end" align="center" pad={6} onPress={() => setLook(k)} label={`${n} belt`} motion="spring"><Text size={small ? 11 : 13} weight={k === i ? 700 : 500} underline={k === i} color={k < 3 ? '#1c1a18' : '#ffffff'}>{k === has ? 'Yours' : n}</Text></Col>)}</Row>
    </Col>
  )
}
