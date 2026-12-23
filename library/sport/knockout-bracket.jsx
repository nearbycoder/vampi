export const page = { title: 'Knockout', icon: 'trophy', about: 'Eight go in, one comes out', style: {
  dark: false, colors: { bg: '#f7f5ef', surface: '#ffffff', raised: '#ebe6d8', line: '#1d2a4d', text: '#1d2a4d', muted: '#66708c', accent: '#e4462b', onAccent: '#ffffff' },
  fonts: { body: 'grotesk', title: 'didone' }, radius: { control: 0, card: 0 } } }
const FIRST = ['Linden', 'Old Quay', 'St Brannock', 'Fairmile', 'Whitcombe', 'Redhill', 'Castle Park', 'Norbury']
const ROUNDS = ['Quarter-finals', 'Semi-finals', 'Final']
// Games are numbered 0 to 3, 4 to 5 and 6. The winner of a game goes on to one place in a later one.
const teamsOf = (first, games) => {
  const won = g => { const s = games[g], [a, b] = side(g); return s && a && b && s[0] !== s[1] ? (s[0] > s[1] ? a : b) : null }
  const side = g => (g < 4 ? [first[g * 2], first[g * 2 + 1]] : g < 6 ? [won((g - 4) * 2), won((g - 4) * 2 + 1)] : [won(4), won(5)])
  return { side, won }
}

function Tie({ g, side, score, won, onScore, onName, open, onOpen }) {
  return (
    <Col w="fill" gap={0} bg="surface" border="line" borderW={open ? 2 : 1} hover={{ bg: 'raised' }} onPress={onOpen} label={`${side[0] ?? 'Open'} against ${side[1] ?? 'open'}`}>
      {[0, 1].map(i => {
        const up = won && won === side[i]
        return (
          <Row key={i} w="fill" h={open ? 48 : 38} pad={[12, 0]} gap={6} border="line" borders={i ? 't' : ''} borderW={i ? 1 : 0}>
            {open && onName ? <Entry grow value={side[i] ?? ''} label="Name" weight={600} onChange={v => onName(i, v)} /> : <Text grow lines={1} weight={up ? 700 : 500} color={side[i] ? (won && !up ? 'muted' : 'text') : 'muted'}>{side[i] ?? 'To be decided'}</Text>}
            {open && side[0] && side[1] && <Button kind="quiet" size="sm" icon="minus" label="One goal less" onPress={() => onScore(i, -1)} />}
            <Text weight={700} size="lg" minW={18} align="center" color={up ? 'accent' : 'text'}>{score ? score[i] : ''}</Text>
            {open && side[0] && side[1] && <Button kind="quiet" size="sm" icon="plus" label="One goal more" onPress={() => onScore(i, 1)} />}
          </Row>
        )
      })}
    </Col>
  )
}

export default function Knockout() {
  const [cup, setCup] = useSaved('cup', 'The Estuary Cup')
  const [first, setFirst] = useSaved('teams', FIRST)
  const [games, setGames] = useSaved('games', { 0: [3, 1], 1: [0, 2], 2: [2, 1], 3: [1, 4], 4: [1, 2] })
  const [open, setOpen] = useState(null)
  const { side, won } = teamsOf(first, games), champion = won(6), small = screen.narrow
  const score = (g, i, d) => {
    const s = [...(games[g] ?? [0, 0])]; s[i] = Math.max(0, s[i] + d)
    const before = won(g), next = { ...games, [g]: s }
    if (teamsOf(first, next).won(g) !== before) { const later = g < 4 ? [4 + Math.floor(g / 2), 6] : g < 6 ? [6] : []; for (const l of later) delete next[l] }
    setGames(next)
  }
  const shuffle = () => { setFirst([...first].map(t => [t, Math.random()]).sort((a, b) => a[1] - b[1]).map(t => t[0])); setGames({}); setOpen(null) }
  const tie = g => <Tie key={g} g={g} side={side(g)} score={games[g]} won={won(g)} open={open === g} onOpen={() => setOpen(open === g ? null : g)} onScore={(i, d) => score(g, i, d)} onName={g < 4 ? (i, v) => setFirst(first.map((t, k) => (k === g * 2 + i ? v : t))) : null} />
  const head = (
    <Row w="fill" gap={16} align="end" wrap={small}>
      <Entry grow={!small} w={small ? '100%' : undefined} value={cup} onChange={setCup} label="Name of the cup" font="title" size={small ? 36 : 60} weight={700} h={small ? 48 : 76} />
      <Button kind="outline" icon="shuffle" onPress={shuffle}>Draw again</Button>
    </Row>
  )
  const last = (
    <Col w="fill" gap={4} pad={[14, 0, 0, 0]}>
      <Text color="muted">{champion ? 'Winner' : 'Nobody has it yet'}</Text>
      <Text font="title" italic size={small ? 44 : 52} weight={700} leading={1.05} color={champion ? 'accent' : 'muted'}>{champion ?? (won(4) && won(5) ? `${won(4)} or ${won(5)}` : won(4) || won(5) ? `${won(4) || won(5)} waits` : 'All to play for')}</Text>
    </Col>
  )
  if (small) return (
    <Col gap={26} pad={[18, 22]}>{head}{ROUNDS.map((r, k) => <Col key={r} gap={10}><Text weight={700}>{r}</Text>{[[0, 1, 2, 3], [4, 5], [6]][k].map(tie)}</Col>)}{last}</Col>
  )
  // Every game stands in the middle of the two that lead to it.
  const W = Math.min(1100, screen.width - 96), cw = 270, gap = (W - cw * 3) / 2, H = 540, y = g => (g < 4 ? 40 + g * 130 : g < 6 ? 105 + (g - 4) * 260 : 235), x = g => (g < 4 ? 0 : g < 6 ? cw + gap : 2 * (cw + gap))
  return (
    <Col w="fill" minH={screen.height} align="center" justify="center" gap={34} pad={[48, 36]}>
      <Col w={W} gap={34}>{head}
        <Stack w={W} h={H}>
          <Draw x={0} y={0} w={W} h={H}>{[0, 1, 2, 3, 4, 5].map(g => { const to = g < 4 ? 4 + Math.floor(g / 2) : 6, a = x(g) + cw, b = x(to), m = (a + b) / 2, yy = y(g) + 38, ty = y(to) + 38
            return <Path key={g} d={`M${a} ${yy}H${m}V${ty}H${b}`} stroke={won(g) ? 'accent' : 'line'} strokeW={won(g) ? 2.5 : 1} /> })}</Draw>
          {ROUNDS.map((r, k) => <Text key={r} x={k * (cw + gap)} y={0} weight={700}>{r}</Text>)}
          {[0, 1, 2, 3, 4, 5, 6].map(g => <Col key={g} x={x(g)} y={y(g) - (open === g ? 10 : 0)} w={cw}>{tie(g)}</Col>)}
          <Col x={2 * (cw + gap)} y={360} w={cw}>{last}</Col>
        </Stack>
      </Col>
    </Col>
  )
}
