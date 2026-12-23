export const page = { title: 'Groups', icon: 'users', about: 'Everyone works with everyone in the end', style: {
  dark: false, colors: { bg: '#fbf6ea', surface: '#f3ecda', raised: '#e8dfc8', line: '#d5cab0', text: '#1f2430', muted: '#6a6656', accent: '#1f2430', onAccent: '#fbf6ea', good: '#2c6e4f', bad: '#b03a2a' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 20, card: 18 }, sizes: { md: 15 } } }

const NAMES = 'Adaeze, Bruno, Chiara, Dmitri, Elif, Farah, Gabriel, Hana, Idris, Jonas, Kavya, Leonie, Mateo, Nora, Oskar, Priya, Quentin, Rosa, Samir, Tilda, Umar, Vera, Wen, Yusuf'
const PAINT = [['#e4572e', '#fff5ea'], ['#f3a712', '#2a1d00'], ['#2e6f95', '#f0f8ff'], ['#7fb069', '#12240a'], ['#1f2430', '#fbf6ea'], ['#e8a0a8', '#3a1016'], ['#5f9ea0', '#06201f'], ['#8a5a44', '#fff3e8'], ['#c9b458', '#221c00'], ['#a4b8c4', '#14222b']]
const START = [['Adaeze', 'Bruno', 'Chiara', 'Dmitri'], ['Elif', 'Farah', 'Gabriel', 'Hana'], ['Idris', 'Jonas', 'Kavya', 'Leonie'], ['Mateo', 'Nora', 'Oskar', 'Priya'], ['Quentin', 'Rosa', 'Samir', 'Tilda'], ['Umar', 'Vera', 'Wen', 'Yusuf']]
const NOW = [['Adaeze', 'Farah', 'Kavya', 'Priya'], ['Elif', 'Jonas', 'Oskar', 'Tilda'], ['Idris', 'Nora', 'Samir', 'Yusuf'], ['Mateo', 'Rosa', 'Wen', 'Dmitri'], ['Quentin', 'Vera', 'Chiara', 'Hana'], ['Umar', 'Bruno', 'Gabriel', 'Leonie']]
export const samples = { './rounds': [{ id: 'first', what: 'Volcano posters', day: '2026-12-09', groups: START }] }

const pair = (a, b) => a < b ? a + '|' + b : b + '|' + a
const pairs = g => g.flatMap((a, i) => g.slice(i + 1).map(b => pair(a, b)))
const meetings = rounds => { const m = {}; for (const r of rounds) for (const g of r.groups) for (const p of pairs(g)) m[p] = (m[p] ?? 0) + 1; return m }

// Deal at random, then keep swapping two people while that parts some who have already met.
function deal(names, count, met) {
  const cost = g => pairs(g).reduce((s, p) => s + (met[p] ?? 0) ** 2, 0)
  let best = null, low = Infinity
  for (let t = 0; t < 6 && low > 0; t++) {
    const l = [...names]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const x = l[i]; l[i] = l[j]; l[j] = x }
    const gs = Array.from({ length: count }, (_, g) => l.filter((_, i) => i % count === g))
    let sum = gs.reduce((s, g) => s + cost(g), 0)
    for (let k = 0; k < 250 && sum > 0; k++) {
      const a = Math.floor(Math.random() * count), b = Math.floor(Math.random() * count); if (a === b) continue
      const i = Math.floor(Math.random() * gs[a].length), j = Math.floor(Math.random() * gs[b].length), x = gs[a].with(i, gs[b][j]), y = gs[b].with(j, gs[a][i]), d = cost(x) + cost(y) - cost(gs[a]) - cost(gs[b])
      if (d <= 0) { gs[a] = x; gs[b] = y; sum += d }
    }
    if (sum < low) { low = sum; best = gs }
  }
  return best
}

export default function Groups() {
  const rounds = useRecords('./rounds')
  const [text, setText] = useSaved('class', NAMES)
  const [count, setCount] = useSaved('count', 6)
  const [groups, setGroups] = useSaved('groups', NOW)
  const [what, setWhat] = useState('')
  const [hold, setHold] = useState(null)
  const [edit, setEdit] = useState(false)
  const names = [...new Set(text.split(/[,\n]/).map(x => x.trim()).filter(Boolean))].slice(0, 40), met = meetings(rounds), narrow = screen.narrow
  const n = Math.max(2, Math.min(count, 10, Math.floor(names.length / 2))), again = groups.flatMap(pairs).filter(p => met[p]), all = names.length * (names.length - 1) / 2
  const seen = names.flatMap((a, i) => names.slice(i + 1).map(b => pair(a, b))).filter(p => met[p]).length, kept = rounds.some(r => JSON.stringify(r.groups) === JSON.stringify(groups))
  const mix = c => { if (names.length > 3) { setGroups(deal(names, c, met)); setHold(null) } }
  const tap = who => {
    if (!hold || hold === who) { setHold(hold ? null : who); return }
    setGroups(groups.map(g => g.map(x => x === who ? hold : x === hold ? who : x))); setHold(null)
  }
  const W = screen.width - (narrow ? 32 : 112), side = narrow ? 0 : 250, cols = narrow ? 2 : groups.length > 8 ? 5 : groups.length > 6 ? 4 : groups.length > 4 || groups.length === 3 ? 3 : 2, gap = narrow ? 8 : 18
  const most = Math.max(...groups.map(g => g.length), 1), D = Math.min((W - side - (narrow ? 0 : 50) - gap * (cols - 1)) / cols, narrow ? 200 : (screen.height - 190) / Math.ceil(groups.length / cols) - gap), row = Math.min(narrow ? 24 : 34, D * 0.76 / most)
  const Box = narrow ? Col : Row
  return (
    <Col w="fill" minH={screen.height} gap={narrow ? 20 : 30} pad={narrow ? [16, 20] : [56, 36]}>
      <Row w="fill" gap={14} wrap>
        <Text size={narrow ? 26 : 32} weight={700}>{names.length} {names.length === 1 ? 'person' : 'people'} in</Text><Stepper value={n} min={2} max={10} onChange={c => { setCount(c); mix(Math.min(c, Math.floor(names.length / 2))) }} /><Text size={narrow ? 26 : 32} weight={700}>groups</Text>
        {!narrow && <Space />}<Button onPress={() => setEdit(true)}>Names</Button><Button kind="primary" icon="shuffle" off={names.length < 4} onPress={() => mix(n)}>Mix</Button>
      </Row>
      <Box w="fill" gap={narrow ? 26 : 50} align="start">
        <Row w={narrow ? W : W - side - 50} gap={gap} wrap justify="center">
          {groups.map((g, i) => { const [bg, ink] = PAINT[i % 10]; return <Col key={i} w={D} h={D} radius={D / 2} bg={bg} align="center" justify="center" gap={0} motion="smooth">
            {g.map(x => { const old = g.some(y => y !== x && met[pair(x, y)]); return <Row key={x} w="hug" h={row} pad={[10, 0]} radius={row / 2} bg={hold === x ? ink : undefined} onPress={() => tap(x)} label={`Move ${x}`} hover={{ opacity: 0.75 }}><Text size={Math.max(12, Math.min(18, row * 0.58))} weight={600} color={hold === x ? bg : ink} underline={old} lines={1}>{x}</Text></Row> })}
          </Col> })}
        </Row>
        <Col w={narrow ? 'fill' : side} gap={18}>
          <Text size={17} weight={600} leading={1.4} color={hold ? 'text' : again.length ? 'bad' : 'good'}>{hold ? `Press the person to swap with ${hold}.` : again.length ? `${again.length} ${again.length === 1 ? 'pair has' : 'pairs have'} worked together before. They are underlined.` : 'Nobody here has worked together before.'}</Text>
          <Row w="fill" gap={8}><Input grow value={what} onChange={setWhat} placeholder="What for?" label="What the groups are for" /><Button off={kept || rounds.length > 11} onPress={() => { rounds.add({ what: what.trim() || 'Group work', day: today(), groups }); setWhat('') }}>{kept ? 'Kept' : 'Keep'}</Button></Row>
          <Col w="fill" gap={6}><Row w="fill" justify="between"><Text size={13} color="muted">Pairs who have met</Text><Text size={13} color="muted">{seen} of {all}</Text></Row><Progress value={all ? seen / all : 0} /></Col>
          {!rounds.length && <Text color="muted">Keep a round and the next mix will avoid the same pairs.</Text>}
          {[...rounds].sort((a, b) => b.day.localeCompare(a.day)).map(r => <Row key={r.id} w="fill" gap={8} borders="t" border="line" pad={[0, 8]}>
            <Col grow gap={2} onPress={() => setGroups(r.groups)} label={`Show the groups of ${r.what}`}><Text weight={600} lines={1}>{r.what}</Text><Text size={13} color="muted">{new Date(r.day).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' })}, {r.groups.length} groups</Text></Col>
            <Button kind="quiet" size="sm" icon="trash" label={`Forget ${r.what}`} onPress={() => rounds.remove(r.id)} /></Row>)}
        </Col>
      </Box>
      {edit && <Dialog title="Who is in the class" onClose={() => setEdit(false)} actions={<Button kind="primary" onPress={() => { setEdit(false); mix(n) }}>Mix them</Button>}><Input w="fill" lines={8} value={text} onChange={setText} label="Names, with commas between" /><Text size={13} color="muted">{names.length} name{names.length === 1 ? '' : 's'}, with commas between. Two with one name need an initial.</Text></Dialog>}
    </Col>
  )
}
