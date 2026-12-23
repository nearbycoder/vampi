export const page = { title: 'Matchday text', icon: 'tv', about: 'Live scores and the table as it stands, page by page. Simulated matches', style: {
  dark: true, colors: { bg: '#000000', surface: '#0000c8', raised: '#1c1c1c', line: '#5a5a5a', text: '#ffffff', muted: '#a8a8a8', accent: '#ffff00', onAccent: '#000000', good: '#00ff66', warn: '#ffff00', bad: '#ff4040' },
  fonts: { body: 'terminal', title: 'terminal' }, sizes: { xs: 16, sm: 18, md: 22, lg: 26, xl: 32, title: 44, hero: 70 }, radius: { control: 0, card: 0 } } }
const CLUBS = [['Ashford T', 38, 19], ['Bramwell', 36, 14], ['Carrow City', 35, 11], ['Dunmoor', 33, 9], ['Eastgate U', 31, 6], ['Fenwick', 28, 4], ['Garston', 27, 1], ['Holme Rov', 24, -1], ['Ingleby', 22, -3], ['Kelbrook', 21, -4], ['Langton', 19, -8], ['Moorside', 17, -9], ['Norbury', 14, -17], ['Orwell', 11, -22]]
const GAMES = [[0, 4], [9, 1], [2, 13], [6, 3], [5, 10], [12, 7], [8, 11]], MEN = ['Reed', 'Okoye', 'Lund', 'Marsh', 'Silva', 'Hale', 'Novak', 'Price', 'Diallo', 'Webb'], rnd = n => { const x = Math.sin(n * 17.31 + 5) * 43758.5453; return x - Math.floor(x) }
// Each goal of the afternoon, known from the start and shown when its minute comes. Stronger clubs score more.
const GOALS = GAMES.flatMap(([h, a], g) => [0, 1].flatMap(side => Array.from({ length: Math.floor(rnd(g * 9 + side) * 2.6 + (side ? 0 : 0.4) + ((side ? CLUBS[a][1] - CLUBS[h][1] : CLUBS[h][1] - CLUBS[a][1]) > 6 ? 0.9 : 0)) }, (_, i) => ({ g, side, min: 1 + Math.floor(rnd(g * 31 + side * 7 + i * 3) * 90), who: MEN[Math.floor(rnd(g + side * 5 + i * 11) * 10)] })))).sort((a, b) => a.min - b.min)
const line = (l, w) => String(l).slice(0, w).padEnd(w, ' ')

export default function MatchdayText() {
  const n = screen.narrow
  const [min, setMin] = useState(58)
  const [no, setNo] = useState('302')
  const [typed, setTyped] = useState('')
  const [mine, setMine] = useSaved('club', 5)
  const [extra, setExtra] = useState([]) // goals somebody wished for
  const [run, setRun] = useState(true)
  useInterval(() => setMin(m => m >= 90 ? 90 : m + 1), run && min < 90 ? 2500 : null)
  const all = [...GOALS, ...extra], goals = all.filter(g => g.min <= min).sort((a, b) => a.min - b.min), score = g => [0, 1].map(s => goals.filter(x => x.g === g && x.side === s).length)
  const table = CLUBS.map(([name, pts, gd], i) => { const g = GAMES.findIndex(m => m.includes(i)), side = GAMES[g][0] === i ? 0 : 1, sc = score(g), d = sc[side] - sc[1 - side]; return { i, name, pts: pts + (d > 0 ? 3 : d === 0 ? 1 : 0), gd: gd + d, d } }).sort((a, b) => b.pts - a.pts || b.gd - a.gd)
  const press = k => { const t = (typed + k).slice(0, 3); if (t.length === 3) { if (/^30[1-9]$/.test(t)) setNo(t); else app.notify(`There is no page ${t}. Try 301, 302 or 303 to 309`); setTyped('') } else setTyped(t) }
  useKey(['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'], press); useKey('left', () => setNo(String(Math.max(301, +no - 1)))); useKey('right', () => setNo(String(Math.min(309, +no + 1))))
  const g = +no - 303, half = min < 45 ? `${min}'` : min === 45 ? 'HT' : min >= 90 ? 'FT' : `${min}'`, last = goals.at(-1), big = n ? 21 : 27, T = ({ children, color, w, right }) => <Text size={big} color={color} w={w} leading={1.15} lines={1} align={right ? 'end' : undefined}>{children}</Text>
  const wish = side => setExtra([...extra, { g, side, min, who: 'You' }])
  const row = (k, kids, on, bg, label) => <Row key={k} w="fill" minH={n ? 40 : 35} gap={n ? 8 : 16} pad={[8, 0]} bg={bg} onPress={on} label={label} hover={{ bg: 'raised' }}>{kids}</Row>
  return (
    <Row w="fill" minH={screen.height} justify="center" align={n ? 'start' : 'center'} pad={n ? 8 : 24}>
      <Col w={n ? '100%' : 860} gap={n ? 8 : 10}>
        <Row w="fill" gap={14}><T>P{typed ? typed.padEnd(3, '-') : no}</T><T color="good">WEIRTEXT</T><Space /><T>{half}</T><T color="accent">{String(15 + Math.floor((min + (min > 45 ? 15 : 0)) / 60)).padStart(2, '0')}:{String((min + (min > 45 ? 15 : 0)) % 60).padStart(2, '0')}</T></Row>
        <Row w="fill" bg="surface" pad={[14, 6]}><Text size={n ? 42 : 64} leading={1} color="accent" grow lines={1}>{no === '301' ? 'TABLE NOW' : no === '302' ? 'SCORES' : 'MATCH'}</Text><Draw w={n ? 60 : 100} h={n ? 40 : 60} label="Ball">{({ w, h }) => Array.from({ length: 24 }, (_, i) => { const x = i % 6, y = Math.floor(i / 6), on = '011110111111111111011110'[i] === '1'; return on && <Rect key={i} x={x * w / 6} y={y * h / 4} w={w / 6 + 0.5} h={h / 4 + 0.5} fill={(x + y) % 3 ? 'text' : '#00d8ff'} /> })}</Draw></Row>
        {no === '302' && <Col w="fill" gap={n ? 0 : 2}>{GAMES.map(([h, a], i) => { const s = score(i), now5 = goals.some(x => x.g === i && min - x.min < 4); return row(i, <><Row grow justify="end"><T color={h === mine ? 'accent' : 'text'}>{CLUBS[h][0]}</T></Row><Row w={n ? 58 : 84} justify="center" bg={now5 ? 'good' : undefined}><T color={now5 ? 'bg' : '#00d8ff'}>{s[0]}-{s[1]}</T></Row><Row grow><T color={a === mine ? 'accent' : 'text'}>{CLUBS[a][0]}</T></Row><T color="#ff80ff" w={42} right>{303 + i}</T></>, () => setNo(String(303 + i)), undefined, `${CLUBS[h][0]} ${s[0]}, ${CLUBS[a][0]} ${s[1]}`) })}
          <Row w="fill" pad={[8, 14]} gap={10} wrap><T color="good">LAST</T><T>{last ? `${last.min}' ${last.who}, ${CLUBS[GAMES[last.g][last.side]][0]}` : 'No goals yet'}</T></Row></Col>}
        {no === '301' && <Col w="fill" gap={0}><Row w="fill" pad={[8, 0]} gap={16}><T color="#00d8ff">{line('  CLUB', 12)}</T><Space />{!n && <T color="#00d8ff" w={210}>TODAY MOVED IT</T>}<T color="#00d8ff" w={50} right>GD</T><T color="#00d8ff" w={50} right>PTS</T></Row>
          {table.map((t, k) => { const up = t.i - k; return <Col key={t.i} w="fill" border={k === 0 || k === 10 ? '#ff80ff' : 'line/0'} borders="b" borderW={2}>{row(t.i, <><T w={30} right color="#00d8ff">{k + 1}</T><Row grow><T color={t.i === mine ? 'accent' : 'text'}>{t.name}</T></Row>{!n && <Draw w={210} h={20} label={up > 0 ? `up ${up}` : up < 0 ? `down ${-up}` : 'same place'}><Line x1={105} x2={105} y1={0} y2={20} stroke="line" strokeW={2} /><Rect x={up >= 0 ? 105 : 105 + up * 25} y={4} w={Math.abs(up) * 25} h={12} fill={up > 0 ? 'good' : 'bad'} /></Draw>}{n && <T color={up > 0 ? 'good' : up < 0 ? 'bad' : 'muted'}>{up > 0 ? `+${up}` : up || '='}</T>}<T w={50} right color="muted">{t.gd > 0 ? '+' : ''}{t.gd}</T><T w={50} right>{t.pts}</T></>, () => setMine(t.i), t.i === mine ? 'raised' : undefined, `Follow ${t.name}`)}</Col> })}</Col>}
        {g >= 0 && <Col w="fill" gap={14} pad={[8, 10]}>
          {[0, 1].map(s => <Row key={s} w="fill" gap={14}><Text size={n ? 36 : 54} leading={1} grow lines={1} color={GAMES[g][s] === mine ? 'accent' : 'text'}>{CLUBS[GAMES[g][s]][0]}</Text><Text size={n ? 44 : 64} leading={1} color="#00d8ff">{score(g)[s]}</Text></Row>)}
          <Draw w="fill" h={64} label="Goals over ninety minutes">{({ w }) => { const X = m => 6 + m / 90 * (w - 40); return <><Rect x={X(0)} y={28} w={X(90) - X(0)} h={8} fill="raised" /><Rect x={X(0)} y={28} w={X(min) - X(0)} h={8} fill="text" /><Rect x={X(45) - 2} y={22} w={4} h={20} fill="muted" />{goals.filter(x => x.g === g).map((x, i) => <Fragment key={i}><Rect x={X(x.min) - 5} y={x.side ? 38 : 14} w={10} h={12} fill={x.side ? '#ff80ff' : 'good'} /></Fragment>)}</> }}</Draw>
          {goals.filter(x => x.g === g).map((x, i) => <Row key={i} gap={16}><T w={50} right color="#00d8ff">{x.min}'</T><T color={x.side ? '#ff80ff' : 'good'}>{x.who}, {CLUBS[GAMES[g][x.side]][0]}</T></Row>)}
          {!goals.some(x => x.g === g) && <T color="muted">No goals so far.</T>}
          <T color="muted">What if they scored now?</T><Row w="fill" gap={8} wrap>{[0, 1].map(s => <Row key={s} h={44} pad={[14, 0]} bg={s ? '#ff80ff' : 'good'} onPress={() => wish(s)} label={`A goal for ${CLUBS[GAMES[g][s]][0]}`}><T color="bg">+1 {CLUBS[GAMES[g][s]][0]}</T></Row>)}{extra.some(x => x.g === g) && <Row h={44} pad={[14, 0]} border="line" onPress={() => setExtra(extra.filter(x => x.g !== g))} label="Take the wished goals back"><T>Take back</T></Row>}</Row></Col>}
        <Row w="fill" gap={n ? 6 : 12} wrap>{[['302', 'Scores', 'bad'], ['301', 'Table', 'good'], [String(303 + GAMES.findIndex(m => m.includes(mine))), 'My club', 'accent']].map(([p, w, ink]) => <Row key={w} h={44} pad={[10, 0]} onPress={() => setNo(p)} label={w} border={no === p ? ink : 'line/0'} borders="b" borderW={3}><T color={ink}>{w}</T></Row>)}<Row h={44} pad={[10, 0]} onPress={() => min >= 90 ? setMin(0) : setRun(!run)} label="Clock"><T color="#00d8ff">{min >= 90 ? 'Again' : run ? 'Hold' : 'Go on'}</T></Row></Row>
      </Col>
    </Row>
  )
}
