export const page = { title: 'Lacquer rings', icon: 'layers', about: 'Move a nest of rings, never large on small', style: {
  dark: false, colors: { bg: '#d93a1e', surface: '#e34a2d', raised: '#c12e14', line: '#8f1d0a', text: '#fff1dc', muted: '#ffd3bd', accent: '#160f0d', onAccent: '#f2c879' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 40, card: 0 } } }
export const samples = { './nests': [{ n: 3, moves: 7 }, { n: 4, moves: 19 }, { n: 5, moves: 37 }] }

const nest = n => ({ n, posts: [Array.from({ length: n }, (_, i) => n - i), [], []], moves: 0, back: [] })
// The next right move from any position: the largest ring out of place goes first, once the smaller ones are out of its way.
function next(posts, n, goal = 2) {
  let to = goal, move = null
  for (let r = n; r > 0; r--) { const at = posts.findIndex(p => p.includes(r)); if (at !== to) { move = [at, to]; to = 3 - at - to } }
  return move
}

export default function LacquerRings() {
  const [g, setG] = useSaved('nest', nest(4))
  const [held, setHeld] = useState(-1)
  const [no, setNo] = useState(false)
  const nests = useRecords('./nests')
  const { n, posts, moves } = g, won = posts[2].length === n, least = 2 ** n - 1, best = nests.filter(r => r.n === n).map(r => r.moves)
  const move = (a, b) => {
    const ring = posts[a].at(-1), p = posts.map((l, k) => k === a ? l.slice(0, -1) : k === b ? [...l, ring] : l)
    if (p[2].length === n) nests.add({ n, moves: moves + 1 })
    setG({ ...g, posts: p, moves: moves + 1, back: [...g.back, [a, b]].slice(-200) }); setHeld(-1); setNo(false)
  }
  const press = k => {
    if (won) return
    if (held < 0) { if (posts[k].length) setHeld(k); setNo(false); return }
    if (held === k) { setHeld(-1); return }
    if (posts[k].length && posts[k].at(-1) < posts[held].at(-1)) { setNo(true); setHeld(-1); return }
    move(held, k)
  }
  const undo = () => { const l = g.back.at(-1); if (!l) return; const [a, b] = l; setG({ ...g, posts: posts.map((p, k) => k === b ? p.slice(0, -1) : k === a ? [...p, posts[b].at(-1)] : p), moves: moves - 1, back: g.back.slice(0, -1) }); setHeld(-1) }
  for (const k of [0, 1, 2]) useKey(String(k + 1), () => press(k))
  useKey('z', undo)
  const start = k => { setG(nest(k)); setHeld(-1); setNo(false) }
  const small = screen.narrow, W = screen.width, H = small ? 460 : screen.height - 270, R = small ? Math.min(W / 4 - 6, 112) : Math.min(W / 6 - 22, H / 2 - 16)
  const spots = small ? [[W * 0.26, R + 14], [W * 0.74, R + 14], [W * 0.5, R * 3 + 26]] : [0, 1, 2].map(k => [W * (k * 2 + 1) / 6, H / 2])
  const board = (
    <Draw w={W} h={H} label="Three posts" cursor="pointer" onPress={e => { const d = spots.map(([x, y]) => (x - e.x) ** 2 + (y - e.y) ** 2), k = d.indexOf(Math.min(...d)); if (d[k] < (R * 1.15) ** 2) press(k) }}>
      {spots.map(([x, y], k) => {
        const l = posts[k], unit = (R - R * 0.14) / n
        return (
          <Fragment key={k}>
            <Circle cx={x} cy={y} r={R} fill={k === 2 ? '#a92409' : '#c12e14'} />{k === 2 && <Circle cx={x} cy={y} r={R - 5} stroke="#f2c879" strokeW={1.5} dash={[2, 7]} />}
            {l.map((r, i) => { // seen from above: a smaller ring lies on every larger one
              const up = held === k && i === l.length - 1, rad = R * 0.1 + unit * r, lift = up ? -10 : 0, dark = r % 2 === 1
              return (
                <Fragment key={r}>
                  <Circle cx={x + (up ? 9 : 3)} cy={y + (up ? 16 : 5)} r={rad} fill="#4a0d02" opacity={up ? 0.35 : 0.45} />
                  <Circle cx={x} cy={y + lift} r={rad} fill={dark ? { from: '#3a2723', to: '#0d0807', angle: 145 } : { from: '#fbdc97', to: '#c98f34', angle: 145 }} />
                  <Circle cx={x} cy={y + lift} r={rad - 1.5} stroke={dark ? '#f2c879' : '#fff3cf'} strokeW={up ? 3.5 : 1.5} />
                  {unit > 13 && <Arc cx={x} cy={y + lift} r={rad - unit * 0.42} from={205} to={258} stroke="#ffffff" strokeW={unit * 0.16} cap="round" opacity={dark ? 0.28 : 0.55} />}
                </Fragment>
              )
            })}
            <Circle cx={x} cy={y + (held === k ? -10 : 0)} r={R * 0.1} fill="#d93a1e" stroke="#7c1604" strokeW={2} />
          </Fragment>
        )
      })}
    </Draw>
  )
  const say = won ? (moves === least ? 'Perfect: no shorter way exists' : `Done. ${least} is the fewest`) : no ? 'A large ring cannot lie on a smaller one' : held >= 0 ? 'Now press where it goes' : 'Bring every ring to the post with the gold line'
  const sizes = <Row gap={small ? 4 : 6}>{[3, 4, 5, 6, 7].map(k => <Col key={k} w={small ? 48 : 52} h={small ? 48 : 52} radius={30} align="center" justify="center" bg={k === n ? 'accent' : undefined} border={k === n ? 'accent' : 'muted'} borderW={1.5} color={k === n ? 'onAccent' : 'text'} onPress={() => start(k)} label={`${k} rings`}><Text size={19} weight={600}>{k}</Text></Col>)}</Row>
  const tools = <Row gap={8}>{won ? <Button kind="primary" size="lg" onPress={() => start(Math.min(7, n + 1))}>{n < 7 ? `Try ${n + 1} rings` : 'Once more'}</Button> : <Button kind="primary" size="lg" onPress={() => move(...next(posts, n))}>Show a move</Button>}<Button size="lg" kind="outline" off={!g.back.length || won} onPress={undo}>Undo</Button><Button size="lg" kind="outline" onPress={() => start(n)}>Again</Button></Row>
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Row w="fill" pad={small ? [16, 18, 4, 18] : [34, 48, 0, 48]} align="end">
        <Col grow gap={2}><Text size={small ? 30 : 52} weight={700} leading={1} track={-1}>Lacquer rings</Text><Text size={small ? 15 : 18} color="muted">{say}</Text></Col>
        <Row gap={10} align="baseline"><Text size={small ? 52 : 96} weight={200} leading={0.9}>{moves}</Text>{!small && <Text size={17} color="muted">of {least}</Text>}</Row>
      </Row>
      {board}
      {small ? <Col w="fill" align="center" gap={14} pad={[14, 6]}>{tools}{sizes}</Col> : <Row w="fill" justify="between" pad={[48, 10]}>{sizes}<Text size={16} color="muted">{best.length ? `Your best with ${n}: ${Math.min(...best)}` : `Not done with ${n} rings yet`}</Text>{tools}</Row>}
    </Col>
  )
}
