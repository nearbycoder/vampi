export const page = { title: 'Shift stripes', icon: 'users', about: 'A shift pattern rolled out over the month, and the days off you share', style: {
  dark: true, colors: { bg: '#1f2123', surface: '#292c2f', raised: '#363a3e', line: '#4a4f54', text: '#f4f4f0', muted: '#a9adb0', accent: '#ff6a13', onAccent: '#1a1a1a' },
  fonts: { body: 'condensed', title: 'condensed' }, sizes: { xs: 13, sm: 15, md: 17, lg: 21, xl: 32 }, radius: { control: 2, card: 2 } } }
const KIND = { D: ['Day', '#ffd21f', '#1a1a1a', '07:00 to 19:00'], L: ['Late', '#ff6a13', '#1a1a1a', '14:00 to 22:00'], N: ['Night', '#3f6fd8', '#ffffff', '19:00 to 07:00'], O: ['Off', '#2c3033', '#a9adb0', ''] }, CODES = Object.keys(KIND)
export const samples = { './crew': [{ id: 'a', name: 'Marek', turns: 'DDNNOOOO', from: today(-3) }, { id: 'b', name: 'Ines', turns: 'DDLLNNOOOO', from: today(-7) }], './swaps': [{ id: `a ${today(9)}`, code: 'O' }] }

const DAY = 864e5, MONTHS = 'January February March April May June July August September October November December'.split(' '), iso = t => new Date(t).toISOString().slice(0, 10), WEEK = 'Mon Tue Wed Thu Fri Sat Sun'.split(' '), dow = d => (new Date(Date.parse(d)).getUTCDay() + 6) % 7

export default function ShiftStripes() {
  const n = screen.narrow, crew = useRecords('./crew'), swaps = useRecords('./swaps'), t = today()
  const [ym, setYm] = useState(t.slice(0, 7))
  const [day, setDay] = useState(t)
  const [edit, setEdit] = useState(null)
  const [name, setName] = useState('')
  const Y = +ym.slice(0, 4), M = +ym.slice(5) - 1, many = new Date(Date.UTC(Y, M + 1, 0)).getUTCDate(), days = Array.from({ length: many }, (_, i) => `${ym}-${String(i + 1).padStart(2, '0')}`)
  const plain = (p, d) => { const L = p.turns.length; return p.turns[((Math.round((Date.parse(d) - Date.parse(p.from)) / DAY) % L) + L) % L] }, swapped = (p, d) => swaps.get(`${p.id} ${d}`), code = (p, d) => swapped(p, d)?.code ?? plain(p, d)
  const free = d => crew.length > 1 && crew.every(p => code(p, d) === 'O'), shared = days.filter(free)
  let next = null; for (let i = 0; i < 120 && !next; i++) if (free(today(i))) next = today(i)
  const step = k => { const d = new Date(Date.UTC(Y, M + k, 1)); setYm(iso(d.getTime()).slice(0, 7)) }, inDays = next ? Math.round((Date.parse(next) - Date.parse(t)) / DAY) : null
  const who = crew.get(edit), change = x => crew.put(who.id, x), swap = p => { const c = CODES[(CODES.indexOf(code(p, day)) + 1) % 4], id = `${p.id} ${day}`; c === plain(p, day) ? swaps.remove(id) : swaps.put(id, { code: c }) }
  // Wide, a day is a leaning column. Narrow, it is a row.
  const W = screen.width, padX = n ? 16 : 44, bandH = Math.max(64, Math.min(165, (screen.height - 430) / Math.max(1, crew.length))), top = 62, u = (W - padX * 2 - 30) / many, rh = 25, H = n ? many * rh + 38 : top + crew.length * (bandH + 8) + 34
  const pick = e => { const i = Math.floor(n ? (e.y - 34) / rh : (e.x - padX - 30 + Math.max(0, e.y - top) * 0.18) / u); if (days[i]) setDay(days[i]) }
  const wide = days.map((d, i) => { const x = padX + 30 + i * u, on = d === day, we = dow(d) > 4, lean = 0.18; return <Fragment key={d}>
    {on && <Poly closed points={[[x - 2, top - 6], [x + u, top - 6], [x + u - (H - top - 26) * lean, H - 20], [x - 2 - (H - top - 26) * lean, H - 20]]} fill="#f4f4f0" opacity={0.2} />}
    {crew.map((p, k) => { const y = top + k * (bandH + 8), c = KIND[code(p, d)], s = y - top; return <Fragment key={p.id}><Poly closed points={[[x - s * lean, y], [x + u - 3 - s * lean, y], [x + u - 3 - (s + bandH) * lean, y + bandH], [x - (s + bandH) * lean, y + bandH]]} fill={c[1]} opacity={d < t ? 0.45 : 1} />{swapped(p, d) && <Circle cx={x + u / 2 - (s + 12) * lean} cy={y + 12} r={3.5} fill={c[2]} />}</Fragment> })}
    <Label x={x + u / 2 + 2} y={26} anchor="center" size={19} weight={700} color={d === t ? 'accent' : we ? 'text' : 'muted'}>{i + 1}</Label><Label x={x + u / 2 + 1} y={45} anchor="center" size={13} color={we ? 'text' : 'muted'}>{WEEK[dow(d)].slice(0, 2)}</Label>
    {free(d) && <Poly closed points={[[x - (H - top - 34) * lean, H - 28], [x + u - (H - top - 34) * lean, H - 28], [x + u - 2 - (H - top - 20) * lean, H - 20], [x - 2 - (H - top - 20) * lean, H - 20]]} fill="#7ddc8a" />}</Fragment> })
  const cw = (W - padX * 2 - 72) / Math.max(1, crew.length), tall = <>{crew.map((p, k) => <Label key={p.id} x={padX + 72 + k * cw + 4} y={22} size={16} weight={700}>{p.name}</Label>)}{days.map((d, i) => { const y = 34 + i * rh; return <Fragment key={d}>{d === day && <Rect x={padX - 6} y={y - 1} w={W - padX * 2 + 12} h={rh} fill="#f4f4f0" opacity={0.22} />}<Label x={padX} y={y + 17} size={16} weight={700} color={d === t ? 'accent' : dow(d) > 4 ? 'text' : 'muted'}>{i + 1}</Label><Label x={padX + 26} y={y + 17} size={14} color={dow(d) > 4 ? 'text' : 'muted'}>{WEEK[dow(d)]}</Label>
    {crew.map((p, k) => { const x = padX + 72 + k * cw, c = KIND[code(p, d)]; return <Fragment key={p.id}><Poly closed points={[[x + 7, y + 1], [x + cw - 3, y + 1], [x + cw - 10, y + rh - 2], [x, y + rh - 2]]} fill={c[1]} opacity={d < t ? 0.45 : 1} />{swapped(p, d) && <Circle cx={x + 16} cy={y + 12} r={3} fill={c[2]} />}</Fragment> })}{free(d) && <Rect x={W - 9} y={y + 1} w={5} h={rh - 3} fill="#7ddc8a" />}</Fragment> })}</>
  const add = () => { if (name.trim()) { setEdit(crew.add({ name: name.trim(), turns: 'DDDDDOO', from: iso(Date.parse(t) - dow(t) * DAY) })); setName('') } }
  return (
    <Col w="fill" minH={screen.height} gap={n ? 12 : 18}>
      <Draw w="fill" h={12}>{({ w }) => <><Rect x={0} y={0} w={w} h={12} fill="accent" /><Path d={Array.from({ length: Math.ceil(w / 24) + 1 }, (_, i) => `M${i * 24} 0H${i * 24 + 12}L${i * 24} 12H${i * 24 - 12}Z`).join('')} fill="#1a1a1a" /></>}</Draw>
      <Row w="fill" pad={[padX, n ? 4 : 12]} gap={12} wrap={n}><Col grow minW={n ? 340 : undefined} gap={0}><Text size={n ? 32 : 50} weight={700} leading={1.08}>{crew.length < 2 ? 'Add another person to compare' : next === null ? 'No shared day off in sight' : inDays === 0 ? 'Everyone is off today' : inDays === 1 ? 'Everyone is off tomorrow' : `Everyone is off in ${inDays} days`}</Text><Text size="lg" color="muted">{shared.length} shared {shared.length === 1 ? 'day' : 'days'} off in {MONTHS[M]}{n ? '' : ', marked green'}</Text></Col><Button kind="outline" icon="arrow-left" label="Month before" onPress={() => step(-1)} /><Text w={n ? 150 : 176} align="center" size="lg" weight={700}>{MONTHS[M]} {Y}</Text><Button kind="outline" icon="arrow-right" label="Month after" onPress={() => step(1)} /></Row>
      <Draw w="fill" h={H} label="Shifts: press a day" cursor="pointer" onPress={pick}>{n ? tall : wide}</Draw>
      <Row w="fill" grow={!n} bg="surface" pad={[padX, 22]} gap={n ? 16 : 40} align="start" wrap={n}>
        <Col w={n ? '100%' : 240} gap={2}><Text size={30} weight={700} leading={1.1}>{WEEK[dow(day)]} {+day.slice(8)} {MONTHS[+day.slice(5, 7) - 1].slice(0, 3)}</Text><Text color="muted">Press a shift to swap it. A dot marks a swap.</Text></Col>
        <Col grow minW={n ? 340 : undefined} gap={8}>{crew.map(p => { const c = KIND[code(p, day)]; return <Row key={p.id} w="fill" gap={12}><Text w={n ? 72 : 110} size="lg" weight={700} lines={1}>{p.name}</Text><Row h={38} grow bg={c[1]} pad={[14, 0]} gap={10} radius={2} onPress={() => swap(p)} label={`Swap ${c[0]}, ${p.name}`}><Text weight={700} color={c[2]}>{c[0]}</Text><Text color={c[2]} size="sm">{c[3]}</Text></Row><Button kind="quiet" icon="edit" label={`Pattern of ${p.name}`} onPress={() => setEdit(p.id)} /></Row> })}</Col>
        <Input w={n ? '100%' : 250} label="Another person" placeholder="Another person" value={name} onChange={setName} onEnter={add} end={<Icon name="plus" size={18} label="Add" color={name.trim() ? 'accent' : 'muted'} onPress={add} />} />
      </Row>
      {who && <Dialog title={who.name} onClose={() => setEdit(null)} actions={<><Button kind="danger" onPress={() => { crew.remove(who.id); setEdit(null) }}>Remove</Button><Button kind="primary" onPress={() => setEdit(null)}>Done</Button></>}>
        <Text color="muted">Turns in order, over and over. Press to change.</Text>
        <Row wrap gap={4}>{who.turns.split('').map((c, i) => <Col key={i} w={44} h={44} bg={KIND[c][1]} align="center" justify="center" radius={2} onPress={() => change({ turns: who.turns.slice(0, i) + CODES[(CODES.indexOf(c) + 1) % 4] + who.turns.slice(i + 1) })} label={`Turn ${i + 1}, ${KIND[c][0]}`}><Text size="sm" weight={700} color={KIND[c][2]}>{KIND[c][0]}</Text></Col>)}</Row>
        <Row w="fill" gap={8}><Text grow>{who.turns.length} days long</Text><Stepper value={who.turns.length} min={2} max={28} onChange={v => change({ turns: (who.turns + 'O'.repeat(28)).slice(0, v) })} /></Row>
        <Row w="fill" gap={8}><Text grow>First turn on {+who.from.slice(8)} {MONTHS[+who.from.slice(5, 7) - 1]}</Text><Button icon="arrow-left" label="A day earlier" onPress={() => change({ from: iso(Date.parse(who.from) - DAY) })} /><Button icon="arrow-right" label="A day later" onPress={() => change({ from: iso(Date.parse(who.from) + DAY) })} /></Row>
      </Dialog>}
    </Col>
  )
}
