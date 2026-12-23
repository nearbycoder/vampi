export const page = { title: 'False coin', icon: 'coins', about: 'Twelve coins, one false, three weighings', style: {
  dark: false, colors: { bg: '#dfe3d6', surface: '#edf0e6', raised: '#ced4c2', line: '#9aa48c', text: '#1f2b22', muted: '#566150', accent: '#23523d', onAccent: '#f3f5ea' },
  fonts: { body: 'serif', title: 'didone' }, radius: { control: 2, card: 2 } } }
export const samples = { './cases': [{ won: true, used: 3 }, { won: false, used: 3 }, { won: true, used: 3 }] }

const COINS = Array.from({ length: 12 }, (_, i) => i), LETTER = 'ABCDEFGHIJKL', NOTES = ['', 'real', 'heavy?', 'light?']
const deal = () => ({ odd: Math.floor(Math.random() * 12), heavy: Math.random() < 0.5, at: COINS.map(() => 0), notes: COINS.map(() => 0), log: [], end: '', tilt: null })
const FIRST = { odd: 6, heavy: true, at: COINS.map(() => 0), notes: COINS.map(() => 0), log: [], end: '', tilt: null }

function Coin({ x, y, r, n, note, lit, onPress }) {
  return (
    <Stack x={x - r} y={y - r} w={r * 2} h={r * 2} radius={r} bg={{ from: '#f6dc95', to: '#b27c27', angle: 145 }} shadow={{ y: 2, blur: 4, color: '#1f2b2266' }} align="center" justify="center" onPress={onPress} label={`Coin ${LETTER[n]}`} motion="smooth" border={lit ? '#b3261e' : '#8d5f1b'} borderW={lit ? 3 : 1}>
      <Col w={r * 1.56} h={r * 1.56} radius={r} border="#a87324" borderW={1} align="center" justify="center"><Text size={r * 0.8} weight={700} font="didone" color="#4a2f0a" leading={1}>{LETTER[n]}</Text></Col>
      {note > 0 && <Col x={r * 1.35} y={-r * 0.15} w={r * 0.7} h={r * 0.7} radius={r} bg={['', '#23523d', '#7a2320', '#2a4e7c'][note]} border="#edf0e6" borderW={1.5} align="center" justify="center"><Icon name={['', 'check', 'arrow-down', 'arrow-up'][note]} size={r * 0.45} color="#ffffff" /></Col>}
    </Stack>
  )
}

function Balance({ w, h, game, r, onCoin, accuse }) {
  const cx = w / 2, arm = w * 0.27, tilt = game.tilt ?? 0, py = h * 0.17, drop = h * 0.075 * tilt, cord = h * 0.4
  const pans = [-1, 1].map(s => [cx + s * arm, py - s * drop * -1 + 0]), panW = arm * 1.62
  const rest = COINS.filter(i => game.at[i] === 0), cols = w < 600 ? 6 : 12
  const spot = i => {
    const side = game.at[i]
    if (!side) { const k = COINS.indexOf(i); return [w / 2 + (k % cols - (cols - 1) / 2) * Math.min(r * 2.5, w / cols), h - (cols === 6 ? (k < 6 ? r * 3.6 : r * 1.25) : r * 1.4)] }
    const on = COINS.filter(j => game.at[j] === side), k = on.indexOf(i), per = 4, row = Math.floor(k / per), n = Math.min(per, on.length - row * per), [x, y] = pans[side === 1 ? 0 : 1]
    return [x + (k % per - (n - 1) / 2) * r * 2.04, y + cord - r - 4 - row * r * 1.9]
  }
  return (
    <Stack w={w} h={h}>
      <Draw x={0} y={0} w={w} h={h}>
        <Path d={`M${cx - w * 0.13} ${h * 0.77}h${w * 0.26}l${-w * 0.03} ${-h * 0.03}h${-w * 0.2}Z`} fill="#2f3f33" /><Rect x={cx - 5} y={py} w={10} h={h * 0.58} fill={{ from: '#c79843', to: '#7b571d', angle: 90 }} />
        <Path d={`M${cx - w * 0.055} ${py + h * 0.2}A${w * 0.055} ${w * 0.055} 0 0 0 ${cx + w * 0.055} ${py + h * 0.2}`} stroke="#7b571d" strokeW={2} />
        <Line x1={cx} y1={py} x2={cx - tilt * w * 0.035} y2={py + h * 0.23} stroke="#b3261e" strokeW={2.5} motion="smooth" />
        <Line x1={pans[0][0]} y1={pans[0][1]} x2={pans[1][0]} y2={pans[1][1]} stroke="#7b571d" strokeW={11} motion="smooth" /><Line x1={pans[0][0]} y1={pans[0][1] - 2} x2={pans[1][0]} y2={pans[1][1] - 2} stroke="#d9ac56" strokeW={4} motion="smooth" />
        <Circle cx={cx} cy={py} r={12} fill={{ from: '#f1cf83', to: '#8d6421' }} />
        {pans.map(([x, y], k) => (
          <Fragment key={k}>
            <Path d={`M${x} ${y}L${x - panW / 2} ${y + cord}M${x} ${y}L${x + panW / 2} ${y + cord}`} stroke="#6f7a63" strokeW={1.5} motion="smooth" /><Circle cx={x} cy={y} r={6} fill="#b07f30" motion="smooth" />
            <Path d={`M${x - panW / 2 - 6} ${y + cord}h${panW + 12}q${-panW * 0.12} ${h * 0.055} ${-panW / 2 - 6} ${h * 0.055}t${-panW / 2 - 6} ${-h * 0.055}Z`} fill={{ from: '#e3bb68', to: '#8d6421' }} motion="smooth" />
          </Fragment>
        ))}
        <Rect x={0} y={h - (cols === 6 ? r * 4.9 : r * 2.8)} w={w} h={cols === 6 ? r * 4.9 : r * 2.8} r={3} fill="#c3cab5" /><Line x1={0} x2={w} y1={h - (cols === 6 ? r * 4.9 : r * 2.8)} y2={h - (cols === 6 ? r * 4.9 : r * 2.8)} stroke="line" strokeW={1.5} />
      </Draw>
      {COINS.map(i => { const [x, y] = spot(i); return <Coin key={i} n={i} x={x} y={y} r={r} note={game.notes[i]} lit={accuse === i || (game.end && i === game.odd)} onPress={() => onCoin(i)} /> })}
      {!rest.length && <Text x={16} y={h - 34} size={14} color="muted">Every coin is on the balance</Text>}
    </Stack>
  )
}

export default function FalseCoin() {
  const [game, setGame] = useSaved('case', FIRST)
  const [mode, setMode] = useState('place')
  const [accused, setAccused] = useState(-1)
  const cases = useRecords('./cases')
  const { at, log, end } = game, L = COINS.filter(i => at[i] === 1), R = COINS.filter(i => at[i] === 2), won = cases.filter(c => c.won).length, small = screen.narrow
  const again = () => { setGame(deal()); setAccused(-1); setMode('place') }
  const coin = i => {
    if (end) return
    if (mode === 'name') { setAccused(i); return }
    if (mode === 'note') { setGame({ ...game, notes: game.notes.with(i, (game.notes[i] + 1) % 4) }); return }
    if (log.length < 3) setGame({ ...game, at: at.with(i, (at[i] + 1) % 3), tilt: null })
  }
  const weigh = () => {
    const by = g => g.includes(game.odd) ? (game.heavy ? 1 : -1) : 0, tilt = Math.sign(by(R) - by(L))
    setGame({ ...game, tilt: tilt, log: [...log, { L, R, tilt }] })
    if (log.length === 2) setMode('name')
  }
  const name = heavy => { const right = accused === game.odd && heavy === game.heavy; setGame({ ...game, end: right ? 'won' : 'lost' }); cases.add({ won: right, used: log.length }) }
  const fair = L.length === R.length && L.length > 0, spent = log.length === 3, W = small ? screen.width - 20 : Math.min(820, screen.width - 380), H = small ? 420 : screen.height - 150
  const letters = l => l.map(i => LETTER[i]).join(' ')
  const say = end === 'won' ? `Right. Coin ${LETTER[game.odd]} is the ${game.heavy ? 'heavy' : 'light'} one.` : end ? `No. It was ${LETTER[game.odd]}, too ${game.heavy ? 'heavy' : 'light'}.`
    : mode === 'name' ? (accused < 0 ? 'Press the coin you believe is false.' : `Coin ${LETTER[accused]}: is it heavy or light?`) : mode === 'note' ? 'Press a coin to note it real, maybe heavy or maybe light.'
      : spent ? 'No weighings left. Name the false coin.' : game.tilt !== null ? (game.tilt ? `The ${game.tilt > 0 ? 'right' : 'left'} pan sinks.` : 'The pans hang level.') : 'Press a coin: left pan, right pan, back to the tray.'
  const tools = end ? <Button size="lg" kind="primary" onPress={again}>Open a new case</Button> : (
    <>
      {mode === 'name' ? <><Button size="lg" kind="primary" off={accused < 0} onPress={() => name(true)}>It is heavy</Button><Button size="lg" kind="primary" off={accused < 0} onPress={() => name(false)}>It is light</Button></>
        : <Button size="lg" kind="primary" off={!fair || spent || game.tilt !== null} onPress={weigh}>Weigh</Button>}
      <Button size="lg" kind="outline" off={!L.length && !R.length} onPress={() => setGame({ ...game, at: COINS.map(() => 0), tilt: null })}>Clear pans</Button>
      <Button size="lg" kind="outline" onPress={() => { setMode(mode === 'note' ? 'place' : 'note'); setAccused(-1) }}>{mode === 'note' ? 'Done noting' : 'Note'}</Button>
      <Button size="lg" kind="outline" onPress={() => { setMode(mode === 'name' ? 'place' : 'name'); setAccused(-1) }}>{mode === 'name' ? 'Not yet' : 'Name it'}</Button>
    </>
  )
  const ledger = (
    <Col w="fill" gap={0}>
      <Text font="didone" size={22} weight={700}>Weighings</Text><Space h={8} />
      {[0, 1, 2].map(k => (
        <Row key={k} w="fill" minH={small ? 44 : 64} border="line" borders="t" gap={12}>
          <Text font="didone" size={26} color="muted" w={24}>{k + 1}</Text>
          {log[k] ? <><Text grow size={16} align="end">{letters(log[k].L)}</Text><Text size={22} weight={700} color="accent" label={log[k].tilt ? (log[k].tilt > 0 ? 'lighter than' : 'heavier than') : 'equal to'}>{log[k].tilt ? (log[k].tilt > 0 ? '<' : '>') : '='}</Text><Text grow size={16}>{letters(log[k].R)}</Text></> : <Text size={15} italic color="muted">not used</Text>}
        </Row>
      ))}
      <Row w="fill" pad={[0, 12]} border="line" borders="t"><Text grow size={15}>Cases solved</Text><Text size={15}>{won} of {cases.length}</Text></Row>
    </Col>
  )
  return (
    <Col w="fill" minH={screen.height} pad={small ? [10, 16] : [36, 26]} gap={small ? 12 : 14}>
      <Row w="fill" gap={24} align="end" pad={small ? [8, 0] : 0}>
        <Text size={small ? 30 : 44} font="didone" weight={700} leading={1}>False coin</Text>
        {!small && <Text grow size={16} color="muted" leading={1.35}>One of the twelve is a forgery, a little heavier or a little lighter. Three weighings are enough to name it.</Text>}
      </Row>
      <Row w="fill" gap={40} wrap={small} align="start">
        <Col w={W} gap={12}>
          <Balance w={W} h={H} game={game} r={small ? 21 : 26} onCoin={coin} accuse={accused} />
          <Text size={small ? 18 : 20} italic>{say}</Text>{small && <Row w="fill" gap={8} wrap>{tools}</Row>}
        </Col>
        <Col grow={!small} w={small ? 'fill' : undefined} gap={24} pad={small ? [8, 8] : [0, 30]}>{ledger}{!small && <Grid cols={1} gap={8}>{tools}</Grid>}</Col>
      </Row>
    </Col>
  )
}
