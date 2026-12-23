export const page = { title: 'Katakana', icon: 'brush', about: 'Forty-six signs, stroke by stroke', style: {
  dark: false, colors: { bg: '#f1f0ec', surface: '#ffffff', raised: '#e2e3e6', line: '#c9ccd4', text: '#16265a', muted: '#656f92', accent: '#e0482f', onAccent: '#ffffff' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 0, card: 0 } } }

// Each stroke is a path on a square of 100, in the order it is written.
const K = {
  a: 'M20 22L78 22Q74 40 56 50|M50 40Q50 70 28 86', i: 'M72 16Q54 42 18 56|M52 38L52 88', u: 'M50 12L50 28|M22 28L22 48|M22 28L80 28Q76 66 40 88', e: 'M24 26L76 26|M50 26L50 76|M14 76L86 76', o: 'M16 34L84 34|M60 14L60 84L50 78|M58 36Q44 60 18 74',
  ka: 'M18 34L76 34Q74 66 66 84L54 78|M46 14Q46 60 20 86', ki: 'M24 34L74 28|M18 58L82 50|M44 12L56 88', ku: 'M42 14Q36 34 18 48|M40 28L76 28Q70 66 30 88', ke: 'M36 14Q32 34 14 50|M34 34L86 34|M62 34Q62 70 36 88', ko: 'M22 26L76 26L76 76|M20 76L78 76',
  sa: 'M14 36L86 36|M34 16L34 60|M66 14L66 44Q66 72 42 88', shi: 'M24 20L40 30|M16 42L32 52|M20 82Q58 72 82 30', su: 'M22 24L74 24Q62 62 18 84|M54 56L82 84', se: 'M14 44L84 34Q78 48 66 58|M38 16L38 74Q38 82 48 82L80 82', so: 'M22 22L34 42|M76 20Q72 62 36 86',
  ta: 'M42 12Q36 34 18 48|M40 26L76 26Q68 66 28 88|M36 44L62 62', chi: 'M70 14Q50 24 24 26|M14 48L86 48|M52 22L52 50Q50 76 28 88', tsu: 'M20 28L30 48|M44 22L54 42|M80 24Q74 64 36 86', te: 'M26 22L74 22|M14 46L86 46|M52 46Q50 74 28 88', to: 'M40 12L40 88|M40 40L70 56',
  na: 'M14 38L86 38|M52 12L52 40Q50 72 26 88', ni: 'M26 32L74 32|M14 72L86 72', nu: 'M22 22L74 22Q62 64 18 86|M32 42L72 74', ne: 'M46 10L56 20|M20 32L74 32Q56 58 14 72|M50 52L50 90|M62 56L80 68', no: 'M72 14Q66 62 22 86',
  ha: 'M36 28Q32 58 12 78|M60 26Q76 48 88 76', hi: 'M24 46Q52 42 76 28|M24 16L24 70Q24 82 38 82L80 82', fu: 'M20 24L78 24Q72 66 28 88', he: 'M12 58L38 32L88 76', ho: 'M14 32L86 32|M50 12L50 86L40 80|M30 48Q26 62 14 72|M70 48L86 70',
  ma: 'M16 26L84 26Q72 48 52 64|M38 48L62 76', mi: 'M30 16L72 28|M28 42L68 54|M22 68L76 86', mu: 'M46 14Q36 52 22 78L80 72|M62 52L86 86', me: 'M70 14Q62 60 18 86|M30 36L74 70', mo: 'M24 24L76 24|M14 50L86 50|M46 24L46 74Q46 82 56 82L80 82',
  ya: 'M14 40L84 28Q78 44 64 54|M34 16L52 88', yu: 'M24 28L68 28L64 76|M14 76L86 76', yo: 'M24 22L74 22L74 82|M28 50L74 50|M22 80L74 80',
  ra: 'M26 18L74 18|M18 42L78 42Q72 74 34 90', ri: 'M30 18L30 56|M70 14L70 46Q68 76 42 90', ru: 'M34 20Q36 62 12 84|M58 16L58 82Q76 74 90 52', re: 'M28 16L28 82Q64 72 84 42', ro: 'M22 24L22 80|M22 24L78 24L78 80|M22 76L78 76',
  wa: 'M22 22L22 46|M22 22L80 22Q76 66 38 88', wo: 'M20 20L78 20|M24 44L74 44|M78 20Q74 66 32 90', n: 'M20 24L38 38|M20 82Q62 72 84 32',
}
const ROWS = ['a i u e o', 'ka ki ku ke ko', 'sa shi su se so', 'ta chi tsu te to', 'na ni nu ne no', 'ha hi fu he ho', 'ma mi mu me mo', 'ya . yu . yo', 'ra ri ru re ro', 'wa . . . wo', 'n . . . .'].map(r => r.split(' '))
const ends = d => { const n = d.match(/[\d.]+/g).map(Number); return [n[0], n[1], n.at(-2), n.at(-1)] }

function Sign({ of, size, color = 'text', thick = 7 }) {
  return <Draw w={size} h={size} view={[100, 100]} label={of}>{K[of].split('|').map((d, i) => <Path key={i} d={d} stroke={color} strokeW={thick} />)}</Draw>
}

export default function Katakana() {
  const [at, setAt] = useSaved('at', 'ki')
  const [known, setKnown] = useSaved('known', { a: 2, i: 3, u: 1, e: 3, o: 1, ka: 2, ko: 3 })
  const [mine, setMine] = useState([])
  const [line, setLine] = useState([])
  const [say, setSay] = useState('')
  const [step, setStep] = useState(9)
  const [hide, setHide] = useState(false)
  const strokes = K[at].split('|'), next = strokes[mine.length], big = screen.narrow ? screen.width - 32 : 440
  useInterval(() => setStep(s => s + 1), step < strokes.length ? 550 : null)
  const pick = k => { setAt(k); setMine([]); setLine([]); setSay(''); setStep(9) }
  const order = ROWS.flat().filter(k => k !== '.')
  const draw = e => {
    const k = 100 / e.w, q = [e.x * k, e.y * k]
    if (!next) return
    if (e.phase === 'start') { setLine([q]); return }
    const l = [...line, q]
    if (e.phase !== 'end') { setLine(l); return }
    setLine([])
    const [x1, y1, x2, y2] = ends(next), off = (a, x, y) => Math.hypot(a[0] - x, a[1] - y), a = l[0] ?? q
    if (off(a, x1, y1) < 20 && off(q, x2, y2) < 22) {
      setMine([...mine, l])
      if (mine.length + 1 === strokes.length) { setSay('Written in the right order'); setKnown({ ...known, [at]: Math.min(3, (known[at] ?? 0) + 1) }) } else setSay('')
    } else setSay(off(a, x2, y2) < 20 && off(q, x1, y1) < 22 ? 'Right line, other direction' : `Stroke ${mine.length + 1} starts at the red dot`)
  }
  const chart = <Col gap={screen.narrow ? 4 : 6} w="hug">
    {ROWS.map((r, i) => <Row key={i} gap={screen.narrow ? 4 : 6}>
      {r.map((k, j) => k === '.' ? <Space key={j} w={screen.narrow ? 66 : 54} h={48} /> : <Row key={k} w={screen.narrow ? 66 : 54} h={48} gap={4} justify="center" bg={k === at ? 'text' : known[k] === 3 ? 'raised' : 'surface'} onPress={() => pick(k)} label={k}>
        <Sign of={k} size={26} color={k === at ? 'surface' : 'text'} thick={8} />
        <Text size={11} color={k === at ? 'surface' : 'muted'}>{k}</Text>
      </Row>)}
    </Row>)}
  </Col>
  return (
    <Row w="fill" minH={screen.height} wrap={screen.narrow} justify="center" align="center" gap={screen.narrow ? 24 : 72} pad={screen.narrow ? 16 : [40, 32]}>
      <Col w={big} gap={14}>
        <Row w="fill" align="end" gap={12}>
          <Text size={screen.narrow ? 54 : 76} weight={700} leading={0.9} grow>{at}</Text>
          <Text size="sm" color="muted">{strokes.length} {strokes.length === 1 ? 'stroke' : 'strokes'}</Text>
        </Row>
        <Draw w={big} h={big} view={[100, 100]} bg="surface" cursor="crosshair" label={`Write ${at}`} onDrag={draw}>
          <Rect x={0.3} y={0.3} w={99.4} h={99.4} stroke="text" strokeW={0.6} />
          <Line x1={50} y1={0} x2={50} y2={100} stroke="line" strokeW={0.4} dash={[2, 2]} /><Line x1={0} y1={50} x2={100} y2={50} stroke="line" strokeW={0.4} dash={[2, 2]} />
          {!hide && strokes.map((d, i) => <Path key={'g' + i} d={d} stroke={i < step && step < 9 ? 'text' : 'raised'} strokeW={8} />)}
          {!hide && strokes.map((d, i) => { const [x, y] = ends(d); return <Fragment key={'n' + i}><Circle cx={x} cy={y} r={3.4} fill={i === mine.length ? 'accent' : 'muted'} /><Label x={x} y={y + 0.2} anchor="center" base="middle" size={4.6} weight={700} color="#ffffff">{i + 1}</Label></Fragment> })}
          {[...mine, line].map((l, i) => l.length > 1 && <Poly key={'m' + i} points={l} stroke="text" strokeW={6} />)}
        </Draw>
        <Row w="fill" gap={8} wrap>
          <Button icon="play" onPress={() => { setMine([]); setStep(0) }}>Show me</Button>
          <Button icon="undo" label="Start again" onPress={() => { setMine([]); setSay(''); setStep(9) }} />
          <Button icon={hide ? 'eye' : 'eye-off'} label={hide ? 'Show the model' : 'Hide the model'} onPress={() => setHide(!hide)} />
          <Space />
          <Button kind="primary" iconEnd="arrow-right" onPress={() => pick(order[(order.indexOf(at) + 1) % order.length])}>Next</Button>
        </Row>
        <Text size="sm" color={say.startsWith('Written') ? 'text' : say ? 'accent' : 'muted'}>{say || 'Draw each stroke with your finger or the mouse.'}</Text>
      </Col>
      <Col gap={14}>{chart}<Text size="sm" color="muted">{Object.values(known).filter(n => n === 3).length} of 46 written well three times</Text></Col>
    </Row>
  )
}
