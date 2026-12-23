export const page = { title: 'Hangul blocks', icon: 'box', about: 'Build Korean syllables from their letters', style: {
  dark: false, colors: { bg: '#f4f2f8', surface: '#ffffff', raised: '#e5e0f0', line: '#cdc5df', text: '#23173f', muted: '#6e6488', accent: '#6a35d9', onAccent: '#ffffff', good: '#0f7f5b', bad: '#a8321f' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 14, card: 24 }, sizes: { md: 15 } } }

// Letters as strokes on a square of 100, with their sound at the start and at the end of a syllable.
const G = 'M16 22H82V88', N_ = 'M20 12V84H86', D_ = 'M84 18H18V84H86', M_ = 'M18 18H82V82H18Z', S_ = 'M50 12Q46 56 12 88M50 34Q60 66 88 88', O_ = 'M50 14a36 36 0 1 0 0.1 0Z', J_ = 'M16 20H84M50 20Q46 60 12 88M50 42Q62 70 88 88'
const FIRST = [['g', G, 'k'], ['n', N_, 'n'], ['d', D_, 't'], ['r', 'M18 16H82V48H18V84H86', 'l'], ['m', M_, 'm'], ['b', 'M20 12V86H80V12M20 48H80', 'p'], ['s', S_, 't'], ['', O_, 'ng'], ['j', J_, 't'],
  ['ch', 'M50 4V18M16 24H84M50 24Q46 62 12 90M50 46Q62 72 88 90', 't'], ['k', 'M16 20H82V88M16 54H80', 'k'], ['t', 'M84 16H18V86H86M18 50H80', 't'], ['p', 'M14 18H86M14 84H86M34 18V84M66 18V84', 'p'], ['h', 'M50 4V16M14 26H86M50 40a24 24 0 1 0 0.1 0Z', 't']]
const TALL = { a: 'M40 4V96M40 50H76', ya: 'M40 4V96M40 36H76M40 64H76', eo: 'M62 4V96M62 50H24', yeo: 'M62 4V96M62 36H24M62 64H24', i: 'M50 4V96' }
const FLAT = { o: 'M4 72H96M50 72V28', yo: 'M4 72H96M34 72V28M66 72V28', u: 'M4 30H96M50 30V80', yu: 'M4 30H96M34 30V80M66 30V80', eu: 'M4 50H96' }
const VOWELS = ['a', 'ya', 'eo', 'yeo', 'o', 'yo', 'u', 'yu', 'eu', 'i']
const F = k => FIRST.findIndex(f => f[0] === k), END = { '': null, ng: 7, n: 1, m: 4, k: 0, l: 3, p: 5 }
const W = (means, say, ...syl) => ({ means, say, syl: syl.map(s => { const [a, v, e] = s.split('.'); return [F(a), v, e ? END[e] : null] }) })
const WORDS = [W('tree', 'namu', 'n.a', 'm.u'), W('Korea', 'hanguk', 'h.a.n', 'g.u.k'), W('person', 'saram', 's.a', 'r.a.m'), W('sea', 'bada', 'b.a', 'd.a'), W('kimchi', 'gimchi', 'g.i.m', 'ch.i'), W('milk', 'uyu', '.u', '.yu'), W('Seoul', 'seoul', 's.eo', '.u.l'), W('mountain', 'san', 's.a.n'), W('school', 'hakgyo', 'h.a.k', 'g.yo')]
const INK = ['#6a35d9', '#e0457b', '#0f8f8a']

// The letters share one square: tall vowels stand to the right, flat ones lie below, an end letter goes under both.
function Block({ s, size, bg = 'surface', ink = INK }) {
  const [a, v, e] = s, tall = v in TALL, d = v && (TALL[v] ?? FLAT[v]), low = e != null
  const at = tall ? { c: [8, 8, 46, low ? 44 : 80], v: [54, 6, 40, low ? 52 : 86] } : { c: [18, 6, 64, low ? 32 : 46], v: [8, low ? 36 : 50, 84, low ? 26 : 42] }
  const put = (path, [x, y, w, h], c, k) => { const n = path.replace(/([MLQ])?(-?[\d.]+) (-?[\d.]+)|([HV])(-?[\d.]+)|a[^Z]*/g, (m, cmd, px, py, hv, one) => m[0] === 'a' ? (() => { const r = Number(m.slice(1).split(' ')[0]); return `a${r * w / 100} ${r * h / 100} 0 1 0 0.1 0` })() : hv ? hv + (hv === 'H' ? x + one * w / 100 : y + one * h / 100).toFixed(1) : `${cmd ?? ' '}${(x + px * w / 100).toFixed(1)} ${(y + py * h / 100).toFixed(1)}`); return <Path key={k} d={n} stroke={c} strokeW={7.5} /> }
  return <Draw w={size} h={size} view={[100, 100]} bg={bg} radius={size * 0.14} label="A syllable">
    {a != null && put(FIRST[a][1], v ? at.c : [22, 22, 56, 56], ink[0], 'a')}{d && put(d, at.v, ink[1], 'v')}{low && put(FIRST[e][1], [20, 63, 60, 31], ink[2], 'e')}
  </Draw>
}
const soundOf = ([a, v, e]) => a == null ? '' : `${FIRST[a][0]}${v ?? ''}${e != null ? FIRST[e][2] : ''}`

export default function HangulBlocks() {
  const [n, setN] = useSaved('word', 1)
  const [made, setMade] = useState([[13, 'a', null]])
  const [part, setPart] = useState(2)
  const [won, setWon] = useSaved('won', [0])
  const word = WORDS[n], i = made.length - 1, cur = made[i], same = (a, b) => a && a[0] === b[0] && a[1] === b[1] && (a[2] ?? null) === (b[2] ?? null)
  const right = made.length === word.syl.length && word.syl.every((s, k) => same(made[k], s)), size = screen.narrow ? 112 : 230
  const go = k => { setN(k); setMade([[null, null, null]]); setPart(0) }
  const set = x => {
    const l = cur.map((o, k) => k === part ? x : o), all = [...made.slice(0, i), l]
    setMade(all); if (part < 2) setPart(part + 1)
    if (all.length === word.syl.length && word.syl.every((s, k) => same(all[k], s)) && !won.includes(n)) setWon([...won, n])
  }
  const keys = part === 1 ? VOWELS : FIRST.map((_, k) => k)
  return (
    <Col w="fill" minH={screen.height} align="center" justify="between" gap={22} pad={screen.narrow ? [14, 20] : [48, 32]}>
      <Row w="fill" gap={8} wrap>
        {WORDS.map((x, k) => <Row key={x.means} w="hug" h={36} pad={[14, 0]} gap={6} radius={18} bg={k === n ? 'text' : won.includes(k) ? 'raised' : 'surface'} onPress={() => go(k)}><Text size="sm" weight={600} color={k === n ? 'bg' : 'text'}>{x.means}</Text>{won.includes(k) && <Icon name="check" size={13} color={k === n ? 'bg' : 'good'} />}</Row>)}
      </Row>
      <Row gap={screen.narrow ? 12 : 60} align="center" justify="center" w="fill">
        <Row gap={screen.narrow ? 8 : 16}>
          {word.syl.map((_, k) => made[k] ? <Col key={k} w="hug" border={k === i && !right ? 'accent' : 'surface'} borderW={3} radius={size * 0.16} onPress={() => { setMade(made.slice(0, k + 1)); setPart(0) }} label={`Syllable ${k + 1}`}><Block s={made[k]} size={size} /></Col> : <Col key={k} w={size + 6} h={size + 6} radius={size * 0.16} border="line" borderW={2} />)}
        </Row>
        {!screen.narrow && <Col w={300} gap={6}><Goal word={word} right={right} made={made} /></Col>}
      </Row>
      {screen.narrow && <Col w="fill" gap={4}><Goal word={word} right={right} made={made} /></Col>}
      <Col w="fill" maxW={940} gap={14}>
        <Row w="fill" gap={8} wrap>
          <Choice value={part} options={[{ value: 0, label: 'First' }, { value: 1, label: 'Vowel' }, { value: 2, label: 'End' }]} onChange={setPart} />
          {right ? <Button kind="primary" iconEnd="arrow-right" onPress={() => go((n + 1) % WORDS.length)}>Next word</Button> : made.length < word.syl.length && cur[0] != null && cur[1] ? <Button kind="primary" onPress={() => { setMade([...made, [null, null, null]]); setPart(0) }}>Next syllable</Button> : null}
          <Button kind="quiet" icon="undo" onPress={() => { const k = [2, 1, 0].find(p => cur[p] != null); if (k === undefined) { if (i) setMade(made.slice(0, i)) } else { setMade([...made.slice(0, i), cur.map((o, p) => p === k ? null : o)]); setPart(k) } }}>Take back</Button>
        </Row>
        <Grid cols={screen.narrow ? 5 : part === 1 ? 10 : 14} gap={6}>
          {keys.map(k => <Col key={k} w="fill" align="center" gap={2} pad={[0, 8]} radius={12} bg="surface" hover={{ bg: 'raised' }} onPress={() => set(k)} label={part === 1 ? k : FIRST[k][part === 2 ? 2 : 0] || 'silent'}>
            <Draw w={34} h={34} view={[100, 100]}><Path d={part === 1 ? TALL[k] ?? FLAT[k] : FIRST[k][1]} stroke={INK[part]} strokeW={10} /></Draw>
            <Text size={12} color="muted">{part === 1 ? k : FIRST[k][part === 2 ? 2 : 0] || 'silent'}</Text>
          </Col>)}
        </Grid>
      </Col>
    </Col>
  )
}

const Goal = ({ word, right, made }) => <>
  <Text color="muted">{right ? 'You wrote' : 'Write the word for'}</Text>
  <Text size={screen.narrow ? 32 : 46} weight={700} leading={1}>{word.means}</Text>
  <Text size="lg" color={right ? 'good' : 'muted'}>{word.say}</Text>
  <Text size="sm" color="muted">So far it reads: {made.map(soundOf).filter(Boolean).join(' ') || 'nothing yet'}</Text>
</>
