export const page = { title: 'Outline', icon: 'list', about: 'A structure you can fold, lift and nest' }
export const samples = { './lines': [
  [0, 'Why the towns kept their clocks'], [1, 'Before railway time, noon was local'], [2, 'Bristol ran ten minutes behind London'], [2, 'Nobody minded: nothing went fast enough to notice'], [1, 'The timetable makes the difference visible'], [2, 'Two minute hands on one dial'], [3, 'Find a photograph of the Exchange clock'],
  [0, 'Who objected'], [1, 'Churches, on principle'], [1, 'Courts, on a technicality'], [2, 'Curtis v. March, 1858: ten o’clock means ten here'], [0, 'What was lost, if anything'], [1, 'A noon you could check by looking up'],
].map(([deep, text], i) => ({ deep, text, place: i + 1, shut: false })) }
const ROMAN = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]
const roman = n => ROMAN.reduce((s, [v, r]) => { while (n >= v) { s += r; n -= v } return s }, '')
const mark = (deep, n) => [roman(n), String.fromCharCode(64 + (n - 1) % 26 + 1), String(n), String.fromCharCode(96 + (n - 1) % 26 + 1)][deep % 4] + (deep % 4 === 3 ? ')' : '.')
const SIZE = [26, 18, 15, 14]

export default function Outline() {
  const lines = useRecords('./lines').by('place')
  const [on, setOn] = useState(null)
  const end = i => { let j = i + 1; while (j < lines.length && lines[j].deep > lines[i].deep) j++; return j }
  const counts = [], shown = []
  let hide = 99
  lines.forEach((l, i) => {
    counts.length = l.deep + 1; counts[l.deep] = (counts[l.deep] ?? 0) + 1
    if (l.deep > hide) return
    hide = l.shut ? l.deep : 99
    shown.push({ ...l, i, no: mark(l.deep, counts[l.deep]), under: end(i) - i - 1 })
  })
  const at = lines.findIndex(l => l.id === on), line = lines[at]
  const number = l => l.forEach((x, i) => { if (x.place !== i + 1) lines.put(x.id, { place: i + 1 }) })
  // A line moves with everything under it.
  const shift = by => {
    const to = end(at), block = lines.slice(at, to), rest = [...lines.slice(0, at), ...lines.slice(to)]
    let j = by < 0 ? at - 1 : at
    if (by < 0) { while (j > 0 && rest[j].deep > line.deep) j--; if (j < 0) return } else { if (j >= rest.length) return; j++; while (j < rest.length && rest[j].deep > line.deep) j++ }
    number(rest.toSpliced(j, 0, ...block))
  }
  const nest = by => { if (by > 0 && (at < 1 || line.deep > lines[at - 1].deep)) return; if (line.deep + by < 0 || line.deep + by > 6) return; lines.slice(at, end(at)).forEach(l => lines.put(l.id, { deep: l.deep + by })) }
  const add = () => { const a = at < 0 ? lines.length - 1 : at, p = lines[a]; if (p && !p.text) return setOn(p.id); const next = lines[a + 1]?.place ?? (p?.place ?? 0) + 1; setOn(lines.add({ text: '', deep: p?.deep ?? 0, place: ((p?.place ?? 0) + next) / 2, shut: false })) }
  const remove = () => { lines.slice(at, end(at)).forEach(l => lines.remove(l.id)); setOn(lines[at - 1]?.id ?? null) }
  const top = lines.filter(l => !l.deep).length, step = screen.narrow ? 18 : 34
  return (
    <Page maxW={860} pad={screen.narrow ? [16, 22, 100, 16] : [32, 52, 120, 32]} gap={18}>
      <Row w="fill" gap={8}>
        <Text grow color="muted">{top} {top === 1 ? 'part' : 'parts'}, {lines.length} {lines.length === 1 ? 'line' : 'lines'}</Text>
        <Button kind="quiet" onPress={() => { const any = lines.some(l => l.shut); lines.forEach((l, i) => lines.put(l.id, { shut: !any && end(i) > i + 1 && !l.deep })) }}>{lines.some(l => l.shut) ? 'Unfold all' : 'Fold to parts'}</Button>
        <Button kind="quiet" icon="copy" label="Copy as text" onPress={() => app.copy(lines.map(l => '  '.repeat(l.deep) + '- ' + l.text).join('\n'))} />
      </Row>
      <Col w="fill" gap={0}>
        {shown.map(l => {
          const size = SIZE[Math.min(3, l.deep)], ink = l.deep > 2 ? 'muted' : 'text'
          return (
            <Row key={l.id} w="fill" align="stretch" gap={0} pad={[0, l.deep ? 0 : 14, 0, 0]} motion="smooth">
              {Array.from({ length: l.deep }, (_, d) => <Col key={d} w={step} pad={[0, 0, 0, 9]} align="start"><Col w={1} h="fill" bg="line" /></Col>)}
              <Row grow gap={10} align="start" pad={[8, l.deep ? 6 : 8]} radius="control" bg={l.id === on ? 'raised' : undefined} onPress={() => setOn(l.id)} label={l.text}>
                <Text minW={l.deep ? 24 : 44} size={size} color="accent" weight={l.deep ? 500 : 600} leading={1.4}>{l.no}</Text>
                {l.id === on ? <Entry grow focus size={size} weight={l.deep ? 400 : 600} value={l.text} onChange={text => lines.put(l.id, { text })} onEnter={add} label="Line" placeholder="A point" /> : <Text grow size={size} weight={l.deep ? 400 : 600} color={l.text ? ink : 'muted'} leading={1.4}>{l.text || 'A point'}</Text>}
                {l.under > 0 && <Row h={26} gap={4} onPress={() => lines.put(l.id, { shut: !l.shut })} label={l.shut ? 'Unfold' : 'Fold'}>{l.shut && <Text size={13} color="muted">{l.under}</Text>}<Icon name={l.shut ? 'chevron-right' : 'chevron-down'} size={16} color="muted" /></Row>}
              </Row>
            </Row>)
        })}
        {!lines.length && <Empty icon="list" title="A blank page">Start with the largest thing you want to say. Everything else goes under it.</Empty>}
      </Col>
      <Layer place="bottom">
        <Row w="hug" pad={6} gap={2} bg="raised" border="line" radius={14} shadow="pop"><Button kind="primary" icon="plus" onPress={add}>Line</Button>
          {line && [['arrow-left', 'Out', () => nest(-1)], ['arrow-right', 'In', () => nest(1)], ['arrow-up', 'Up', () => shift(-1)], ['arrow-down', 'Down', () => shift(1)], ['trash', 'Remove', remove]].map(([icon, label, f]) => <Button key={label} kind="quiet" icon={icon} label={label} tip={label} onPress={f} />)}</Row>
      </Layer>
    </Page>
  )
}
