export const page = { title: 'Morse key', icon: 'radio', about: 'Short and long presses become letters', style: {
  dark: true, colors: { bg: '#161310', surface: '#211c17', raised: '#2e2720', line: '#4a3f32', text: '#f3e7d3', muted: '#a8967c', accent: '#d8a348', onAccent: '#1d1404', bad: '#ef8468' },
  fonts: { body: 'type', title: 'type' }, radius: { control: 3, card: 3 }, sizes: { md: 15 } } }

const CODE = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..' }
const BACK = Object.fromEntries(Object.entries(CODE).map(([a, b]) => [b, a]))
const TASKS = ['SOS', 'TEA', 'MORSE', 'STATION', 'LONDON', 'ARRIVE FRIDAY', 'SEND HELP', 'QUICK FOX']

// Every letter sits where its code leads: left for short, right for long.
function Tree({ code, w, h }) {
  const spot = c => { let lo = 0, hi = 1; for (const s of c) { const m = (lo + hi) / 2; if (s === '.') hi = m; else lo = m } return [(lo + hi) / 2 * w, 22 + c.length * (h - 44) / 4] }
  const all = Object.values(CODE), small = w < 500
  return (
    <Draw w={w} h={h} label="Tree of the code">
      {all.map(c => { const [x, y] = spot(c), [a, b] = spot(c.slice(0, -1)), on = code.startsWith(c); return <Path key={c} d={`M${a} ${b}C${a} ${(b + y) / 2} ${x} ${(b + y) / 2} ${x} ${y}`} stroke={on ? 'accent' : '#6b5b47'} strokeW={on ? 3 : c.at(-1) === '-' ? 2.6 : 2} dash={c.at(-1) === '.' && !on ? [1, 6] : undefined} /> })}
      <Circle cx={w / 2} cy={22} r={5} fill="accent" />
      {all.map(c => { const [x, y] = spot(c), on = code === c, r = small && c.length > 3 ? 10 : c.length > 2 ? 13 : 16; return <Fragment key={c}><Circle cx={x} cy={y} r={r} fill={on ? 'accent' : 'bg'} stroke={code.startsWith(c) ? 'accent' : 'line'} strokeW={1.2} /><Label x={x} y={y + 1} anchor="center" base="middle" size={small && c.length > 3 ? 12 : 15} weight={700} color={on ? 'onAccent' : 'text'}>{BACK[c]}</Label></Fragment> })}
    </Draw>
  )
}

export default function MorseKey() {
  const [code, setCode] = useState('')
  const [out, setOut] = useState('')
  const [down, setDown] = useState(null)
  const [last, setLast] = useState(0)
  const [task, setTask] = useSaved('task', 0)
  const [sent, setSent] = useSaved('sent', 3)
  const t = TASKS[task % TASKS.length], won = out === t, w = screen.narrow ? screen.width - 32 : 660
  const tap = s => { if (won) return; setCode(c => (c + s).slice(0, 5)); setLast(now()) }
  // A pause of a little under a second ends the letter; spaces are put in by themselves.
  useInterval(() => {
    if (!code || down || now() - last < 850) return
    const l = BACK[code] ?? '?', next = out + l
    setOut(t[next.length] === ' ' && t.startsWith(next) ? next + ' ' : next.slice(-t.length - 3)); setCode('')
    if (next === t) setSent(sent + 1)
  }, code ? 100 : null)
  const key = e => {
    if (e.phase === 'start') setDown(now())
    if (e.phase === 'end' && down) { tap(now() - down < 220 ? '.' : '-'); setDown(null) }
  }
  useKey('left', () => tap('.')); useKey('right', () => tap('-'))
  const tape = [...out.replace(/ /g, '')].map(c => CODE[c] ?? '......').join(' ') + (code ? ' ' + code : ''), good = t.startsWith(out)
  let x = screen.width - (screen.narrow ? 40 : 120)
  const marks = [...tape].reverse().map((c, i) => { const long = c === '-' ? 26 : c === '.' ? 8 : 14; x -= long + 6; return c === ' ' ? null : <Rect key={i} x={x} y={25} w={long} h={8} fill="#2a2118" /> })
  return (
    <Col w="fill" minH={screen.height} gap={screen.narrow ? 14 : 22} pad={[screen.narrow ? 18 : 26, 0, 24, 0]} align="center">
      <Draw w="fill" h={58} label="Paper tape"><Rect x={0} y={4} w={screen.width} h={50} fill="#e9dcc0" />{marks.slice(0, 90)}{Array.from({ length: Math.ceil(screen.width / 24) }, (_, i) => <Circle key={'h' + i} cx={i * 24 + 8} cy={11} r={1.6} fill="#b9a67f" />)}</Draw>
      <Row w={w} align="end" gap={12}>
        <Text grow size={screen.narrow ? 32 : 46} weight={700} leading={1.1} track={3}>{[...t].map((c, i) => <Text key={i} color={i < out.length ? (out[i] === c ? 'accent' : 'bad') : 'text'}>{c}</Text>)}</Text>
        <Text size="sm" color="muted">{sent} sent</Text>
      </Row>
      <Tree code={code} w={w} h={screen.narrow ? 270 : 330} />
      <Row w={w} justify="between" align="center" gap={14}>
        <Col w={screen.narrow ? 86 : 200} gap={10}>
          <Button wide label="Short" onPress={() => tap('.')}>{screen.narrow ? 'Short' : 'Short, left key'}</Button>
          <Button wide label="Long" onPress={() => tap('-')}>{screen.narrow ? 'Long' : 'Long, right key'}</Button>
        </Col>
        <Draw w={screen.narrow ? 130 : 190} h={screen.narrow ? 130 : 190} view={[190, 190]} onDrag={key} label="Hold for a long signal" cursor="pointer">
          <Circle cx={95} cy={100} r={86} fill="#0d0b09" /><Circle cx={95} cy={95} r={84} fill={{ from: '#e4b765', to: '#8f6521', angle: 160 }} />
          <Circle cx={95} cy={down ? 97 : 90} r={62} fill={{ from: '#3b332a', to: '#120f0c', angle: down ? 0 : 170 }} /><Circle cx={95} cy={down ? 97 : 90} r={44} stroke="#5a4d3e" strokeW={1.5} />
        </Draw>
        <Col w={screen.narrow ? 86 : 200} gap={10}>
          {won ? <Button wide kind="primary" onPress={() => { setTask(task + 1); setOut(''); setCode('') }}>Next</Button> : <Button wide onPress={() => { setOut(out.trimEnd().slice(0, -1)); setCode('') }}>{screen.narrow ? 'Undo' : 'Take back a letter'}</Button>}
          <Button wide onPress={() => { setTask(task + 1); setOut(''); setCode('') }}>{screen.narrow ? 'Skip' : 'Another message'}</Button>
        </Col>
      </Row>
      <Text size="sm" align="center" maxW={w} color={won || good ? 'muted' : 'bad'}>{won ? 'Received and understood.' : good ? 'Hold the brass key: short is a dot, long is a dash.' : `Take back the last letter, ${t[out.length - 1] ?? 'E'} is ${(CODE[t[out.length - 1]] ?? '.').replaceAll('.', 'short ').replaceAll('-', 'long ')}`}</Text>
    </Col>
  )
}
