export const page = { title: 'Dinner table', icon: 'utensils', about: 'Who sits where, and who had better not', style: {
  dark: true, colors: { bg: '#1d2b45', surface: '#263757', raised: '#31456a', line: '#4d638c', text: '#f6f0e2', muted: '#b4c0d6', accent: '#e7b86a', onAccent: '#1d2b45', bad: '#ff9d86', good: '#9fd0a8' },
  fonts: { body: 'serif', title: 'didone' }, radius: { control: 99, card: 14 }, sizes: { sm: 14, md: 16, lg: 19 } } }
const guest = (name, eats, not) => ({ name, eats, not })
export const samples = { './guests': [guest('Oma Lise', '', ''), guest('Uncle Per', '', 'Aunt Dagny'), guest('Aunt Dagny', '', 'Uncle Per'), guest('Mira', 'Vegetarian', ''), guest('Tom', '', ''), guest('Eskil', 'No nuts', 'Billie'), guest('Billie', 'Vegan', 'Eskil'), guest('Mama', '', ''), guest('Papa', 'No fish', '')] }
const DIETS = ['', 'Vegetarian', 'Vegan', 'No nuts', 'No fish', 'No gluten', 'No pork']

export default function DinnerTable() {
  const guests = useRecords('./guests')
  const [n, setN] = useSaved('n', 10)
  const [round, setRound] = useSaved('round', false)
  const [seats, setSeats] = useSaved('seats', { 0: 's1', 1: 's2', 2: 's4', 3: 's3', 5: 's8', 6: 's6', 7: 's7', 8: 's9' })
  const [hand, setHand] = useState(null) // the guest who is about to sit down
  const [name, setName] = useState('')
  const at = i => guests.get(seats[i]), chairOf = id => { const k = Object.keys(seats).find(i => seats[i] === id && +i < n); return k === undefined ? null : +k }
  const sides = Math.floor((n - 2) / 2), extra = (n - 2) % 2
  // Where a chair stands on a field of 1000 by 560: round, or two ends and two long sides.
  const spot = i => {
    if (round) { const a = i / n * 2 * Math.PI - Math.PI / 2; return [500 + Math.cos(a) * 222, 280 + Math.sin(a) * 222, a] }
    if (i === 0) return [92, 280, Math.PI]
    if (i <= sides + extra) return [500 + (i - 0.5 - (sides + extra) / 2) * Math.min(178, 720 / (sides + extra)), 126, -Math.PI / 2]
    if (i === sides + extra + 1) return [908, 280, 0]
    return [500 - (i - sides - extra - 1.5 - sides / 2) * Math.min(178, 720 / Math.max(1, sides)), 434, Math.PI / 2]
  }
  const beside = i => [(i + 1) % n, (i + n - 1) % n], clashes = Array.from({ length: n }, (_, i) => i).flatMap(i => { const g = at(i), o = at((i + 1) % n); return g && o && g.id !== o.id && (g.not === o.name || o.not === g.name) ? [[i, (i + 1) % n]] : [] })
  const sit = i => {
    const there = at(i); if (hand === null) return setHand(there?.id ?? null)
    const from = chairOf(hand), next = { ...seats, [i]: hand }; if (from !== null && from !== i) { if (there) next[from] = there.id; else delete next[from] }
    setSeats(next); setHand(null)
  }
  // Tries many orders of those at the table and keeps the calmest one.
  const calm = () => {
    const ids = guests.slice(0, n).map(g => g.id); let best = null, low = 99
    for (let k = 0; k < 400 && low > 0; k++) { const l = [...ids, ...Array.from({ length: n - ids.length }, () => null)]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]] }
      const bad = l.filter((id, i) => { const g = guests.get(id), o = guests.get(l[(i + 1) % n]); return g && o && (g.not === o.name || o.not === g.name) }).length; if (bad < low) { low = bad; best = l } }
    if (best) setSeats(Object.fromEntries(best.map((id, i) => [i, id]).filter(([, id]) => id)))
  }
  const standing = guests.filter(g => chairOf(g.id) === null), one = guests.get(hand), diets = DIETS.slice(1).map(d => [d, guests.filter(g => g.eats === d).length]).filter(([, k]) => k)
  const wide = screen.narrow ? screen.width : Math.min(1120, screen.width - 40), high = screen.narrow ? wide * 1.62 : wide * 0.56, X = screen.narrow ? high / 1000 : wide / 1000, tip = i => { const [x, y, a] = spot(i); return screen.narrow ? [wide / 2 + (280 - y) * X * 1.02, x * X, a + Math.PI / 2] : [x * X, y * X, a] }
  const add = () => { if (name.trim()) guests.add(guest(name.trim(), '', '')); setName('') }
  const R = (screen.narrow ? 28 : 50) * (n > 12 ? 0.82 : 1)
  return (
    <Col w="fill" minH={screen.height} align="center" justify="between" gap={screen.narrow ? 14 : 10} pad={[0, screen.narrow ? 20 : 30]}>
      <Row w="fill" gap={20} pad={[screen.narrow ? 16 : 48, 0]}>
        <Text grow font="didone" size={screen.narrow ? 25 : 38} leading={1.12} color={clashes.length ? 'bad' : 'text'}>{clashes.length ? `${at(clashes[0][0]).name} is next to ${at(clashes[0][1]).name}` : standing.length ? `${standing.length} still ${standing.length === 1 ? 'needs' : 'need'} a chair` : 'Dinner is served in peace'}</Text>
        {!screen.narrow && <><Choice value={round} options={[{ value: false, label: 'Long table' }, { value: true, label: 'Round' }]} onChange={setRound} /><Stepper value={n} min={2} max={16} onChange={setN} /></>}
        <Button kind="primary" onPress={calm}>Keep the peace</Button>
      </Row>
      <Draw w={wide} h={high} label="The table from above" cursor="pointer" onPress={e => { const i = Array.from({ length: n }, (_, k) => k).map(k => [k, Math.hypot(tip(k)[0] - e.x, tip(k)[1] - e.y)]).sort((a, b) => a[1] - b[1])[0]; if (i[1] < R * 2) sit(i[0]) }}>
        {round ? <><Circle cx={wide / 2} cy={high / 2} r={(screen.narrow ? 290 : 282) * X} fill="#efe6d2" /><Circle cx={wide / 2} cy={high / 2} r={262 * X} stroke="#c9453a" strokeW={2} /></> : <>{[[0, '#efe6d2'], [12, null]].map(([o, f]) => { const a = 40 * X + o, b = (screen.narrow ? high : wide) - 80 * X - o * 2, c = 212 * X * 2 - o * 2, m = (screen.narrow ? wide : high) / 2 - 212 * X + o; return <Rect key={o} x={screen.narrow ? m : a} y={screen.narrow ? a : m} w={screen.narrow ? c : b} h={screen.narrow ? b : c} r={6} fill={f} stroke={f ? undefined : '#c9453a'} strokeW={2} /> })}</>}
        {(round ? [500] : [330, 500, 670]).map(x => { const [a, b] = screen.narrow ? [wide / 2, x * X] : [x * X, high / 2]; return <Fragment key={x}><Circle cx={a} cy={b} r={R * 0.62} fill="#d8c8a4" /><Circle cx={a} cy={b} r={R * 0.3} fill="#fff6d8" stroke="#e7b86a" strokeW={3} /></Fragment> })}
        {clashes.map(([i, j]) => <Line key={i} x1={tip(i)[0]} y1={tip(i)[1]} x2={tip(j)[0]} y2={tip(j)[1]} stroke="#c9453a" strokeW={5} dash={[2, 9]} />)}
        {Array.from({ length: n }, (_, i) => { const [x, y] = tip(i), g = at(i), on = g && g.id === hand, bad = clashes.some(c => c.includes(i))
          return <Fragment key={i}><Circle cx={x} cy={y + 2} r={R} fill="#cdbf9f" /><Circle cx={x} cy={y} r={R} fill={on ? 'accent' : g ? '#ffffff' : '#f7f0df'} stroke={bad ? '#c9453a' : '#b9ab8c'} strokeW={bad ? 3 : 1} /><Circle cx={x} cy={y} r={R * 0.7} stroke="#d9cdb2" strokeW={1} />
            {g && g.name.split(' ').map((w, k, l) => <Label key={k} x={x} y={y + (k - (l.length - 1) / 2) * (screen.narrow ? 13 : 19) - (g.eats ? 6 : 0)} anchor="center" base="middle" size={screen.narrow ? 12.5 : 18} weight={600} color="#1d2b45">{w}</Label>)}
            {!!g?.eats && <Label x={x} y={y + (screen.narrow ? 9 : 15) + (g.name.includes(' ') ? 6 : 0)} anchor="center" base="middle" size={screen.narrow ? 11 : 12.5} italic color="#7a5a24">{g.eats}</Label>}</Fragment> })}
      </Draw>
      <Col w="fill" gap={14} pad={[screen.narrow ? 16 : 48, 0]}>
        {one ? <Row w="fill" gap={12} wrap><Text size="lg" weight={600}>{one.name}</Text><Select value={one.eats} options={DIETS.map(value => ({ value, label: value || 'Eats everything' }))} onChange={eats => guests.put(one.id, { eats })} /><Select value={one.not} options={[{ value: '', label: 'Gets on with everybody' }, ...guests.filter(g => g.id !== one.id).map(g => ({ value: g.name, label: `Not beside ${g.name}` }))]} onChange={not => guests.put(one.id, { not })} /><Button kind="quiet" onPress={() => setHand(null)}>Done</Button><Button kind="quiet" icon="trash" label={`Remove ${one.name}`} onPress={() => { guests.remove(one.id); setHand(null) }} /></Row>
          : <Text color="muted">{diets.length ? `For the kitchen: ${diets.map(([d, k]) => `${k} ${d.toLowerCase()}`).join(', ')}. ` : ''}Tap a guest, then a chair.</Text>}
        <Row w="fill" gap={8} wrap>{standing.map(g => <Button key={g.id} kind={g.id === hand ? 'primary' : 'outline'} onPress={() => setHand(g.id === hand ? null : g.id)}>{g.name}</Button>)}<Input w={190} placeholder="Another guest" value={name} onChange={setName} onEnter={add} />{screen.narrow && <><Choice value={round} options={[{ value: false, label: 'Long' }, { value: true, label: 'Round' }]} onChange={setRound} /><Stepper value={n} min={2} max={16} onChange={setN} /></>}</Row>
      </Col>
    </Col>
  )
}
