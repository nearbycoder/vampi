export const page = { title: 'Block day', icon: 'layers', about: 'Drag solid blocks of work into the day', style: {
  dark: false, colors: { bg: '#f2f0e9', surface: '#fbfaf6', raised: '#e2dfd3', line: '#c9c5b6', text: '#151515', muted: '#66635a', accent: '#d7281f', onAccent: '#ffffff' },
  fonts: { body: 'geo', title: 'geo' }, sizes: { xs: 12, sm: 13, md: 15, lg: 19, xl: 28 }, radius: { control: 0, card: 0 } } }
const INK = { red: ['#d7281f', '#ffffff'], blue: ['#1d4fa3', '#ffffff'], yellow: ['#f4c20d', '#151515'], black: ['#1a1a1a', '#f2f0e9'], white: ['#ffffff', '#151515'] }, NAMES = Object.keys(INK)
// `at` and `long` are quarters of an hour; a block without a day waits in the tray.
export const samples = { './blocks': [
  { what: 'Write chapter four', long: 10, ink: 'red', day: today(), at: 32 }, { what: 'Post', long: 2, ink: 'white', day: today(), at: 42 }, { what: 'Lunch, Ada', long: 4, ink: 'yellow', day: today(), at: 49 }, { what: 'Supervisions', long: 7, ink: 'blue', day: today(), at: 55 }, { what: 'Swim', long: 4, ink: 'black', day: today(), at: 70 },
  { what: 'Mark essays', long: 6, ink: 'blue', day: null, at: 0 }, { what: 'Invoices', long: 3, ink: 'white', day: null, at: 0 }, { what: 'Read the draft', long: 4, ink: 'red', day: null, at: 0 }, { what: 'Nap', long: 2, ink: 'yellow', day: null, at: 0 }] }
const A = 28, B = 88, show = q => `${Math.floor(q / 4)}:${String((q % 4) * 15).padStart(2, '0')}`, long = q => q < 4 ? `${q * 15} min` : `${q / 4 % 1 ? (q / 4).toFixed(q % 2 ? 2 : 1) : q / 4} h`
const MONTHS = 'January February March April May June July August September October November December'.split(' '), DAYS = 'Sunday Monday Tuesday Wednesday Thursday Friday Saturday'.split(' ')

export default function BlockDay() {
  const n = screen.narrow, blocks = useRecords('./blocks'), t = useNow(30000), [step, setStep] = useState(0), day = today(step)
  const [hold, setHold] = useState(null)
  const [sel, setSel] = useState(null)
  const [what, setWhat] = useState('')
  const mine = blocks.where({ day }), tray = blocks.filter(b => !b.day), one = blocks.get(sel), D = new Date(t), nowQ = D.getHours() * 4 + D.getMinutes() / 15
  const W = screen.width, top = n ? 84 : 0, u = n ? 13 : Math.max(9, (screen.height - 56) / (B - A)), H = (B - A) * u + 28, left = n ? 48 : 70, dw = n ? 208 : Math.round((W - 420) * 0.86), tx = left + dw + (n ? 16 : 60), tw = W - tx - (n ? 10 : 40)
  const y = q => 14 + (q - A) * u, clash = (at, len, id) => mine.some(b => b.id !== id && b.at < at + len && b.at + b.long > at), used = mine.reduce((a, b) => a + b.long, 0)
  // The tray stacks its blocks to the same scale, so what is left to place can be seen against the day.
  let ty = n ? 14 : 150; const rack = tray.map(b => { const h = Math.max(n ? 40 : 34, b.long * u); const r = { b, y: ty, h }; ty += h + 8; return r })
  const hit = e => { const m = e.x >= left && e.x <= left + dw && mine.find(b => e.y >= y(b.at) && e.y < y(b.at + b.long)); if (m) return { id: m.id, dy: e.y - y(m.at), size: e.y > y(m.at + m.long) - 9 }; const r = e.x >= tx && rack.find(r => e.y >= r.y && e.y < r.y + r.h); return r ? { id: r.b.id, dy: Math.min(e.y - r.y, r.b.long * u / 2), size: false } : null }
  const drag = e => {
    if (e.phase === 'start') { const h = hit({ x: e.x - e.dx, y: e.y - e.dy }); if (h) { setHold({ ...h, x: e.x, y: e.y }); setSel(h.id) } return }
    if (!hold) return
    const b = blocks.get(hold.id); if (!b) { setHold(null); return }
    if (e.phase === 'move') { setHold({ ...hold, x: e.x, y: e.y }); return }
    if (hold.size) { const len = Math.max(1, Math.round((e.y - y(b.at)) / u)); if (!clash(b.at, len, b.id) && b.at + len <= B) blocks.put(b.id, { long: len }) } else if (e.x < left + dw + 20) { const at = Math.max(A, Math.min(B - b.long, Math.round((e.y - hold.dy - 14) / u) + A)); if (!clash(at, b.long, b.id)) blocks.put(b.id, { day, at }); else app.notify('Something is already there') } else blocks.put(b.id, { day: null })
    setHold(null)
  }
  const press = e => setSel(hit(e)?.id ?? null), add = () => { const m = what.trim().match(/^(?:(\d+(?:\.\d+)?)\s*h\s+)?(.+)$/); if (m) { blocks.add({ what: m[2], long: Math.max(1, Math.min(32, Math.round(+(m[1] ?? 1) * 4))), ink: NAMES[blocks.length % 5], day: null, at: 0 }); setWhat('') } }
  // Puts a block into the first gap that holds it, from now on if the day is today.
  const fit = b => { for (let q = Math.max(A, step === 0 ? Math.ceil(nowQ) : A); q + b.long <= B; q++) if (!clash(q, b.long, b.id)) { blocks.put(b.id, { day, at: q }); return } app.notify('No gap that long is left') }
  const slab = (b, x, yy, w, h, ghost) => { const [bg, on] = INK[b.ink], big = Math.min(n ? 17 : 26, Math.max(13, h * 0.4)), room = Math.floor((w - 24) / (big * 0.54)), word = b.what.length > room ? `${b.what.slice(0, room - 1).trim()}…` : b.what; return <Fragment key={b.id}><Rect x={x} y={yy + 1} w={w} h={h - 2} fill={bg} opacity={ghost ? 0.85 : 1} />{b.id === sel && <Rect x={x + 3} y={yy + 4} w={w - 6} h={h - 8} stroke={on} strokeW={2} />}<Label x={x + 12} y={h > 44 ? yy + big + 8 : yy + h / 2} base={h > 44 ? undefined : 'middle'} size={big} weight={700} color={on}>{word}</Label>{h > (n ? 50 : 58) && <Label x={x + 12} y={yy + big + 27} size={13} color={on}>{long(b.long)}</Label>}</Fragment> }
  const held = hold && blocks.get(hold.id), aim = held && !hold.size && hold.x < left + dw + 20 ? Math.max(A, Math.min(B - held.long, Math.round((hold.y - hold.dy - 14) / u) + A)) : null
  const board = <>
    <Rect x={left} y={14} w={dw} h={(B - A) * u} fill="surface" />{Array.from({ length: 16 }, (_, i) => <Fragment key={i}><Line x1={left} x2={left + dw} y1={y(A + i * 4)} y2={y(A + i * 4)} stroke="line" strokeW={1} /><Label x={left - 12} y={y(A + i * 4)} base="middle" anchor="end" size={n ? 14 : 17} weight={600}>{A / 4 + i}</Label></Fragment>)}
    {mine.map(b => b.id !== hold?.id || hold.size ? slab(b, left, y(b.at), dw, (hold?.id === b.id ? Math.max(1, Math.round((hold.y - y(b.at)) / u)) : b.long) * u) : null)}
    {rack.map(({ b, y: yy, h }) => b.id !== hold?.id && slab(b, tx, yy, tw, h))}
    {aim !== null && <Rect x={left} y={y(aim)} w={dw} h={held.long * u} stroke={clash(aim, held.long, held.id) ? 'accent' : 'text'} strokeW={2} dash={[6, 5]} />}
    {held && !hold.size && slab(held, hold.x - 60, hold.y - hold.dy, n ? 170 : 260, held.long * u, true)}
    {step === 0 && nowQ > A && nowQ < B && <><Line x1={left - 8} x2={left + dw + 8} y1={y(nowQ)} y2={y(nowQ)} stroke="text" strokeW={2} /><Circle cx={left + dw + 8} cy={y(nowQ)} r={6} fill="text" /></>}
    {!tray.length && <Label x={tx} y={(n ? 14 : 150) + 16} size={14} color="muted">{n ? 'All placed' : 'Everything has a place'}</Label>}</>
  const name = DAYS[new Date(Date.parse(day)).getUTCDay()], head = <Col w={n ? '100%' : tw} gap={n ? 6 : 8}><Row w="fill" gap={4}><Text grow size={n ? 27 : 30} weight={700} leading={1.15}>{step === 0 ? 'Today' : step === 1 ? 'Tomorrow' : `${name} ${+day.slice(8)}`}</Text><Button kind="quiet" icon="arrow-left" label="Day before" onPress={() => setStep(step - 1)} /><Button kind="quiet" icon="arrow-right" label="Next day" onPress={() => setStep(step + 1)} /></Row><Text color="muted">{long(used)} placed, {long(B - A - used)} open</Text><Input w="fill" placeholder="1.5 h Call the bank" value={what} onChange={setWhat} onEnter={add} end={<Icon name="plus" size={18} label="Add a block" onPress={add} />} /></Col>
  const foot = one && <Row w={n ? '100%' : tw} gap={6} wrap bg="bg" pad={n ? [10, 8] : 0}><Text w="fill" weight={700}>{one.what}, {one.day ? `${show(one.at)} to ${show(one.at + one.long)}` : long(one.long)}</Text>{NAMES.map(k => <Col key={k} w={26} h={26} bg={INK[k][0]} border="text" borderW={k === one.ink ? 3 : 1} onPress={() => blocks.put(one.id, { ink: k })} label={`Make it ${k}`} />)}<Button size="sm" onPress={() => one.day ? blocks.put(one.id, { day: null }) : fit(one)}>{one.day ? 'To the tray' : 'Fit it in'}</Button><Button size="sm" kind="danger" icon="trash" label={`Remove ${one.what}`} onPress={() => { blocks.remove(one.id); setSel(null) }} /></Row>
  const sheet = <Draw x={0} y={0} w={W} h={H} label="Day and tray: drag the blocks" cursor="grab" onPress={press} onDrag={drag}>{board}</Draw>
  if (n) return <Col w="fill" gap={8} pad={[14, 0, 20, 0]}><Col w="fill" pad={[14, 0]} gap={8}>{head}{foot}</Col><Stack w="fill" h={H}>{sheet}</Stack></Col>
  return <Stack w="fill" h={Math.max(H, screen.height)}>{sheet}<Col x={tx} y={18} w={tw} gap={0}>{head}</Col>{foot && <Col x={tx} y={screen.height - 116} w={tw} gap={0}>{foot}</Col>}</Stack>
}
