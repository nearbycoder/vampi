export const page = { title: 'Wordfall', icon: 'terminal', about: 'Type words before they land', style: {
  dark: true, colors: { bg: '#120b02', surface: '#1b1104', raised: '#2a1b07', line: '#5c3d10', text: '#ffb000', muted: '#b77b12', accent: '#ffd982', onAccent: '#1b1104', bad: '#ff5a36' },
  fonts: { body: 'terminal', title: 'terminal' }, radius: { control: 0, card: 0 } } }

const WORDS = 'oak tin map ash fog rope lamp salt moss clay iron dusk reed wool barn kiln gate harp flint amber cedar tidal brick ferry onion quilt valve ember plank wharf saddle copper lantern pepper harbour granite thimble walnut bramble compass orchard gravel turbine anchor velvet chimney lattice mercury pasture quarry satchel tobacco umbrella furnace meridian scaffold porcelain telegraph clockwork carpenter hurricane signalbox windowsill ropewalker cartography lighthouse candlestick greenhouse blacksmith'.split(' ')
const LINES = 20
const cols = () => (screen.narrow ? 34 : 84)
const pickWord = (n, most) => { const l = WORDS.filter(w => w.length <= most && w.length >= Math.min(6, most - 5) && !n.words.some(q => q.w[0] === w[0])); return l[Math.floor(Math.random() * l.length)] ?? 'reed' }
const fresh = () => ({ words: [{ w: 'lantern', x: 8, y: 5 }, { w: 'salt', x: screen.narrow ? 20 : 66, y: 4 }, { w: 'wharf', x: screen.narrow ? 4 : 30, y: 14 }], wait: 60, t: 0, hits: 0, score: 0, line: 5, row: 0, state: 'ready', gone: [], keys: 0 })

function tick(n) {
  n.t += 1; n.wait -= 1
  const stage = Math.floor(n.hits / 10)
  if (n.wait <= 0 && n.words.length < 9) { const w = pickWord(n, Math.min(11, 4 + stage)); n.words = [...n.words, { w, x: 1 + Math.floor(Math.random() * (cols() - w.length - 2)), y: 0 }]; n.wait = Math.max(22, 78 - stage * 6) }
  n.gone = n.gone.map(q => ({ ...q, t: q.t - 1 })).filter(q => q.t > 0)
  const v = 0.03 + stage * 0.0042
  n.words = n.words.map(q => ({ ...q, y: q.y + v * (1.35 - q.w.length * 0.035) }))
  const down = n.words.filter(q => q.y >= LINES - 1)
  if (down.length) { n.words = n.words.filter(q => q.y < LINES - 1); n.line -= down.length; n.row = 0; n.gone = [...n.gone, ...down.map(q => ({ ...q, t: 20, bad: true }))]; if (n.line <= 0) { n.line = 0; n.state = 'over' } }
}

export default function Wordfall() {
  const [g, setG] = useState(fresh)
  const [typed, setTyped] = useState('')
  const [best, setBest] = useSaved('best', 0)
  const small = screen.narrow, C = cols(), cw = small ? 10 : 12, ch = small ? 28 : 32
  const start = () => { setG({ ...fresh(), words: [], wait: 1, state: 'play' }); setTyped('') }
  useInterval(() => setG(o => { const n = { ...o }; tick(n); return n }), g.state === 'play' ? 33 : null)
  useEffect(() => { if (g.state === 'over' && g.score > best) setBest(g.score) }, [g.state])
  const type = v => {
    v = v.toLowerCase().replace(/[^a-z]/g, '')
    if (g.state !== 'play') { if (v) start(); return }
    const hit = [...g.words].sort((a, b) => b.y - a.y).find(q => q.w === v)
    if (!hit) return setTyped(v)
    setTyped('')
    setG({ ...g, words: g.words.filter(q => q !== hit), hits: g.hits + 1, row: g.row + 1, score: g.score + hit.w.length * 10 + Math.min(10, g.row) * 5, gone: [...g.gone, { ...hit, t: 12 }] })
  }
  useKey('enter', () => g.state !== 'play' && start()); useKey('escape', () => setTyped(''))
  const aim = typed ? [...g.words].sort((a, b) => b.y - a.y).find(q => q.w.startsWith(typed)) : null, stray = typed && !aim
  const W = C * cw, H = LINES * ch, s = Math.min((screen.width - 24) / W, (screen.height - 150) / H)
  return (
    <Col w="fill" minH={screen.height} align="center" justify="between" pad={[12, small ? 14 : 20]}>
      <Row w={W * s} justify="between">
        <Text size={small ? 20 : 24}>{`SCORE ${String(g.score).padStart(5, '0')}`}</Text>
        {!small && <Text size={24} color="muted">{`BEST ${String(best).padStart(5, '0')}`}</Text>}
        <Text size={small ? 20 : 24} color={g.line < 3 ? 'bad' : 'text'} label={`Line holds ${g.line} of 5`}>{'LINE [' + '#'.repeat(g.line) + '.'.repeat(5 - g.line) + ']'}</Text>
      </Row>
      <Draw w={W * s} h={H * s} view={[W, H]} onPress={() => g.state !== 'play' && start()} label="Falling words">
        <Path d={Array.from({ length: 5 }, (_, i) => `M${W * (i + 0.5) / 5} 0V${H - ch}`).join('')} stroke="line" strokeW={1} dash={[2, 14]} />
        {g.words.map(q => { const on = q === aim, y = q.y * ch + ch * 0.75, k = on ? typed.length : 0, size = small ? 25 : 30
          return <Fragment key={q.w + q.x}>
            {on && <Rect x={q.x * cw - 6} y={y - ch * 0.72} w={q.w.length * cw + 12} h={ch * 0.96} fill="raised" stroke="text" strokeW={1} />}
            {[...q.w].map((c, i) => <Label key={i} x={q.x * cw + i * cw} y={y} size={size} font="terminal" color={i < k ? 'line' : on ? 'accent' : q.y > LINES * 0.7 ? 'bad' : 'text'}>{c}</Label>)}
          </Fragment> })}
        {g.gone.map((q, i) => <Label key={'g' + i} x={q.x * cw} y={q.y * ch + ch * 0.75} size={small ? 25 : 30} font="terminal" color={q.bad ? 'bad' : 'accent'} opacity={q.t / 20}>{q.bad ? 'x'.repeat(q.w.length) : `+${q.w.length * 10}`}</Label>)}
        <Path d={Array.from({ length: C }, (_, i) => `M${i * cw + 1} ${H - ch * 0.5 + (i % 5 < g.line ? 0 : 9)}h${cw - 3}`).join('')} stroke="text" strokeW={3} cap="butt" />
        {g.state !== 'play' && <><Rect x={W / 2 - 160} y={H * 0.36} w={320} h={116} fill="bg" stroke="text" strokeW={2} /><Label x={W / 2} y={H * 0.36 + 50} anchor="center" size={44} font="terminal" color="accent">{g.state === 'over' ? (g.score > best ? 'NEW BEST' : 'LINE DOWN') : 'WORDFALL'}</Label><Label x={W / 2} y={H * 0.36 + 86} anchor="center" size={24} font="terminal" color="text">{small ? 'tap here to start' : 'enter to start'}</Label></>}
      </Draw>
      <Row w={W * s} h={50} border={stray ? 'bad' : 'text'} borderW={2} pad={[12, 0]} gap={8}>
        <Text size={26} color="muted">{'>'}</Text>
        <Entry grow focus value={typed} onChange={type} label="Type a word" placeholder={g.state === 'play' ? 'type a word' : 'the words come faster'} size={26} color={stray ? 'bad' : 'accent'} font="terminal" />
        {g.row > 2 && <Text size={20} color="muted">{`${g.row} IN A ROW`}</Text>}
      </Row>
    </Col>
  )
}
