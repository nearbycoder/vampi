export const page = { title: 'Slip box', icon: 'git-merge', about: 'Numbered slips that branch as you think', style: {
  dark: false, colors: { bg: '#cbd3b8', surface: '#fcfbf3', raised: '#b9c3a3', line: '#93a07b', text: '#22261b', muted: '#56604a', accent: '#b2371f', onAccent: '#fcfbf3' },
  fonts: { body: 'slab', title: 'type' }, radius: { control: 2, card: 1 } } }
export const samples = { './slips': [
  ['1', 'A habit is a decision you no longer have to make.'], ['1a', 'So the cost of a habit is paid once, at the start, when it is still a decision.'], ['1a1', 'This may be why a move to a new house is a good moment: every decision is open again anyway.'], ['1a2', 'Counter: people carry their old kitchens with them.'],
  ['1b', 'Rituals look like habits but are done to be noticed.'], ['1b1', 'A ritual done without noticing has become a habit. The reverse is rarer.'], ['2', 'Tools teach. A pencil teaches that everything can be rubbed out.'], ['2a', 'What does a slip box teach? That a thought is allowed to be small.'], ['2b', 'And a phone: that everything can wait for you, except you.'], ['3', 'Boredom as a sense organ: it tells you where you are not looking.'],
].map(([no, text]) => ({ no, text })) }
const parts = no => no.match(/\d+|[a-z]+/g) ?? []
const parentOf = no => parts(no).slice(0, -1).join('')
const rank = no => parts(no).map(p => /\d/.test(p) ? p.padStart(4, '0') : p.padStart(3, ' ')).join('')
// 1, 1a, 1a1, 1a1a: figures and letters take turns.
const childNo = (no, n) => no + (!no || /[a-z]$/.test(no) ? n + 1 : n < 26 ? String.fromCharCode(97 + n) : 'z' + String.fromCharCode(97 + n % 26))

function Slip({ s, on, path, kids, onPress, onText, onRemove }) {
  return (
    <Stack w="fill" bg="surface" shadow={{ y: on ? 7 : 2, blur: on ? 14 : 3, color: '#22261b44' }} motion="smooth" onPress={onPress} label={`Slip ${s.no}`}>
      <Col w="fill" pad={[16, 12]} gap={7} minH={110}>
        <Row w="fill"><Text grow font="type" size={on ? 24 : 19} weight={700} color="accent">{s.no}</Text>{on && !kids && <Icon name="trash" size={16} color="muted" label="Remove slip" onPress={onRemove} />}{kids > 0 && <Text size={13} color="muted">{kids} behind</Text>}</Row>
        {on ? <Entry lines={Math.max(4, Math.ceil(s.text.length / 27) + 1)} size={17} value={s.text} onChange={onText} label={`Slip ${s.no}, text`} placeholder="One thought. If there are two, take two slips." /> : <Text size={16} leading={1.45} color={s.text ? 'text' : 'muted'}>{s.text || 'Blank'}</Text>}
      </Col>
      {path && <Col x={0} y={0} w={5} h={34} bg="accent" />}
    </Stack>
  )
}
export default function SlipBox() {
  const slips = useRecords('./slips')
  const [at, setAt] = useSaved('at', '1a')
  const all = slips.map(s => [rank(s.no), s]).sort((a, b) => a[0] < b[0] ? -1 : 1).map(x => x[1]), behind = new Map()
  for (const s of all) { const p = parentOf(s.no); behind.set(p, [...(behind.get(p) ?? []), s]) }
  const under = no => behind.get(no) ?? []
  const here = all.find(s => s.no === at)?.no ?? all[0]?.no ?? '', way = parts(here).map((_, i, p) => p.slice(0, i + 1).join(''))
  const add = no => {
    const l = under(no), blank = l.find(s => !s.text)
    if (blank) return setAt(blank.no)
    let n = l.length
    while (slips.some(s => s.no === childNo(no, n))) n++
    slips.add({ no: childNo(no, n), text: '' }); setAt(childNo(no, n))
  }
  const columns = ['', ...way], w = screen.narrow ? screen.width - 60 : 290
  const go = no => no && setAt(no), row = under(parentOf(here)), i = row.findIndex(s => s.no === here)
  useKey('up', () => go(row[i - 1]?.no)); useKey('down', () => go(row[i + 1]?.no)); useKey('left', () => go(parentOf(here))); useKey('right', () => go(under(here)[0]?.no))
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Row w="fill" pad={screen.narrow ? [18, 16] : [40, 26, 18, 40]} gap={14} wrap>
        <Text grow minW={180} font="type" size={screen.narrow ? 26 : 34} weight={700}>{all.length} slips</Text>
        <Row gap={6}>{way.map(no => <Row key={no} h={36} pad={[10, 0]} onPress={() => setAt(no)} label={`Back to ${no}`}><Text font="type" size={17} color={no === here ? 'accent' : 'muted'} weight={no === here ? 700 : 400}>{no}</Text></Row>)}</Row>
        <Button kind="outline" icon="plus" onPress={() => add('')}>A new line of thought</Button>
      </Row>
      <Scroll dir="x" w="fill" gap={screen.narrow ? 20 : 34} pad={screen.narrow ? [18, 8, 40, 18] : [14, 40, 60, 40]} align="start">
        {columns.map((no, c) => {
          const l = under(no)
          return (
            <Col key={no || 'top'} w={w} gap={12} enter="fade">
              <Row w="fill" h={26} border="line" borders="b"><Text size={14} color="muted">{no ? `Behind ${no}` : 'First slips'}</Text></Row>
              {l.map(s => <Slip key={s.id} s={s} on={s.no === here} path={way.includes(s.no)} kids={under(s.no).length} onPress={() => setAt(s.no)} onText={text => slips.put(s.id, { text })} onRemove={() => { slips.remove(s.id); setAt(no) }} />)}
              {!!no && c === columns.length - 1 && <Button kind={l.length ? 'quiet' : 'plain'} color="text" icon="plus" onPress={() => add(no)}>{l.length ? 'Another branch' : `Continue from ${no}`}</Button>}
              {!no && !l.length && <Text size={17} color="muted">An empty box. The first slip is number 1.</Text>}
            </Col>)
        })}
      </Scroll>
    </Col>
  )
}
