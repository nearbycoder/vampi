export const page = { title: 'Week tide', icon: 'wave', about: 'How full each day is, and what could float to a quieter one', style: {
  dark: false, colors: { bg: '#e4f0ee', surface: '#f5fbfa', raised: '#cfe3e1', line: '#a9cbc9', text: '#0f3440', muted: '#4b6f76', accent: '#0d6e83', onAccent: '#ffffff' },
  fonts: { body: 'rounded', title: 'rounded' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 26 }, radius: { control: 10, card: 14 } } }
export const samples = { './loads': [{ day: 0, hours: 3, what: 'Budget review' }, { day: 0, hours: 2, what: 'One to ones' }, { day: 1, hours: 4, what: 'Workshop, Ghent' }, { day: 1, hours: 3, what: 'Train both ways' }, { day: 1, hours: 2, what: 'Write it up' }, { day: 2, hours: 2.5, what: 'Interviews' }, { day: 3, hours: 5, what: 'Draft chapter four' }, { day: 3, hours: 1, what: 'Dentist' }, { day: 4, hours: 1.5, what: 'Post and invoices' }, { day: 5, hours: 2, what: 'Football with Nils' }] }
const DAYS = 'Monday Tuesday Wednesday Thursday Friday Saturday Sunday'.split(' '), SHADES = ['#0d6e83', '#1b8498', '#2f9bac', '#0a5b72']
const long = h => `${+h.toFixed(1)} h`, read = t => { const m = t.trim().match(/^(\d+(?:[.,]\d+)?)\s*h?\s+(.+)$/i), h = m && parseFloat(m[1].replace(',', '.')); return m && h > 0 && h <= 16 ? { hours: Math.round(h * 4) / 4, what: m[2] } : null }

export default function WeekTide() {
  const n = screen.narrow, loads = useRecords('./loads'), here = (new Date(useNow(60000)).getDay() + 6) % 7
  const [mark, setMark] = useSaved('high water', 7)
  const [day, setDay] = useState(here)
  const [hold, setHold] = useState(null)
  const [words, setWords] = useState('')
  const sums = DAYS.map((_, d) => loads.filter(l => l.day === d).reduce((a, l) => a + l.hours, 0)), top = Math.max(mark + 2, ...sums.map(s => s * 1.12)) + 1.7, list = loads.where({ day }), H = n ? 330 : screen.height - 300, item = read(words), over = sums.map((s, d) => [s - mark, d]).filter(([x]) => x > 0).sort((a, b) => b[0] - a[0])[0]
  const add = () => { if (!item) return; loads.add({ day, ...item }); setWords('') }, FOOT = 34
  const stack = d => { let up = 0; return loads.filter(l => l.day === d).map(l => { const o = { ...l, from: up, to: up + l.hours }; up = o.to; return o }) }
  const y = (h, hours) => (h - FOOT) - hours / top * (h - FOOT), dayAt = e => Math.max(0, Math.min(6, Math.floor(e.x / e.w * 7))), hoursAt = e => (e.h - FOOT - e.y) / (e.h - FOOT) * top
  // Take hold of a thing and let it go over another day.
  const drag = e => { if (e.phase === 'start') { const l = stack(dayAt(e)).find(s => hoursAt(e) >= s.from && hoursAt(e) < s.to); setHold(l ? { id: l.id, x: e.x, y: e.y, d: l.day } : null) } else if (hold && e.phase === 'move') setHold({ ...hold, x: e.x, y: e.y, d: dayAt(e) }); else if (e.phase === 'end') { if (hold) { loads.put(hold.id, { day: hold.d }); setDay(hold.d) } setHold(null) } }
  // The heaviest day gives its smallest load to the emptiest one. It must be lighter for it, and only days to come count.
  const ease = () => { if (!over) return; const d = over[1], small = loads.where({ day: d }).sort((a, b) => a.hours - b.hours)[0], to = sums.map((s, k) => [s, k]).filter(([, k]) => k !== d && k < 6 && (k >= here || d < here)).sort((a, b) => a[0] - b[0])[0]; if (small && to && to[0] + small.hours < sums[d]) { loads.put(small.id, { day: to[1] }); setDay(to[1]) } }
  const sea = ({ w, h }) => {
    const u = w / 7, pts = [[-u / 2, sums[0]], ...sums.map((s, d) => [(d + 0.5) * u, s]), [w + u / 2, sums[6]]], wave = k => pts.map(([x, s], i) => { if (!i) return `M${x} ${y(h, s * k + 0.35)}`; const [px, ps] = pts[i - 1], mx = (px + x) / 2; return `C${mx} ${y(h, ps * k + 0.35)} ${mx} ${y(h, s * k + 0.35)} ${x} ${y(h, s * k + 0.35)}` }).join('') + `V${h}H0Z`, held = hold && loads.get(hold.id)
    return (
      <>
        <Path d={wave(1.12)} fill="#bfdedd" motion="smooth" /><Path d={wave(1)} fill={{ from: '#8cc6cc', to: '#4fa3b3', angle: 180 }} motion="smooth" />
        <Rect x={day * u} y={0} w={u} h={h - FOOT} fill="#ffffff" opacity={0.28} />{hold && <Rect x={hold.d * u} y={0} w={u} h={h - FOOT} fill="#ffffff" opacity={0.35} />}
        {DAYS.map((_, d) => stack(d).map((l, k) => { if (l.id === hold?.id) return null; const a = y(h, l.to), b = y(h, l.from), room = b - a - 3; return <Fragment key={l.id}><Rect x={d * u + (n ? 3 : 8)} y={a + 1.5} w={u - (n ? 6 : 16)} h={room} r={n ? 5 : 9} fill={SHADES[k % 4]} motion="smooth" />{!n && room > 18 && <Label x={d * u + 18} y={a + Math.min(20, room / 2 + 5)} size={13} weight={600} color="#ffffff">{l.what.length * 7 > u - 40 ? `${l.what.slice(0, Math.floor((u - 48) / 7)).trim()}…` : l.what}</Label>}{!n && room > 40 && <Label x={d * u + 18} y={a + 37} size={13} color="#d3ecef">{long(l.hours)}</Label>}</Fragment> }))}
        <Line x1={0} x2={w} y1={y(h, mark)} y2={y(h, mark)} stroke="#d1495b" strokeW={2} dash={[2, 7]} /><Label x={w - 8} y={y(h, mark) - 8} anchor="end" size={13} weight={600} color="#b23548">High water, {String(mark)} h</Label>
        {DAYS.map((k, d) => <Label key={k} x={(d + 0.5) * u} y={h - 11} anchor="center" size={n ? 13 : 15} weight={700} color={d === here ? '#ffffff' : 'text'}>{n ? k.slice(0, 2) : k}</Label>)}
        {sums.map((s, d) => s > 0 && <Label key={d} x={(d + 0.5) * u} y={y(h, s * 1.12 + 0.35) - (n ? 8 : 10)} anchor="center" size={n ? 13 : 16} weight={700} color={s > mark ? '#b23548' : 'text'}>{+s.toFixed(1)}</Label>)}
        {held && <Fragment><Rect x={hold.x - 66} y={hold.y - 20} w={132} h={40} r={12} fill="#0f3440" /><Label x={hold.x} y={hold.y} base="middle" anchor="center" size={13} weight={600} color="#ffffff">{held.what.slice(0, 17)}</Label></Fragment>}
      </>)
  }
  const Side = n ? Col : Row
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Row w="fill" pad={n ? [16, 18, 10, 18] : [30, 44, 12, 44]} gap={14} wrap={n}><Col grow minW={220} gap={2}><Text size={n ? 27 : 36} weight={700} leading={1.15}>{over ? `${DAYS[over[1]]} is ${long(over[0])} over` : 'No day is over its mark'}</Text><Text color="muted">{long(sums.reduce((a, b) => a + b, 0))} in the week</Text></Col>{over && <Button kind="primary" size="lg" icon="wave" onPress={ease}>Even it out</Button>}</Row>
      <Draw w="fill" h={H} label="Week: drag a thing to another day" cursor="grab" onPress={e => setDay(dayAt(e))} onDrag={drag}>{sea}</Draw>
      <Side w="fill" grow bg="surface" pad={n ? [16, 18] : [44, 22]} gap={n ? 16 : 48} align="start">
        <Col w={n ? '100%' : 340} gap={10}><Text size="lg" weight={700}>{DAYS[day]}, {long(sums[day])}</Text><Input placeholder="1.5 h Call the bank" value={words} onChange={setWords} onEnter={add} end={<Icon name="plus" size={18} label="Add" color={item ? 'accent' : 'muted'} onPress={add} />} /><Row w="fill"><Text grow size="sm" color="muted">Hours a day can hold</Text><Stepper value={mark} min={1} max={14} onChange={setMark} /></Row></Col>
        <Col grow={!n} w={n ? '100%' : undefined} gap={0}>{list.map(l => <Row key={l.id} w="fill" minH={n ? 48 : 40} gap={8} border="line" borders="b"><Text w={50} weight={700}>{long(l.hours)}</Text><Text grow>{l.what}</Text><Button kind="quiet" size="sm" icon="arrow-left" label={`${l.what} a day earlier`} off={day === 0} onPress={() => loads.put(l.id, { day: day - 1 })} /><Button kind="quiet" size="sm" icon="arrow-right" label={`${l.what} a day later`} off={day === 6} onPress={() => loads.put(l.id, { day: day + 1 })} /><Button kind="quiet" size="sm" icon="close" label={`Remove ${l.what}`} onPress={() => loads.remove(l.id)} /></Row>)}{!list.length && <Text color="muted">Slack water. Nothing is planned.</Text>}</Col>
      </Side>
    </Col>
  )
}
