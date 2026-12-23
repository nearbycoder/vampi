export const page = { title: 'Scoreboard', icon: 'trophy', about: 'A stadium board for any match', style: {
  colors: { bg: '#07090a', surface: '#101414', raised: '#1a2020', line: '#2b3433', text: '#f4f2e6', muted: '#8f9a96', accent: '#ffb000', onAccent: '#171000', bad: '#ff5a3c' },
  fonts: { body: 'condensed', title: 'condensed' }, sizes: { xs: 13, sm: 15, md: 17, lg: 20 }, radius: { control: 2, card: 2 } } }
// Lamps lit in a 5 by 7 field, a row a number.
const LAMPS = { 0: [14, 17, 17, 17, 17, 17, 14], 1: [4, 12, 4, 4, 4, 4, 14], 2: [14, 17, 1, 2, 4, 8, 31], 3: [31, 2, 4, 2, 1, 17, 14], 4: [2, 6, 10, 18, 31, 2, 2], 5: [31, 16, 30, 1, 1, 17, 14], 6: [6, 8, 16, 30, 17, 17, 14], 7: [31, 1, 2, 4, 8, 8, 8], 8: [14, 17, 17, 14, 17, 17, 14], 9: [14, 17, 17, 15, 1, 2, 12], ':': [0, 4, 4, 0, 4, 4, 0], ' ': [0, 0, 0, 0, 0, 0, 0] }

function Lamps({ text, w, color = 'accent', off = true }) {
  const cols = text.length * 6 - 1, u = w / cols, all = [...text].map(c => LAMPS[c] ?? LAMPS[' '])
  const dots = on => all.flatMap((rows, k) => rows.flatMap((bits, y) => Array.from({ length: 5 }, (_, x) => ((bits >> (4 - x)) & 1) === on && [k * 6 + x, y]).filter(Boolean)))
  const path = list => list.map(([x, y]) => `M${((x + 0.5) * u).toFixed(1)} ${((y + 0.5) * u).toFixed(1)}h0.01`).join('')
  return (
    <Draw w={w} h={u * 7} label={text}>
      {off && <Path d={path(dots(0))} stroke="raised" strokeW={u * 0.72} />}
      <Path d={path(dots(1))} stroke={color} strokeW={u * 0.82} />
    </Draw>
  )
}

function Side({ name, onName, score, onScore, w, at }) {
  const small = screen.narrow
  return (
    <Col align="center" gap={small ? 14 : 22} grow>
      <Entry value={name} onChange={onName} label={`Name of the ${at} team`} align="center" size={small ? 24 : 40} weight={600} h={48} />
      <Lamps text={String(score).padStart(2, ' ')} w={w} color="text" />
      <Row w="hug" gap={8}>
        <Button icon="minus" label={`Take a point from ${name}`} off={!score} onPress={() => onScore(score - 1)} />
        {(small ? [1, 3] : [1, 2, 3]).map(n => <Button key={n} kind={n === 1 ? 'primary' : 'plain'} size={small ? 'md' : 'lg'} label={`${n} for ${name}`} onPress={() => onScore(Math.min(99, score + n))}>{`+${n}`}</Button>)}
      </Row>
    </Col>
  )
}

export default function Scoreboard() {
  const [home, setHome] = useSaved('home', { name: 'HARBOUR', score: 14 })
  const [away, setAway] = useSaved('away', { name: 'NORTHSIDE', score: 11 })
  const [mins, setMins] = useSaved('mins', 10)
  const [period, setPeriod] = useSaved('period', 2)
  const [clock, setClock] = useSaved('clock', { left: 443000, since: null })
  useNow(clock.since ? 250 : 60000)
  const left = Math.max(0, clock.left - (clock.since ? now() - clock.since : 0)), s = Math.ceil(left / 1000), on = !!clock.since && left > 0
  const toggle = () => { if (on) setClock({ left, since: null }); else if (left > 0) setClock({ left, since: now() }) }
  const next = p => { setPeriod(p); setClock({ left: mins * 60000, since: null }) }
  useKey('space', toggle)
  const clear = () => { setHome({ ...home, score: 0 }); setAway({ ...away, score: 0 }); next(1) }
  const small = screen.narrow
  const time = (
    <Col align="center" gap={small ? 14 : 26} w={small ? 'fill' : 330}>
      <Col w="hug" onPress={toggle} label={on ? 'Stop the clock' : 'Start the clock'}><Lamps text={`${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`} w={small ? 290 : 320} color={s <= 60 ? 'bad' : 'accent'} /></Col>
      <Row w="fill" justify="center" gap={10}>{[1, 2, 3, 4].map(p => <Col key={p} align="center" gap={6} w={40} minH={40} justify="center" onPress={() => next(p)} label={`Period ${p}`}>
        <Col w={26} h={8} radius={4} bg={p <= period ? 'accent' : 'line'} /><Text size="sm" color={p === period ? 'text' : 'muted'}>{p}</Text></Col>)}</Row>
      <Button size="lg" kind="outline" icon={on ? 'pause' : 'play'} onPress={toggle}>{on ? 'Stop clock' : s ? 'Start clock' : 'Time is up'}</Button>
    </Col>
  )
  const board = (side, set, at) => <Side at={at} name={side.name} score={side.score} w={small ? 140 : 290} onName={name => set({ ...side, name: name.toUpperCase().slice(0, 12) })} onScore={score => set({ ...side, score })} />
  return (
    <Col w="fill" minH={screen.height} justify="between" pad={small ? [14, 20] : [40, 32]} gap={24}>
      <Row w="fill" gap={12}><Text size="lg" color="muted" grow>{home.score === away.score ? 'All square' : `${home.score > away.score ? home.name : away.name} lead by ${Math.abs(home.score - away.score)}`}</Text><Button kind="quiet" icon="refresh" onPress={clear}>Reset match</Button></Row>
      {small
        ? <Col gap={34} bg="surface" border="line" borderW={3} pad={[8, 26]}>{time}<Row w="fill" gap={6} align="start">{board(home, setHome, 'home')}{board(away, setAway, 'away')}</Row></Col>
        : <Row w="fill" align="center" gap={20} bg="surface" border="line" borderW={6} pad={[28, 54]}>{board(home, setHome, 'home')}{time}{board(away, setAway, 'away')}</Row>}
      <Row w="fill" gap={14} justify={small ? 'between' : 'center'}><Text color="muted">Minutes in a period</Text><Stepper value={mins} min={1} max={45} onChange={m => { setMins(m); if (!on) setClock({ left: m * 60000, since: null }) }} /></Row>
    </Col>
  )
}
