export const page = { title: 'Day in 144', icon: 'grid', about: 'Paint a day in ten-minute squares and see where it went' }
// Colours that stand apart in light and dark alike. A square keeps the id of its kind.
const HUES = ['#4f7cd8', '#e0663c', '#3f9e74', '#d8a21c', '#b0568f', '#5aa9c4', '#8a7a68', '#c43d4b']
export const samples = { './kinds': [{ id: 's', name: 'Sleep', hue: 0 }, { id: 'w', name: 'Work', hue: 1 }, { id: 'm', name: 'Meals', hue: 3 }, { id: 'o', name: 'Out and about', hue: 2 }, { id: 'p', name: 'People', hue: 4 }, { id: 'f', name: 'Phone', hue: 7 }],
  './days': [...[[46, 21, 24, 9], [44, 0, 6, 40], [51, 0, 9, 30], [40, 24, 21, 4], [42, 22, 25, 8]].map(([s, w, v, o], i) => ({ id: today(i - 6), squares: ('s'.repeat(s) + 'mmf' + 'w'.repeat(w) + 'mmmm' + 'o'.repeat(o) + 'w'.repeat(v) + 'mmm' + 'p'.repeat(12) + 'f'.repeat(9)).padEnd(144, 's') })), { id: today(-1), squares: 's'.repeat(42) + 'mmff' + 'ooo' + 'w'.repeat(20) + 'mmmpp' + 'w'.repeat(22) + 'ff' + 'ooooo' + 'mmmm' + 'pppppppppp' + 'f'.repeat(9) + 's'.repeat(18) }, { id: today(), squares: 's'.repeat(41) + 'fmmo' + 'oo' + 'w'.repeat(8) }] }
const N = 144, MONTHS = 'January February March April May June July August September October November December'.split(' '), long = k => { const m = k * 10; return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60}` : ''}` }, show = k => `${String(Math.floor(k / 6)).padStart(2, '0')}:${k % 6}0`

export default function DayIn144() {
  const n = screen.narrow, kinds = useRecords('./kinds'), days = useRecords('./days'), t = useNow(30000), st = useStyle()
  const [back, setBack] = useState(0)
  const [brush, setBrush] = useState('w')
  const [stroke, setStroke] = useState(null)
  const [name, setName] = useState('')
  const day = today(-back), kept = (days.get(day)?.squares ?? '').slice(0, N).padEnd(N, ' '), D = new Date(t), nowK = D.getHours() * 6 + Math.floor(D.getMinutes() / 10), use = brush === ' ' || kinds.get(brush) ? brush : kinds[0]?.id ?? ' '
  const lay = (s, a, b, c) => { const [p, q] = a < b ? [a, b] : [b, a]; return s.slice(0, p) + c.repeat(q - p + 1) + s.slice(q + 1) }
  const squares = stroke ? lay(kept, stroke[0], stroke[1], use) : kept, count = c => { let k = 0; for (const x of squares) if (x === c) k++; return k }, blank = N - kinds.reduce((a, k) => a + count(k.id), 0)
  // Wide, an hour is a column of six and the day reads across; narrow, an hour is a row.
  const W = n ? screen.width - 32 : screen.width - 88, lab = n ? 34 : 0, cols = n ? 6 : 24, rows = n ? 24 : 6, gap = n ? 3 : 4, cw = (W - lab) / cols, ch = n ? 24 : Math.min(cw * 1.35, (screen.height - 480) / 6), top = n ? 0 : 26
  const spot = k => { const h = Math.floor(k / 6), m = k % 6; return n ? [lab + m * cw, h * ch] : [h * cw, top + m * ch] }
  const at = e => { const i = Math.max(0, Math.min(cols - 1, Math.floor((e.x - lab) / cw))), j = Math.max(0, Math.min(rows - 1, Math.floor((e.y - top) / ch))); return n ? j * 6 + i : i * 6 + j }
  const save = (a, b) => days.put(day, { squares: lay(kept, a, b, use) })
  const drag = e => { const k = at(e); if (e.phase === 'start') setStroke([at({ x: e.x - e.dx, y: e.y - e.dy }), k]); else if (e.phase === 'end') { if (stroke) save(stroke[0], k); setStroke(null) } else if (stroke && stroke[1] !== k) setStroke([stroke[0], k]) }
  const press = e => { const k = at(e); squares[k] === use ? days.put(day, { squares: lay(kept, k, k, ' ') }) : save(k, k) }
  const path = c => { let d = ''; for (let k = 0; k < N; k++) if (squares[k] === c) { const [x, y] = spot(k); d += `M${(x + gap / 2).toFixed(1)} ${(y + gap / 2).toFixed(1)}h${(cw - gap).toFixed(1)}v${(ch - gap).toFixed(1)}h${(gap - cw).toFixed(1)}Z` } return d || 'M0 0' }
  // The same kinds over the seven days up to this one.
  const week = Array.from({ length: 7 }, (_, i) => { const s = days.get(today(-back - 6 + i))?.squares ?? ''; return kinds.map(k => { let c = 0; for (const x of s) if (x === k.id) c++; return c }) })
  const add = () => { if (name.trim() && kinds.length < 8) { const free = HUES.findIndex((_, i) => !kinds.some(k => k.hue === i)), id = 'abcdefghijklmnopqrstuvwxyz'.split('').find(c => !kinds.get(c)); kinds.put(id, { name: name.trim(), hue: Math.max(0, free) }); setBrush(id); setName('') } }
  const drop = k => { for (const d of days) if (d.squares.includes(k.id)) days.put(d.id, { squares: d.squares.split(k.id).join(' ') }); kinds.remove(k.id) }
  const big = [...kinds].sort((a, b) => count(b.id) - count(a.id))[0], [nx, ny] = spot(nowK)
  return (
    <Col w="fill" minH={screen.height} pad={n ? [16, 18] : [44, 32]} gap={n ? 16 : 24}>
      <Row w="fill" gap={6}><Col grow gap={2}><Text size={n ? 26 : 38} weight={700} leading={1.15}>{big && count(big.id) ? `${big.name}, ${long(count(big.id))}` : 'An empty day'}</Text><Text color="muted">{back === 0 ? 'Today' : back === 1 ? 'Yesterday' : `${+day.slice(8)} ${MONTHS[+day.slice(5, 7) - 1]}`}, {blank ? `${long(blank)} not painted` : 'every square painted'}</Text></Col><Button icon="arrow-left" label="Day before" onPress={() => setBack(back + 1)} /><Button icon="arrow-right" label="Next day" off={back === 0} onPress={() => setBack(back - 1)} /></Row>
      <Draw w={W} h={top + rows * ch} label="The day: drag to paint" cursor="crosshair" onPress={press} onDrag={drag}>
        <Path d={path(' ')} fill="raised" />{kinds.map(k => <Path key={k.id} d={path(k.id)} fill={HUES[k.hue]} />)}
        {Array.from({ length: 24 }, (_, h) => n ? <Label key={h} x={0} y={h * ch + ch / 2} base="middle" size={13} color="muted">{h}</Label> : <Label key={h} x={h * cw + gap / 2} y={15} size={14} color={h % 6 ? 'muted' : 'text'} weight={h % 6 ? 400 : 700}>{h}</Label>)}
        {back === 0 && <Rect x={nx} y={ny} w={cw} h={ch} stroke="text" strokeW={2.5} />}{stroke && <Label x={Math.max(60, Math.min(W - 60, spot(stroke[1])[0]))} y={Math.max(16, spot(stroke[1])[1] - 6)} anchor="center" size={14} weight={700}>{show(Math.min(...stroke))} to {show(Math.max(...stroke) + 1)}</Label>}
      </Draw>
      <Row w="fill" gap={n ? 20 : 64} align="start" wrap={n}>
        <Col grow={!n} w={n ? '100%' : undefined} gap={2}>
          {kinds.map(k => { const c = count(k.id), on = k.id === use; return <Row key={k.id} w="fill" h={36} gap={12} bg={on ? 'raised' : undefined} radius={st.radius.control} pad={[8, 0]} onPress={() => setBrush(k.id)} label={`Paint ${k.name}`}><Col w={18} h={18} bg={HUES[k.hue]} radius={3} /><Text grow lines={1} weight={on ? 700 : 400}>{k.name}</Text><Text color={c ? 'text' : 'muted'}>{c ? long(c) : 'none'}</Text><Icon name="close" size={14} color="muted" label={`Remove ${k.name}`} onPress={() => drop(k)} /></Row> })}
          <Row w="fill" gap={8} pad={[6, 0, 0, 0]}><Button size="sm" kind={use === ' ' ? 'primary' : 'outline'} onPress={() => setBrush(' ')}>Rub out</Button>{kinds.length < 8 && <Input grow label="Another kind" placeholder="Another kind of time" value={name} onChange={setName} onEnter={add} end={<Icon name="plus" size={16} label="Add" color={name.trim() ? 'accent' : 'muted'} onPress={add} />} />}</Row>
        </Col>
        <Col w={n ? '100%' : 420} gap={8}><Text weight={600}>The week up to this day</Text><Draw w="fill" h={196}>{({ w, h }) => week.map((r, i) => { let x = 34; const y = i * 28; return <Fragment key={i}><Label x={0} y={y + 11} base="middle" size={13} color={i === 6 ? 'text' : 'muted'} weight={i === 6 ? 700 : 400}>{'SMTWTFS'[new Date(Date.parse(today(-back - 6 + i))).getUTCDay()]}</Label><Rect x={34} y={y} w={w - 34} h={22} fill="raised" />{r.map((c, k) => { const s = x, u = c / N * (w - 34); x += u; return c ? <Rect key={k} x={s} y={y} w={u} h={22} fill={HUES[kinds[k].hue]} /> : null })}</Fragment> })}</Draw></Col>
      </Row>
    </Col>
  )
}
