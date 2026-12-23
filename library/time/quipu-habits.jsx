export const page = { title: 'Quipu', icon: 'sprout', about: 'A cord for each habit and a knot for each day kept', style: {
  dark: false, colors: { bg: '#e8dcc6', surface: '#f3eadb', raised: '#d9c9ab', line: '#bfa983', text: '#3a2a1a', muted: '#7b6547', accent: '#93321f', onAccent: '#fdf4e3' },
  fonts: { body: 'slab', title: 'slab' }, sizes: { xs: 12, sm: 14, md: 16, lg: 19, xl: 26 }, radius: { control: 3, card: 3 } } }
const DYES = [['Madder', '#a63a24'], ['Indigo', '#2f4a78'], ['Weld', '#c2912a'], ['Moss', '#5d7038'], ['Walnut', '#5b3a22'], ['Cochineal', '#9a2f5c'], ['Lichen', '#7d6aa0']]
// Days ago on which nothing was done, from today backwards.
const kept = (...miss) => Array.from({ length: 40 }, (_, i) => i).filter(i => !miss.includes(i)).map(i => today(-i))
export const samples = { './cords': [{ name: 'Walk before work', dye: 0, days: kept(9, 23, 24, 31) }, { name: 'Twenty pages', dye: 1, days: kept(0, 4, 5, 13, 20, 21, 22, 33) }, { name: 'Cello', dye: 2, days: kept(0, 1, 3, 6, 8, 10, 13, 15, 17, 20, 22, 24, 27, 29, 31, 34) }, { name: 'No phone in bed', dye: 3, days: kept(2, 12, 17, 18, 19, 20, 21, 26, 27, 28, 29, 30, 31, 32, 33, 34) }, { name: 'Greens at lunch', dye: 5, days: kept(0, 7, 8, 14, 15, 21, 22, 28, 29) }] }

const MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
const runOf = days => { const s = new Set(days); let i = s.has(today()) ? 0 : -1, k = 0; while (s.has(today(i))) { i--; k++ } return k }
const best = days => { let top = 0, run = 0, was = 0; for (const d of [...days].sort()) { const t = Date.parse(d) / 864e5; run = t === was + 1 ? run + 1 : 1; was = t; top = Math.max(top, run) } return top }

export default function Quipu() {
  const n = screen.narrow, cords = useRecords('./cords')
  const [open, setOpen] = useState('s1')
  const [name, setName] = useState('')
  const N = n ? 21 : 35, top = n ? 64 : 84, step = n ? 23 : Math.max(13, Math.min(17, (screen.height - 285) / N)), H = top + N * step + 34, L = n ? 42 : 70
  const spot = e => { const each = (e.w - L) / Math.max(1, cords.length); return [cords[Math.floor((e.x - L) / each)], Math.round((e.y - top) / step)] }
  const press = e => { const [c, row] = spot(e); if (!c) return; setOpen(c.id); if (row >= 0 && row < N) { const d = today(row - N + 1); cords.put(c.id, { days: c.days.includes(d) ? c.days.filter(x => x !== d) : [...c.days, d] }) } }
  // A cord is never quite straight: each row leans a little, the same way every time it is drawn.
  const lean = (k, row) => Math.sin(row * 0.33 + k * 1.9) * 3.2 + Math.sin(row * 0.12 + k) * 3
  const add = () => { if (name.trim() && cords.length < 7) { const used = cords.map(c => c.dye); setOpen(cords.add({ name: name.trim(), dye: DYES.findIndex((_, i) => !used.includes(i)), days: [] })) } setName('') }
  const sheet = ({ w }) => {
    const each = (w - L) / Math.max(1, cords.length), y0 = top - 34, sag = x => y0 + Math.sin((x - L) / (w - L) * Math.PI) * (n ? 7 : 12)
    const main = Array.from({ length: 41 }, (_, i) => { const x = L - 26 + (w - L + 20) * i / 40; return `${i ? 'L' : 'M'}${x.toFixed(1)} ${sag(x).toFixed(1)}` }).join('')
    return (
      <>
        {Array.from({ length: N }, (_, r) => { const d = today(r - N + 1), day = +d.slice(8), show = (N - 1 - r) % 7 === 0; return show && <Fragment key={r}><Line x1={L - 14} x2={w} y1={top + r * step} y2={top + r * step} stroke="line" strokeW={1} dash={[1, 6]} /><Label x={0} y={top + r * step} base="middle" size={n ? 11 : 13} color={r === N - 1 ? 'accent' : 'muted'} weight={r === N - 1 ? 700 : 400}>{r === N - 1 ? 'Today' : `${day} ${MONTHS[+d.slice(5, 7) - 1]}`}</Label></Fragment> })}
        {cords.map((c, k) => {
          const x = L + (k + 0.5) * each, ink = DYES[c.dye]?.[1] ?? '#5b3a22', s = new Set(c.days), on = c.id === open, px = r => x + lean(k, r), py = r => top + r * step
          const line = `M${x} ${sag(x)}` + Array.from({ length: N + 1 }, (_, r) => `L${px(r).toFixed(1)} ${(py(r) + (r === N ? 6 : 0)).toFixed(1)}`).join(''), W = n ? 8 : 10, kn = Math.min(step * 0.42, 6.5)
          const rows = Array.from({ length: N }, (_, r) => r).filter(r => s.has(today(r - N + 1)))
          // A knot is a fat turn of the cord with two threads showing across it.
          const knots = rows.map(r => `M${(px(r) - W).toFixed(1)} ${py(r).toFixed(1)}a${W} ${kn} 0 1 0 ${2 * W} 0a${W} ${kn} 0 1 0 ${-2 * W} 0Z`).join('') || 'M0 0', turns = rows.map(r => `M${(px(r) - W * 0.55).toFixed(1)} ${(py(r) + kn * 0.72).toFixed(1)}L${(px(r) + W * 0.25).toFixed(1)} ${(py(r) - kn * 0.85).toFixed(1)}M${(px(r) - W * 0.05).toFixed(1)} ${(py(r) + kn * 0.85).toFixed(1)}L${(px(r) + W * 0.65).toFixed(1)} ${(py(r) - kn * 0.7).toFixed(1)}`).join('') || 'M0 0'
          return <Fragment key={c.id}>
            {on && <Rect x={x - Math.min(each / 2 - 3, 46)} y={top - 14} w={Math.min(each - 6, 92)} h={N * step + 30} r={3} fill="surface" opacity={0.75} />}
            <Path d={line} stroke="#3a2a1a" strokeW={n ? 5 : 6} opacity={0.16} /><Path d={line} stroke={ink} strokeW={n ? 3.6 : 4.4} /><Path d={line} stroke="#ffffff" strokeW={1} opacity={0.35} dash={[3, 5]} />
            <Path d={knots} fill={ink} stroke="#3a2a1a" strokeW={0.8} /><Path d={turns} stroke="#ffffff" strokeW={1.1} opacity={0.5} />
            <Path d={`M${x - 9} ${sag(x) + 2}q9 -20 18 0q-9 13 -18 0`} fill={ink} stroke="#3a2a1a" strokeW={0.8} />
          </Fragment>
        })}
        <Path d={main} stroke="#6b4d2c" strokeW={n ? 9 : 13} /><Path d={main} stroke="#a37f4e" strokeW={n ? 6 : 9} /><Path d={main} stroke="#6b4d2c" strokeW={n ? 6 : 9} dash={[2, 7]} cap="butt" opacity={0.6} />
      </>)
  }
  const mine = cords.get(open)
  return (
    <Col w="fill" minH={screen.height} pad={n ? [14, 14, 28, 14] : [48, 22]} gap={n ? 8 : 6} justify="between">
      <Draw w="fill" h={H} label="Cords: press a day on one to tie or untie its knot" cursor="pointer" onPress={press}>{sheet}</Draw>
      <Row w="fill" gap={0} align="start" pad={[0, 0, 0, L]}>{cords.map(c => { const r = runOf(c.days), on = c.id === open; return <Col key={c.id} grow align="center" gap={0} pad={[3, 4]} onPress={() => setOpen(c.id)} label={`${c.name}, ${r} in a row`}><Text size={n ? 24 : 32} weight={700} leading={1.1} color={DYES[c.dye]?.[1]}>{r}</Text>{!n && <Text size="sm" align="center" weight={on ? 700 : 400} lines={1}>{c.name}</Text>}</Col> })}</Row>
      <Row w="fill" gap={n ? 10 : 24} wrap={n} minH={48}>
        {mine ? <><Text grow minW={210} size="lg"><Text weight={700}>{mine.name}</Text>, {mine.days.length} knots, {best(mine.days)} in a row at best</Text><Row gap={4}>{DYES.map(([k, ink], i) => <Col key={k} w={n ? 28 : 22} h={n ? 28 : 22} radius={14} bg={ink} border={mine.dye === i ? 'text' : ink} borderW={3} label={k} onPress={() => cords.put(mine.id, { dye: i })} />)}<Button kind="quiet" icon="trash" label={`Remove ${mine.name}`} onPress={() => cords.remove(mine.id)} /></Row></> : <Text grow color="muted">{cords.length ? 'Press a cord to choose it.' : 'Hang a first cord.'}</Text>}
        {cords.length < 7 && <Input w={n ? '100%' : 270} placeholder="Hang another cord" value={name} onChange={setName} onEnter={add} end={<Icon name="plus" size={17} label="Hang it" onPress={add} />} />}
      </Row>
    </Col>
  )
}
