export const page = { title: 'Orchestra seats', icon: 'music', about: 'Who sits where tonight, and who is missing for each piece. Sample orchestra', style: {
  dark: false, colors: { bg: '#f3ede2', surface: '#fbf8f1', raised: '#e6dccb', line: '#cbbda5', text: '#2a1b1a', muted: '#75635a', accent: '#7d1f2b', onAccent: '#fbf3e6', good: '#4b6b3a', warn: '#a35f00', bad: '#b8301f' },
  fonts: { body: 'serif', title: 'didone' }, sizes: { xs: 12, sm: 14, md: 16, lg: 18, xl: 24, title: 34, hero: 60 }, radius: { control: 2, card: 2 } } }
// Section, ink, players on the list, from and to in degrees across the platform (0 is right), the rows it sits in.
const SECTIONS = [['First violins', '#7d1f2b', 14, 180, 128, [1, 2, 3]], ['Second violins', '#b0524a', 12, 126, 97, [1, 2, 3]], ['Violas', '#c98a4b', 10, 94, 62, [1, 2, 3]], ['Cellos', '#8a5a34', 8, 59, 26, [1, 2, 3]], ['Basses', '#4f3626', 6, 22, 0, [1, 2, 3]], ['Flutes', '#5d8a86', 3, 122, 104, [4]], ['Oboes', '#46706c', 3, 86, 68, [4]], ['Clarinets', '#6c7fa3', 3, 122, 104, [5]], ['Bassoons', '#4b5f86', 3, 86, 68, [5]], ['Horns', '#c7a02d', 4, 160, 132, [5]], ['Trumpets', '#d4b34a', 3, 58, 42, [5]], ['Trombones', '#a07f1f', 3, 36, 20, [5]], ['Timpani, drums', '#3a3432', 3, 106, 84, [6]]]
const PIECES = { 'Overture': [12, 10, 8, 6, 4, 2, 2, 2, 2, 2, 2, 0, 1], 'Violin concerto': [10, 8, 6, 6, 4, 2, 2, 2, 2, 4, 2, 0, 1], 'Symphony': [14, 12, 10, 8, 6, 3, 2, 2, 3, 4, 2, 3, 2] }
const NAMES = ['Adler', 'Bianchi', 'Cohen', 'Dietz', 'Egan', 'Fabre', 'Gruber', 'Hayashi', 'Ivanova', 'Jansen', 'Keller', 'Lopez', 'Maier', 'Nagy', 'Olsen', 'Petit', 'Quinn', 'Rossi', 'Sato', 'Tamm', 'Ueda', 'Vogel', 'Weiss', 'Yilmaz', 'Zeman']
const PLAYERS = SECTIONS.flatMap(([, , many, from, to, rows], s) => { const left = [...rows]; let made = 0; return left.flatMap((row, k) => { const all = rows.reduce((a, r) => a + r + 1.4, 0), here = k === rows.length - 1 ? many - made : Math.round(many * (row + 1.4) / all); const list = Array.from({ length: here }, (_, i) => ({ id: `${s}-${made + i}`, s, n: made + i, row, a: here === 1 ? (from + to) / 2 : from + (to - from) * (i + 0.5) / here, name: NAMES[(s * 7 + (made + i) * 3) % 25] })); made += here; return list }) })
const SUBS = ['Moreno, violin', 'Lindgren, viola', 'Ferro, horn', 'Aoki, bassoon', 'Brandt, cello'], STATE = { away: 'Away', late: 'Late', sub: 'Played by a substitute' }

export default function OrchestraSeats() {
  const n = screen.narrow
  const [piece, setPiece] = useState('Symphony')
  const [state, setState] = useSaved('state', { '0-9': 'away', '1-4': 'late', '2-7': 'away', '8-2': 'away', '9-3': 'sub' })
  const [pick, setPick] = useState('8-2')
  const [sub, setSub] = useSaved('subs', { '9-3': SUBS[2] })
  const need = PIECES[piece], plays = p => p.n < need[p.s], hole = p => plays(p) && (state[p.id] === 'away' || state[p.id] === 'late'), p = PLAYERS.find(q => q.id === pick), holes = PLAYERS.filter(hole), called = PLAYERS.filter(plays), free = SUBS.filter(x => !Object.values(sub).includes(x))
  const mark = v => { const s = { ...state }, u = { ...sub }; delete u[pick]; if (v) s[pick] = v; else delete s[pick]; setState(s); setSub(u) }
  const seat = who => { setState({ ...state, [pick]: 'sub' }); setSub({ ...sub, [pick]: who }) }
  const hall = ({ w, h }) => {
    const cx = w / 2, cy = h - (n ? 30 : 56), R = Math.min(w / 2 - 8, cy - 10), rad = k => R * (0.2 + k * 0.132), z = R * 0.047, xy = q => [cx + Math.cos(q.a * Math.PI / 180) * rad(q.row), cy - Math.sin(q.a * Math.PI / 180) * rad(q.row)]
    return (<>
      <Path d={`M${cx - R} ${cy + 16}V${cy}A${R} ${R} 0 0 1 ${cx + R} ${cy}V${cy + 16}Z`} fill="surface" stroke="line" strokeW={1.5} />
      {[3.55, 4.5, 5.5].map(k => <Arc key={k} cx={cx} cy={cy} r={rad(k)} from={-180} to={0} stroke="raised" strokeW={2} cap="butt" />)}
      <Rect x={cx - z * 1.6} y={cy - z * 1.4} w={z * 3.2} h={z * 2.8} r={3} fill="text" /><Label x={cx} y={cy + z * 1.4 + 15} anchor="center" size={13} italic color="muted">Conductor</Label>
      {PLAYERS.map(q => { const [x, y] = xy(q), on = plays(q), bad = hole(q), late = state[q.id] === 'late', chosen = q.id === pick; return (
        <Fragment key={q.id}>{chosen && <Circle cx={x} cy={y} r={z + 5} stroke="text" strokeW={2} />}<Circle cx={x} cy={y} r={on ? z : z * 0.5} fill={!on ? 'line' : bad ? 'surface' : SECTIONS[q.s][1]} stroke={bad ? 'bad' : SECTIONS[q.s][1]} strokeW={bad ? 3 : 0} dash={bad && late ? [3, 4] : undefined} motion="smooth" />
          {state[q.id] === 'sub' && on && <Circle cx={x} cy={y} r={z * 0.38} fill="surface" />}<Circle cx={x} cy={y} r={z + 4} fill="#ffffff" opacity={0.01} onPress={() => setPick(q.id)} /></Fragment>) })}
    </>)
  }
  return (
    <Row w="fill" minH={screen.height} wrap={n} justify="center" align={n ? 'start' : 'center'} gap={n ? 18 : 44} pad={n ? 12 : [36, 26]}>
      <Col grow={!n} w={n ? '100%' : undefined} gap={n ? 8 : 14}>
        <Col gap={2} align="center" w="fill"><Text font="didone" size={n ? 32 : 46} leading={1.1} align="center">{piece}</Text><Text size="lg" color={holes.length ? 'bad' : 'muted'} align="center">{holes.length ? `${holes.length} of ${called.length} chairs are empty` : `All ${called.length} chairs are filled`}</Text></Col>
        <Draw w="fill" h={n ? 240 : Math.min(480, screen.height - 250)} label="The platform. Press a chair">{hall}</Draw>
        <Row w="fill" justify="center"><Choice value={piece} options={Object.keys(PIECES).map(k => ({ value: k, label: n ? k.split(' ').at(-1) : k }))} onChange={setPiece} /></Row>
        {!n && <Row w="fill" gap={22} justify="center"><Text size="sm" color="muted">Small dots do not play in this piece</Text><Text size="sm" color="muted">A white eye is a substitute</Text><Text size="sm" color="muted">A dashed ring is late</Text></Row>}
      </Col>
      <Col w={n ? '100%' : 360} gap={20}>
        <Col w="fill" gap={10} border="text" borders="tb" pad={[0, 16]}>
          <Row w="fill"><Col grow gap={0}><Text font="didone" size={28} leading={1.15}>{state[pick] === 'sub' ? sub[pick] ?? p.name : p.name}</Text><Text color="muted">{SECTIONS[p.s][0]}, chair {p.n + 1}{plays(p) ? '' : ', free in this piece'}</Text></Col><Text color={state[pick] && state[pick] !== 'sub' ? 'bad' : 'muted'}>{state[pick] === 'sub' ? `for ${p.name}` : STATE[state[pick]] ?? 'Here'}</Text></Row>
          <Row gap={6} wrap>{[['', 'Here'], ['late', 'Late'], ['away', 'Away']].map(([v, w]) => <Button key={w} size="sm" kind={(state[pick] ?? '') === v ? 'primary' : 'outline'} onPress={() => mark(v)}>{w}</Button>)}</Row>
          {(state[pick] === 'away' || state[pick] === 'late') && <Row gap={6} wrap>{free.length ? free.map(x => <Button key={x} size="sm" kind="plain" icon="phone" onPress={() => seat(x)}>{x}</Button>) : <Text size="sm" color="muted">Everyone on the substitutes' list is playing.</Text>}</Row>}
        </Col>
        <Col w="fill" gap={n ? 4 : 1}>{SECTIONS.map(([name, ink, many], s) => { const miss = PLAYERS.filter(q => q.s === s && hole(q)).length; return (
          <Row key={name} w="fill" h={27} gap={10} onPress={() => setPick(PLAYERS.find(q => q.s === s && hole(q))?.id ?? `${s}-0`)} label={`${name}, ${need[s] - miss} of ${need[s]}`}><Text w={116} size="sm" lines={1}>{name}</Text>
            <Row grow gap={2}>{Array.from({ length: many }, (_, i) => <Col key={i} w={11} h={11} radius={6} bg={i >= need[s] ? 'raised' : hole({ id: `${s}-${i}`, n: i, s }) ? 'surface' : ink} border={i < need[s] && hole({ id: `${s}-${i}`, n: i, s }) ? 'bad' : 'line/0'} borderW={2} />)}</Row><Text size="sm" color={miss ? 'bad' : 'muted'}>{need[s] ? `${need[s] - miss} / ${need[s]}` : '–'}</Text></Row>) })}</Col>
      </Col>
    </Row>
  )
}
