export const page = { title: 'Poule', icon: 'table', about: 'Everyone fences everyone, first to five', style: {
  dark: false, colors: { bg: '#fafafa', surface: '#ffffff', raised: '#ececec', line: '#1a1a1a', text: '#1a1a1a', muted: '#6b6b6b', accent: '#009246', onAccent: '#ffffff', bad: '#d1202f' },
  fonts: { body: 'mono', title: 'didone' }, sizes: { sm: 13, md: 14 }, radius: { control: 0, card: 0 } } }
const NAMES = ['Moreau', 'Szabo', 'Rossi', 'Whelan', 'Park', 'Lindahl']
const ORDER = [[0, 1], [3, 4], [1, 2], [5, 3], [2, 0], [4, 5], [1, 3], [0, 4], [2, 5], [3, 0], [4, 1], [5, 0], [2, 3], [5, 1], [4, 2]] // so that nobody fences twice running for long
const START = { '0-1': [5, 3], '3-4': [2, 5], '1-2': [4, 5], '3-5': [5, 1], '0-2': [5, 4], '4-5': [3, 5], '1-3': [5, 2], '0-4': [5, 0] }
const key = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`)

export default function Poule() {
  const [names, setNames] = useSaved('names', NAMES)
  const [bouts, setBouts] = useSaved('bouts', START)
  const [open, setOpen] = useState([2, 5])
  const small = screen.narrow, hits = (a, b) => { const s = bouts[key(a, b)]; return s && (a < b ? s[0] : s[1]) }, over = (a, b) => { const x = hits(a, b), y = hits(b, a); return x !== undefined && x !== y && Math.max(x, y) === 5 }
  const rows = names.map((name, i) => { let v = 0, m = 0, given = 0, got = 0; names.forEach((_, j) => { if (j !== i && over(i, j)) { m++; given += hits(i, j); got += hits(j, i); if (hits(i, j) > hits(j, i)) v++ } }); return { i, name, v, m, given, got, ratio: m ? v / m : 0, index: given - got } })
  const rank = [...rows].sort((a, b) => b.ratio - a.ratio || b.index - a.index || b.given - a.given), place = i => rank.findIndex(r => r.i === i) + 1
  const next = ORDER.filter(([a, b]) => !over(a, b)), [a, b] = open, cell = small ? 34 : 58, end = over(a, b)
  const hit = (x, y, d) => { const n = Math.max(0, Math.min(5, (hits(x, y) ?? 0) + d)), o = hits(y, x) ?? 0; if (n === 5 && o === 5) return; setBouts({ ...bouts, [key(x, y)]: x < y ? [n, o] : [o, n] }) }
  useKey('left', () => !end && hit(a, b, 1)); useKey('right', () => !end && hit(b, a, 1))
  const box = (kids, rest) => <Stack w={cell} h={cell} border="line" borders="rb" align="center" justify="center" {...rest}>{kids}</Stack>
  const sheet = (
    <Col w={small ? 'fill' : 'hug'} gap={0}>
      <Row gap={0} w="hug"><Text w={small ? 88 : 170} size="sm" color="muted">Poule 3</Text>{names.map((_, j) => <Text key={j} w={cell} align="center" size="sm" color="muted">{j + 1}</Text>)}{(small ? ['V', '±'] : ['V', 'TS', 'TR', 'Ind', 'Pl']).map(h => <Text key={h} w={small ? 30 : 52} align="center" size="sm" color="muted">{h}</Text>)}</Row>
      <Col gap={0} w="hug" border="line" borders="tl">
        {rows.map(r => (
          <Row key={r.i} gap={0} w="hug" h={cell}>
            <Row w={small ? 88 : 170} h="fill" pad={[small ? 6 : 12, 0]} gap={6} border="line" borders="rb">{!small && <Text color="muted" size="sm">{r.i + 1}</Text>}<Entry grow value={r.name} onChange={v => setNames(names.map((n, k) => (k === r.i ? v : n)))} label={`Fencer ${r.i + 1}`} size={small ? 13 : 16} weight={700} /></Row>
            {names.map((_, j) => { const mine = hits(r.i, j), won = over(r.i, j) && mine > hits(j, r.i), on = (r.i === a && j === b) || (r.i === b && j === a); return j === r.i ? <Fragment key={j}>{box(null, { bg: 'text' })}</Fragment>
              : <Fragment key={j}>{box(<Text size={small ? 14 : 20} weight={won ? 700 : 400} color={won ? 'accent' : 'text'}>{mine === undefined ? '' : won ? 'V' : mine}</Text>, { bg: on ? '#ffe9a8' : undefined, onPress: () => setOpen([r.i, j]), label: `${r.name} against ${names[j]}` })}</Fragment> })}
            {(small ? [r.v, r.index > 0 ? `+${r.index}` : r.index] : [r.v, r.given, r.got, r.index > 0 ? `+${r.index}` : r.index]).map((v, k) => <Text key={k} w={small ? 30 : 52} align="center" size={small ? 12 : 15}>{v}</Text>)}
            {!small && <Text w={52} align="center" font="title" size={26} weight={700}>{place(r.i)}</Text>}
          </Row>
        ))}
      </Col>
    </Col>
  )
  const lamp = (x, y, color, right) => { const n = hits(x, y) ?? 0, lit = end && n > (hits(y, x) ?? 0); return (
    <Col grow h={small ? 210 : 200} bg={lit ? color : 'surface'} pad={small ? 14 : 22} justify="between" align={right ? 'end' : 'start'} onPress={end ? undefined : () => hit(x, y, 1)} label={`A hit for ${names[x]}`}>
      <Text size={small ? 16 : 20} weight={700} lines={1} color={lit ? '#ffffff' : 'text'}>{names[x]}</Text>
      <Text font="title" size={small ? 104 : 116} weight={700} leading={0.9} color={lit ? '#ffffff' : color}>{n}</Text>
      <Text size="sm" color={lit ? '#ffffff' : 'muted'} onPress={() => hit(x, y, -1)} label={`One hit less for ${names[x]}`}>take one back</Text>
    </Col>) }
  const todo = next.filter(([x, y]) => key(x, y) !== key(a, b))[0]
  return (
    <Col w="fill" minH={screen.height} align="center" justify="center" gap={small ? 22 : 26} pad={small ? [10, 18] : 36}>
      <Row w={small ? 'fill' : 780} gap={0} border="line" borderW={2} align="stretch">{lamp(a, b, '#009246', false)}<Col w={2} bg="line" h="fill" />{lamp(b, a, '#d1202f', true)}</Row>
      <Row w={small ? 'fill' : 780} gap={10} wrap={small}><Text grow={!small} w={small ? '100%' : undefined}>{end ? `${names[hits(a, b) > hits(b, a) ? a : b]} wins. ${next.length ? `${next.length} bouts to go.` : `${rank[0].name} takes the poule.`}` : 'Tap a side for a hit. First to five.'}</Text>
        {todo && <Button kind={end ? 'primary' : 'outline'} onPress={() => setOpen(todo)}>{`${names[todo[0]]} and ${names[todo[1]]}`}</Button>}<Button kind="quiet" onPress={() => { setBouts({}); setOpen(ORDER[0]) }}>Clear sheet</Button></Row>
      {sheet}
    </Col>
  )
}
