export const page = { title: 'Wire message', icon: 'send', about: 'Decipher a line of literature sent in code', style: {
  dark: false, colors: { bg: '#d8b36a', surface: '#efd9a4', raised: '#e4c988', line: '#5b4315', text: '#2c200a', muted: '#604a1c', accent: '#8c1d18', onAccent: '#fff3d6' },
  fonts: { body: 'type', title: 'type' }, radius: { control: 0, card: 0 } } }
export const samples = { './read': [{ line: 1, secs: 388, day: '2026-12-19' }] }

const LINES = [
  ['It was the best of times, it was the worst of times.', 'Charles Dickens, A Tale of Two Cities'],
  ['The course of true love never did run smooth.', 'William Shakespeare, A Midsummer Night’s Dream'],
  ['I can resist everything except temptation.', 'Oscar Wilde, Lady Windermere’s Fan'],
  ['There is no frigate like a book to take us lands away.', 'Emily Dickinson'],
  ['Water, water, every where, nor any drop to drink.', 'Samuel Taylor Coleridge, The Rime of the Ancient Mariner'],
  ['It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife.', 'Jane Austen, Pride and Prejudice'],
  ['Two roads diverged in a wood, and I took the one less traveled by, and that has made all the difference.', 'Robert Frost, The Road Not Taken'],
  ['Some are born great, some achieve greatness, and some have greatness thrust upon them.', 'William Shakespeare, Twelfth Night'],
]
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', clock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
// One letter stands for another all through, and never for itself.
const CODES = LINES.map((_, n) => { const l = [...ABC]; let s = n * 911 + 77; for (let i = 25; i > 0; i--) { s = s * 16807 % 2147483647; const j = s % i; [l[i], l[j]] = [l[j], l[i]] } return l.join('') })
const cipher = n => [...LINES[n][0].toUpperCase()].map(c => ABC.includes(c) ? CODES[n][ABC.indexOf(c)] : c).join('')
const plainOf = (n, c) => ABC[CODES[n].indexOf(c)]
// Breaks the message into strips of tape that fit.
function tape(text, wide) { const o = ['']; for (const w of text.split(' ')) { if ((o.at(-1) + ' ' + w).trim().length > wide) o.push(w); else o[o.length - 1] = (o.at(-1) + ' ' + w).trim() } return o }

export default function WireMessage() {
  const [at, setAt] = useSaved('line', 0)
  const [guesses, setGuesses] = useSaved('guesses', {})
  const [pick, setPick] = useState('')
  const [secs, setSecs] = useState({})
  const [note, setNote] = useState('')
  const read = useRecords('./read')
  const text = useMemo(() => cipher(at), [at]), used = [...new Set([...text].filter(c => ABC.includes(c)))], mine = guesses[at] ?? {}, done = used.every(c => mine[c] === plainOf(at, c)), time = secs[at] ?? 0
  const now = used.includes(pick) ? pick : used[0], count = c => [...text].filter(x => x === c).length
  useInterval(() => setSecs({ ...secs, [at]: time + 1 }), done ? null : 1000)
  const put = (c, l) => {
    const next = { ...mine, [c]: l }
    setGuesses({ ...guesses, [at]: next }); setNote('')
    if (used.every(x => next[x] === plainOf(at, x))) { if (!done) read.add({ line: at, secs: Math.max(1, time), day: today() }) }
    else if (l) { const k = used.indexOf(c), open = [...used.slice(k + 1), ...used.slice(0, k)].find(x => !next[x]); if (open) setPick(open) }
  }
  const write = l => !done && put(now, l)
  const hint = () => { const c = used.filter(x => mine[x] !== plainOf(at, x)).sort((a, b) => count(b) - count(a))[0]; if (c) { put(c, plainOf(at, c)); setNote(`${c} stands for ${plainOf(at, c)}`) } }
  const go = n => { setAt(n); setPick(''); setNote('') }
  useKey('*', k => { if (/^[a-z]$/i.test(k)) write(k.toUpperCase()); if (k === 'backspace') write('') })
  useKey('left', () => setPick(used[(used.indexOf(now) + used.length - 1) % used.length])); useKey('right', () => setPick(used[(used.indexOf(now) + 1) % used.length]))
  const small = screen.narrow, W = small ? screen.width : Math.min(1120, screen.width - 60), inner = W - (small ? 24 : 96), wide = small ? 17 : 34, cw = Math.min(30, (inner - 16) / wide), strips = tape(text, wide), rh = small ? 58 : 78
  const twice = l => l && used.filter(c => mine[c] === l).length > 1
  const strip = (s, k) => (
    <Draw key={k} w={Math.ceil(s.length * cw + 16)} h={rh} bg="#fffaf0" label={`Strip ${k + 1}`} cursor="pointer" onPress={e => { const c = s[Math.floor((e.x - 8) / cw)]; if (used.includes(c)) setPick(c) }}>
      {[...s].map((c, i) => {
        const x = 8 + (i + 0.5) * cw, on = c === now && !done
        if (!ABC.includes(c)) return c !== ' ' && <Label key={i} x={x - cw * 0.2} y={rh * 0.42} anchor="center" base="middle" size={cw * 0.95} font="type" weight={700}>{c}</Label>
        return <Fragment key={i}>{on && <Rect x={x - cw / 2} y={2} w={cw} h={rh - 4} fill="#f6d98f" />}{mine[c] ? <Label x={x} y={rh * 0.4} anchor="center" base="middle" size={cw * 1.05} font="type" weight={700} color={twice(mine[c]) ? 'accent' : 'text'}>{mine[c]}</Label> : <Line x1={x - cw * 0.32} x2={x + cw * 0.32} y1={rh * 0.56} y2={rh * 0.56} stroke="#b89b5c" strokeW={1.5} />}<Label x={x} y={rh * 0.82} anchor="center" base="middle" size={small ? 12 : 14} color="#7a6535">{c}</Label></Fragment>
      })}
    </Draw>
  )
  const box = (l, v, grow) => <Col grow={grow} w={grow ? undefined : 150} pad={[10, 7]} gap={1} border="line" borders="r"><Text size={12} color="muted">{l}</Text><Text size={small ? 15 : 17} weight={700} lines={1}>{v}</Text></Col>
  const kw = small ? (screen.width - 24 - 8 * 4) / 9 : (inner - 100) / 26.05
  return (
    <Col w="fill" minH={screen.height} align="center" justify={small ? 'start' : 'center'} pad={small ? [0, 0, 20, 0] : [0, 24]} bg={{ from: '#6f5a3b', to: '#4b3b25' }}>
      <Col w={W} bg="surface" pad={small ? [12, 14] : [48, 30]} gap={small ? 12 : 20} shadow={{ y: 12, blur: 40, color: '#00000066' }}>
        <Row w="fill" align="end"><Text grow size={small ? 27 : 44} weight={700} track={small ? 1 : 5} upper leading={1}>Telegram</Text>{!small && <Text size={15} color="muted" align="end">Received in cipher{'\n'}Read before delivery</Text>}</Row>
        <Row w="fill" border="line" borderW={1.5} align="stretch">{box('Message', `No. ${at + 1}`)}{!small && box('From', done ? LINES[at][1] : 'Not yet known', true)}{box('Time taken', clock(done ? read.filter(r => r.line === at).at(-1)?.secs ?? time : time), small)}</Row>
        <Col w="fill" gap={small ? 8 : 12} minH={small ? 190 : 260} justify="center">{strips.map(strip)}</Col>
        <Row w="fill" minH={44} gap={16} wrap><Text grow size={small ? 15 : 17} leading={1.35}>{done ? (small ? LINES[at][1] : 'Deciphered. Mark it for delivery.') : note || `${now} appears ${count(now)} ${count(now) === 1 ? 'time' : 'times'}. Which letter is it?`}</Text>
          {done ? <Button size="lg" kind="primary" onPress={() => go((at + 1) % LINES.length)}>Next message</Button> : <Row gap={6}><Button kind="outline" size="lg" onPress={hint}>Give one letter</Button><Button kind="quiet" size="lg" onPress={() => { setGuesses({ ...guesses, [at]: {} }); setSecs({ ...secs, [at]: 0 }); setNote('') }}>Clear</Button></Row>}</Row>
        <Row w="fill" gap={4} wrap>{[...ABC].map(l => { const on = Object.values(mine).includes(l); return <Col key={l} w={kw} h={small ? 44 : 42} align="center" justify="center" border="line" bg={on ? 'line' : undefined} color={on ? 'surface' : 'text'} onPress={() => write(l)} label={`Write ${l}`}><Text size={18} weight={700}>{l}</Text></Col> })}</Row>
        <Row w="fill" gap={4} wrap><Text size={14} color="muted" w={small ? 330 : 90}>Messages</Text>{LINES.map((_, n) => { const ok = read.some(r => r.line === n); return <Col key={n} w={small ? 40 : 38} h={40} align="center" justify="center" bg={n === at ? 'accent' : ok ? 'raised' : undefined} color={n === at ? 'onAccent' : 'text'} border={ok || n === at ? 'line' : 'raised'} onPress={() => go(n)} label={`Message ${n + 1}`}><Text size={16} weight={700} strike={ok}>{n + 1}</Text></Col> })}</Row>
      </Col>
    </Col>
  )
}
