export const page = { title: 'Last match', icon: 'flame', about: 'Take matches in turn; whoever takes the last one loses', style: {
  dark: false, colors: { bg: '#d9402b', surface: '#fbe9c8', raised: '#c23522', line: '#fbe9c8', text: '#fdf0d5', muted: '#ffd9bd', accent: '#fbe9c8', onAccent: '#5a150b' },
  fonts: { body: 'condensed', title: 'display' }, radius: { control: 3, card: 3 } } }
export const samples = { './games': [{ skill: 'Sharp', won: false }, { skill: 'Casual', won: true }, { skill: 'Sharp', won: false }] }

const LAYOUTS = { Pyramid: [1, 3, 5, 7], Box: [4, 4, 4, 4], Stairs: [2, 3, 4, 5, 6] }
const sum = r => r.reduce((a, n) => a + n, 0), xor = r => r.reduce((a, n) => a ^ n, 0)
// The winning way: leave an even balance of heaps, but once only single matches would remain, leave an odd number of them.
function answer(rows, skill) {
  const all = rows.flatMap((n, i) => Array.from({ length: n }, (_, k) => [i, k + 1])), good = all.filter(([i, k]) => { const r = rows.with(i, rows[i] - k); return r.every(n => n < 2) ? sum(r) % 2 === 1 : xor(r) === 0 })
  const from = good.length && (skill === 'Sharp' || Math.random() < 0.45) ? good : all.filter(([i, k]) => k < 4 && sum(rows) - k > 0)
  return (from.length ? from : all)[Math.floor(Math.random() * (from.length || all.length))]
}
const fresh = (layout, first) => ({ layout, rows: LAYOUTS[layout], turn: first, won: null, said: '' })

function Match({ x, y, h, w, state }) {
  if (state === 'gone') return <Fragment><Line x1={x} x2={x} y1={y + h * 0.42} y2={y + h * 0.58} stroke="#a92a19" strokeW={2} /></Fragment>
  const up = state === 'picked' ? -h * 0.09 : 0
  return (
    <Fragment>
      <Rect x={x - w / 2 + 3} y={y + h * 0.1 + up + 4} w={w} h={h * 0.88} fill="#8d2010" opacity={0.5} />
      <Rect x={x - w / 2} y={y + h * 0.1 + up} w={w} h={h * 0.88} fill={{ from: '#f8dfae', to: '#e0b877', angle: 90 }} /><Line x1={x + w * 0.2} x2={x + w * 0.2} y1={y + h * 0.3 + up} y2={y + h * 0.96 + up} stroke="#c79a58" strokeW={1} />
      <Rect x={x - w * 0.72} y={y + up} w={w * 1.44} h={h * 0.2} r={w * 0.7} fill={state === 'picked' ? { from: '#fff0b8', to: '#f6a92c' } : { from: '#5b2a1d', to: '#2b100a' }} motion="smooth" />
    </Fragment>
  )
}

export default function LastMatch() {
  const [g, setG] = useSaved('game', fresh('Pyramid', 'you'))
  const [skill, setSkill] = useSaved('skill', 'Casual')
  const [pick, setPick] = useState([-1, 0])
  const games = useRecords('./games')
  const { rows, turn, won } = g, full = LAYOUTS[g.layout], left = sum(rows), mine = games.filter(x => x.skill === skill)
  const take = (i, k, who) => {
    const r = rows.with(i, rows[i] - k), over = !sum(r)
    if (over) games.add({ skill, won: who !== 'you' })
    setG({ ...g, rows: r, turn: who === 'you' ? 'machine' : 'you', won: over ? who !== 'you' : null, said: who === 'machine' ? `It took ${k} from row ${i + 1}` : '' }); setPick([-1, 0])
  }
  useInterval(() => { const m = answer(rows, skill); take(m[0], m[1], 'machine') }, turn === 'machine' && left ? 900 : null)
  const start = (layout, first) => { setG(fresh(layout, first)); setPick([-1, 0]) }
  const small = screen.narrow, w = small ? screen.width : screen.width - 340, h = small ? 480 : screen.height, rh = h / full.length, most = Math.max(...full), gap = Math.min((w - 40) / most, small ? 50 : 92), mh = rh * 0.82, mw = Math.min(small ? 9 : 15, gap * 0.3)
  const xOf = (i, k) => w / 2 + (k - (full[i] - 1) / 2) * gap
  // Pressing a match picks it and all to its right in that row.
  const press = e => {
    if (turn !== 'you' || !left) return
    const i = Math.min(full.length - 1, Math.floor(e.y / rh)), k = Math.round((e.x - w / 2) / gap + (full[i] - 1) / 2)
    if (k < 0 || k >= rows[i]) { setPick([-1, 0]); return }
    const n = rows[i] - k; setPick(pick[0] === i && pick[1] === n ? [-1, 0] : [i, n])
  }
  useKey('enter', () => pick[1] && take(pick[0], pick[1], 'you'))
  const say = won === true ? 'It took the last. You win.' : won === false ? 'You took the last one.' : turn === 'machine' ? 'It is choosing' : pick[1] ? `Take ${pick[1]} from row ${pick[0] + 1}` : g.said || 'Pick from one row'
  const table = (
    <Draw w={w} h={h} label="Matches" cursor="pointer" onPress={press}>
      {full.map((n, i) => Array.from({ length: n }, (_, k) => <Match key={i + '.' + k} x={xOf(i, k)} y={i * rh + rh * 0.1} h={mh} w={mw} state={k >= rows[i] ? 'gone' : pick[0] === i && k >= rows[i] - pick[1] ? 'picked' : 'on'} />))}
    </Draw>
  )
  const label = ( // the front of a matchbox
    <Col w={small ? 'fill' : 300} h={small ? undefined : screen.height - 60} bg="#fbe9c8" radius={4} pad={small ? 14 : 22} gap={small ? 10 : 18} color="#5a150b" border="#5a150b" borderW={3}>
      {!small && <><Draw w={250} h={120}>{Array.from({ length: 13 }, (_, i) => { const a = Math.PI + i * Math.PI / 12; return <Path key={i} d={`M${125 + Math.cos(a - 0.06) * 44} ${116 + Math.sin(a - 0.06) * 44}L${125 + Math.cos(a) * 118} ${116 + Math.sin(a) * 112}L${125 + Math.cos(a + 0.06) * 44} ${116 + Math.sin(a + 0.06) * 44}Z`} fill={i % 2 ? '#d9402b' : '#f0a62e'} /> })}<Path d="M125 22C150 58 158 76 150 98C146 112 104 112 100 98C94 78 116 66 125 22Z" fill="#d9402b" /><Path d="M125 62C138 82 140 92 134 104C128 110 120 110 116 104C110 92 120 82 125 62Z" fill="#fbe9c8" /></Draw>
        <Text font="display" size={52} upper leading={1} align="center" w={250}>Last match</Text><Text size={17} align="center" leading={1.35} w={250}>Take any number from one row. The one who must take the last match loses.</Text><Space /></>}
      <Row w="fill"><Text font="display" size={small ? 24 : 30} grow leading={1.15} color="#b3261a">{say}</Text>{small && <Text font="display" size={24}>{left}</Text>}</Row>
      {won === null ? <Button wide size="lg" bg="#5a150b" color="#fbe9c8" border="#5a150b" off={!pick[1]} onPress={() => take(pick[0], pick[1], 'you')}>{pick[1] ? `Take ${pick[1]}` : 'Take'}</Button> : <Button wide size="lg" bg="#5a150b" color="#fbe9c8" border="#5a150b" onPress={() => start(g.layout, won ? 'machine' : 'you')}>Lay them out again</Button>}
      <Row w="fill" gap={6}>{Object.keys(LAYOUTS).map(l => <Col key={l} grow h={44} align="center" justify="center" border="#5a150b" borderW={l === g.layout ? 3 : 1} radius={3} onPress={() => start(l, 'you')} label={`Lay ${l}`}><Text size={17} weight={600}>{l}</Text></Col>)}</Row>
      <Row w="fill" gap={6}>{['Casual', 'Sharp'].map(l => <Col key={l} grow h={44} align="center" justify="center" radius={3} bg={l === skill ? '#d9402b' : undefined} color={l === skill ? '#fff3dc' : '#5a150b'} border="#d9402b" onPress={() => { setSkill(l); start(g.layout, 'you') }} label={`${l} rival`}><Text size={17} weight={600}>{l} rival</Text></Col>)}</Row>
      <Text size={17} w="fill" align="center">{mine.filter(x => x.won).length} of {mine.length} won against the {skill.toLowerCase()} rival</Text>
    </Col>
  )
  return small ? <Col w="fill" minH={screen.height} pad={[12, 14]} gap={6} bg={{ from: '#e34a33', to: '#c93623' }}><Row w="fill" justify="center"><Text font="display" upper size={34} leading={1.1}>Last match</Text></Row><Col w="fill" align="center">{table}</Col>{label}</Col>
    : <Row w="fill" h={screen.height} bg={{ from: '#e34a33', to: '#c93623' }} pad={[0, 0, 0, 30]}>{label}{table}</Row>
}
