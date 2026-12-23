export const page = { title: 'Cut-up table', icon: 'scissors', about: 'Slice a page into strips and push them about', style: {
  dark: false, colors: { bg: '#ee7a3a', surface: '#fff8ea', raised: '#d9642a', line: '#2a1408', text: '#1d120a', muted: '#4e2410', accent: '#1d120a', onAccent: '#fff8ea' },
  fonts: { body: 'grotesk', title: 'black' }, radius: { control: 3, card: 0 } } }
const FACES = [['type', 18, '#fff8ea', 400], ['black', 19, '#f7e27a', 400], ['serif', 21, '#ffffff', 600], ['condensed', 23, '#bfe0e4', 700], ['didone', 20, '#f6d3cd', 700], ['slab', 18, '#fff8ea', 700]]
const PER = { type: 10.9, black: 12.6, serif: 10.8, condensed: 9.6, didone: 10.8, slab: 9.8 }
const TEXT = 'the lift is out of order and the swimmers arrive before dawn. please do not feed the clock. my mother kept one glove in every drawer. customers must hold the rail of the night. all trains call at the kitchen window. small birds may be delayed'
const wideOf = s => Math.round(s.words.length * PER[FACES[s.face][0]] + 26)
// Cuts after two to four words, never across a full stop.
const slice = text => text.split(/[.!?\n]+/).flatMap((s, k) => { const w = s.trim().split(/\s+/).filter(Boolean), out = []; let i = 0, n = 0; while (i < w.length) { const c = 2 + (k * 2 + n * 5 + w[i].length) % 3; out.push(w.slice(i, i + c).join(' ')); i += c; n++ } return out })
const W = screen.width, H = Math.max(screen.height - (screen.narrow ? 124 : 96), 420), LINE = H * (screen.narrow ? 0.34 : 0.42)
// Laid in rows under the line; the rows close up when there are too many for the table.
const lay = (words, step = 52) => {
  let x = 14, y = LINE + H * 0.06, i = 0
  const out = words.map((w, n) => { const s = { words: w, face: (n * 5 + w.length) % FACES.length }, wide = wideOf(s); if (x + wide > W - 14) { x = 14 + (++i * 23) % 40; y += step } const at = { ...s, x, y: Math.min(H - 48, y + (n * 7) % 11), z: n }; x += wide + 12; return at })
  return y > H - 58 && step > 14 ? lay(words, step - 4) : out
}
const FIRST = [['small birds', 2, 0.08, 0.1], ['arrive before dawn', 1, 0.2, 0.17], ['my mother kept', 0, 0.1, 0.27], ['the rail of the night', 3, 0.26, 0.34]]
const start = () => { const all = lay(slice(screen.narrow ? TEXT.replace(/ customers.*kitchen window\./, '') : TEXT)); return [...all.filter(s => !FIRST.some(f => s.words.includes(f[0]) || f[0].includes(s.words))), ...FIRST.map(([words, face, x, y], i) => ({ words, face, x: Math.round(x * W), y: Math.round(y * H * (screen.narrow ? 0.8 : 1)), z: 90 + i }))] }

export default function CutUps() {
  const [strips, setStrips] = useSaved('strips', start())
  const [held, setHeld] = useState(null)
  const [text, setText] = useState(null)
  const top = Math.max(0, ...strips.map(s => s.z))
  const drag = (i, e) => {
    const s = strips[i]
    if (e.phase === 'start') return setHeld({ i, x: s.x, y: s.y, dx: 0, dy: 0 })
    if (!held) return
    if (e.phase === 'move') return setHeld({ ...held, dx: e.dx, dy: e.dy })
    setStrips(strips.with(i, { ...s, x: Math.max(0, Math.min(W - 50, held.x + e.dx)), y: Math.max(0, Math.min(H - 44, held.y + e.dy)), z: top + 1 })); setHeld(null)
  }
  // The poem is what lies in the upper part, read from left to right and downwards.
  const poem = strips.filter(s => s.y < LINE).sort((a, b) => Math.abs(a.y - b.y) > 24 ? a.y - b.y : a.x - b.x)
  const lines = poem.reduce((l, s) => { const last = l.at(-1); if (last && Math.abs(last.y - s.y) <= 24) last.t += ' ' + s.words; else l.push({ y: s.y, t: s.words }); return l }, []).map(l => l.t)
  const shake = () => setStrips(lay(strips.map(s => s.words).sort(() => Math.random() - 0.5)))
  const split = i => { const w = strips[i].words.split(' '); if (w.length < 2) return; const k = Math.ceil(w.length / 2), a = { ...strips[i], words: w.slice(0, k).join(' ') }; setStrips([...strips.with(i, a), { ...a, words: w.slice(k).join(' '), x: Math.min(W - 60, a.x + wideOf(a) + 8), z: top + 1 }]) }
  const last = strips.findIndex(s => s.z === top)
  return (
    <Col w="fill" h={screen.height} gap={0}>
      <Stack w="fill" h={H} clip>
        <Draw x={0} y={0} w={W} h={H}><Line x1={0} x2={W} y1={LINE} y2={LINE} stroke="text" strokeW={2} dash={[10, 8]} /><Label x={W - 14} y={LINE + 19} anchor="end" size={14} weight={600}>The poem goes above this line</Label></Draw>
        {strips.map((s, i) => ({ s, i })).sort((a, b) => a.s.z - b.s.z).map(({ s, i }) => {
          const up = held?.i === i, [font, size, paper, weight] = FACES[s.face]
          return (
            <Row key={i} x={(up ? held.x + held.dx : s.x)} y={(up ? held.y + held.dy : s.y)} w={wideOf(s)} h={44} bg={paper} justify="center" onDrag={e => drag(i, e)} onPress={() => setStrips(strips.with(i, { ...s, z: top + 1 }))} label={s.words} cursor="move" shadow={up ? { y: 14, blur: 18, color: '#1d120a88' } : { x: 1, y: 2, blur: 2, color: '#1d120a55' }}>
              <Text font={font} size={size} weight={weight} lines={1}>{s.words}</Text>
            </Row>)
        })}
        {!strips.length && <Text x={20} y={H * 0.6} size={20} weight={600}>A clean table. Cut up a new page.</Text>}
      </Stack>
      <Row w="fill" h={screen.height - H} bg="text" pad={screen.narrow ? [12, 10] : [32, 0]} gap={8} wrap={screen.narrow} justify={screen.narrow ? 'center' : 'start'}>
        <Button kind="primary" bg="#ee7a3a" color="#1d120a" icon="scissors" onPress={() => setText('')}>Cut a new page</Button>
        <Button bg="#3a2718" color="#fff8ea" border="#3a2718" icon="shuffle" onPress={shake}>Shake</Button>
        <Button bg="#3a2718" color="#fff8ea" border="#3a2718" off={last < 0 || !strips[last].words.includes(' ')} onPress={() => split(last)}>Snip the last</Button>
        <Button bg="#3a2718" color="#fff8ea" border="#3a2718" icon="trash" label="Drop the last strip" off={last < 0} onPress={() => setStrips(strips.toSpliced(last, 1))} />
        {!screen.narrow && <><Space /><Text color="#fff8ea" size={16} lines={1} maxW={380}>{lines.join(' / ') || 'Nothing above the line yet'}</Text></>}
        <Button bg="#3a2718" color="#fff8ea" border="#3a2718" icon="copy" off={!lines.length} onPress={() => app.copy(lines.join('\n'))}>Copy poem</Button>
      </Row>
      {text !== null && <Dialog title="What shall we cut up?" onClose={() => setText(null)} actions={<Button kind="primary" icon="scissors" off={text.trim().split(/\s+/).length < 4} onPress={() => { setStrips(lay(slice(text).slice(0, 40))); setText(null) }}>Cut</Button>}><Input focus lines={7} value={text} onChange={setText} placeholder="A manual, a horoscope, a letter from the council" /></Dialog>}
    </Col>
  )
}
