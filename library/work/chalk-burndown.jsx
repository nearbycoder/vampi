export const page = { title: 'Chalk Burndown', icon: 'trending-down', about: 'Work left, drawn by hand on a board', style: {
  dark: true, colors: { bg: '#24352f', surface: '#2b3f38', raised: '#345048', line: '#5b766c', text: '#f3f1e6', muted: '#b3c2b8', accent: '#ffd98a', onAccent: '#24352f', bad: '#ff9d8a', good: '#a9e0b4' },
  fonts: { body: 'hand', title: 'hand' }, sizes: { sm: 19, md: 21, lg: 25 }, radius: { control: 14, card: 14 }, control: { h: 40, touch: 46, pad: 16 } } }
export const samples = { './sprints': [
  { id: 'now', name: 'Sprint 31', total: 48, left: [48, 45, 44, 38, 39, 31], days: 10, n: 31 }, { id: 'a', name: 'Sprint 30', total: 42, left: [42, 40, 37, 30, 28, 24, 19, 12, 6, 3, 0], days: 10, n: 30 }, { id: 'b', name: 'Sprint 29', total: 50, left: [50, 49, 49, 45, 40, 36, 33, 29, 22, 17, 11], days: 10, n: 29 },
] }

export default function ChalkBurndown() {
  const sprints = useRecords('./sprints').by('-n'), small = screen.narrow
  const [at, setAt] = useState('now'), [held, setHeld] = useState(null)
  const s = sprints.get(at) ?? sprints[0], W = screen.width - (small ? 32 : 120), H = small ? 380 : screen.height - 270, L = small ? 34 : 60, B = 44
  if (!s) return <Empty icon="chart" title="The board is clean" action={<Button onPress={() => sprints.add({ id: 'now', name: 'Sprint 1', total: 40, left: [40], days: 10, n: 1 })}>Draw the first sprint</Button>} />
  const left = held ? held.left : s.left, day = left.length - 1, top = Math.max(s.total, ...left) * 1.06
  const X = d => L + d * (W - L - 16) / s.days, Y = v => 12 + (H - B - 12) * (1 - v / top)
  // The pace so far, carried on, says when it would end.
  const pace = day ? (left[0] - left[day]) / day : 0, ends = pace > 0 ? day + left[day] / pace : Infinity, done = left[day] === 0
  const set = e => { const d = Math.max(1, Math.min(s.days, Math.round((e.x - L) / (W - L - 16) * s.days))), v = Math.max(0, Math.round((1 - (e.y - 12) / (H - B - 12)) * top)); const l = [...left]; if (d > l.length) return left; l[d] = v; return l }
  const drag = e => { if (e.phase === 'end') { if (held) sprints.put(s.id, { left: held.left }); setHeld(null) } else setHeld({ left: set(e) }) }
  const wob = (i, k) => Math.sin(i * 12.9 + k * 7.1) * 1.6
  const chalk = (pts, k) => pts.map(([x, y], i) => i ? `Q${(x + pts[i - 1][0]) / 2 + wob(i, k) * 2} ${(y + pts[i - 1][1]) / 2 + wob(i, k + 1) * 2} ${x + wob(i, k)} ${y + wob(i, k + 2)}` : `M${x} ${y}`).join('')
  const pts = left.map((v, i) => [X(i), Y(v)])
  const fresh = () => { const n = sprints[0].n + 1; setAt(sprints.add({ name: `Sprint ${n}`, n, total: 40, left: [40], days: 10 })) }
  return (
    <Col w="fill" minH={screen.height} pad={small ? [16, 16] : [60, 30]} gap={small ? 14 : 16}>
      <Row w="fill" gap={12} align="end" wrap={small}>
        <Col grow gap={0} minW={small ? W : 300}>
          <Text size={small ? 44 : 66} weight={700} leading={1}>{done ? 'All done' : `${left[day]} left`}</Text>
          <Text size={small ? 23 : 28} color={done ? 'good' : ends > s.days + 0.4 ? 'bad' : 'accent'} leading={1.1}>{done ? `finished on day ${day}` : ends === Infinity ? 'no pace yet' : ends > s.days + 0.4 ? `at this pace it ends on day ${Math.ceil(ends)}, not day ${s.days}` : `at this pace it ends on day ${Math.ceil(ends)}`}</Text>
        </Col>
        <Select label="Sprint" value={s.id} options={sprints.map(p => ({ value: p.id, label: p.name }))} onChange={setAt} />
        <Button kind="outline" icon="plus" onPress={fresh}>New sprint</Button>
      </Row>
      <Draw w={W} h={H} onDrag={drag} onPress={e => { const l = set(e); if (l !== left) sprints.put(s.id, { left: l }) }} cursor="crosshair" label="Work left by day">
        <Path d={chalk([[L, 4], [L, H / 2], [L, H - B]], 1)} stroke="text" strokeW={3} /><Path d={chalk([[L, H - B], [W / 2, H - B], [W - 6, H - B]], 4)} stroke="text" strokeW={3} />
        {Array.from({ length: s.days + 1 }, (_, i) => <Label key={i} x={X(i)} y={H - 12} anchor="center" size={small ? 18 : 24} color={i === day ? 'accent' : 'muted'} weight={i === day ? 700 : 400}>{i}</Label>)}
        {[0.25, 0.5, 0.75, 1].map(f => <Label key={f} x={L - 8} y={Y(s.total * f)} anchor="end" base="middle" size={small ? 17 : 22} color="muted">{Math.round(s.total * f)}</Label>)}
        <Path d={chalk([[X(0), Y(s.total)], [X(s.days / 2), Y(s.total / 2)], [X(s.days), Y(0)]], 9)} stroke="muted" strokeW={2} dash={[10, 9]} />
        {!done && ends < 60 && <Path d={`M${X(day)} ${Y(left[day])}L${X(Math.min(s.days, ends))} ${Y(Math.max(0, left[day] - pace * (Math.min(s.days, ends) - day)))}`} stroke={ends > s.days + 0.4 ? 'bad' : 'accent'} strokeW={3} dash={[3, 9]} />}
        <Path d={chalk(pts, 2)} stroke="text" strokeW={small ? 4 : 6} opacity={0.95} /><Path d={chalk(pts, 5)} stroke="text" strokeW={2} opacity={0.5} />
        {pts.map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={i === day ? 10 : 5} fill={i === day ? 'accent' : 'text'} />)}
        {day < s.days && <Label x={X(day + 1)} y={Y(left[day]) - 18} anchor="center" size={small ? 17 : 22} color="accent">{small ? 'next' : 'press for the next day'}</Label>}
      </Draw>
      <Row w="fill" gap={12} wrap={small}>
        <Text color="muted">Planned</Text><Stepper value={s.total} min={5} max={200} onChange={total => sprints.put(s.id, { total, left: [total, ...s.left.slice(1)] })} />
        <Text color="muted">Days</Text><Stepper value={s.days} min={Math.max(5, day)} max={20} onChange={days => sprints.put(s.id, { days })} />
        <Space />
        {day > 0 && <Button kind="quiet" icon="undo" onPress={() => sprints.put(s.id, { left: s.left.slice(0, -1) })}>Rub out the last day</Button>}
        <Button kind="quiet" icon="trash" label="Remove this sprint" onPress={() => sprints.remove(s.id)} />
      </Row>
    </Col>
  )
}
