export const page = { title: 'Day Dial', icon: 'sun', about: 'Plan twenty-four hours on a ring, and turn the ends', style: {
  dark: true, colors: { bg: '#171a2e', surface: '#20243d', raised: '#2b304e', line: '#3b4166', text: '#f3efe6', muted: '#a2a7c4', accent: '#ffcf70', onAccent: '#1d1a10', bad: '#ff9f90' },
  fonts: { body: 'rounded', title: 'rounded' }, weights: { title: 700 }, radius: { control: 18, card: 18 }, control: { h: 38, touch: 44, pad: 16 } } }
const INKS = ['#4e5a9e', '#ff9b71', '#ffcf70', '#7fd1ae', '#8ab6ff', '#e79ac0']
export const samples = { './blocks': [{ name: 'Sleep', from: 1380, long: 450, ink: 0 }, { name: 'Writing', from: 510, long: 150, ink: 1 }, { name: 'Mail and calls', from: 675, long: 60, ink: 4 }, { name: 'Lunch and a walk', from: 750, long: 60, ink: 3 }, { name: 'Drawings', from: 825, long: 165, ink: 1 }, { name: 'Children', from: 1020, long: 180, ink: 2 }, { name: 'Reading', from: 1290, long: 75, ink: 5 }] }
const D = 1440, wrap = n => ((n % D) + D) % D, hm = m => `${Math.floor(wrap(m) / 60)}:${String(Math.round(wrap(m)) % 60).padStart(2, '0')}`, span = m => `${Math.floor(m / 60) ? Math.floor(m / 60) + ' h ' : ''}${m % 60 ? m % 60 + ' min' : ''}`.trim() || '0 min'

export default function DayDial() {
  const blocks = useRecords('./blocks').by('from'), small = screen.narrow, t = useNow(30000), now0 = new Date(t).getHours() * 60 + new Date(t).getMinutes()
  const [sel, setSel] = useState(null), [held, setHeld] = useState(null), [name, setName] = useState('')
  const live = blocks.map(b => held?.id === b.id ? { ...b, from: held.from, long: held.long } : b), one = live.find(b => b.id === sel)
  const S = small ? screen.width - 32 : Math.min(640, screen.height - 70), c = S / 2, thick = small ? 46 : 68, R = c - thick / 2 - (small ? 20 : 26)
  // Midnight is at the foot of the ring, noon at the top.
  const deg = m => m / D * 360 + 90, pt = (r, m) => [c + r * Math.cos(deg(m) * Math.PI / 180), c + r * Math.sin(deg(m) * Math.PI / 180)], minute = e => wrap((Math.atan2(e.y - c, e.x - c) * 180 / Math.PI - 90) / 360 * D)
  const hit = e => { const m = minute(e), far = Math.abs(Math.hypot(e.x - c, e.y - c) - R); return far < thick && live.find(b => wrap(m - b.from) <= b.long) }, five = m => Math.round(m / 5) * 5
  const turn = e => {
    const m = minute(e)
    if (e.phase === 'start') { const b = hit(e); if (!b) return; const into = wrap(m - b.from), edge = Math.min(30, b.long / 3); setSel(b.id); setHeld({ id: b.id, from: b.from, long: b.long, from0: b.from, long0: b.long, into, end: into < edge ? 'a' : into > b.long - edge ? 'z' : 'm' }) }
    else if (held && e.phase === 'move') {
      if (held.end === 'm') setHeld({ ...held, from: wrap(five(m - held.into)) })
      else if (held.end === 'z') setHeld({ ...held, long: Math.max(15, Math.min(900, five(wrap(m - held.from0)))) })
      else { const stop = wrap(held.from0 + held.long0), long = Math.max(15, Math.min(900, five(wrap(stop - m)))); setHeld({ ...held, long, from: wrap(stop - long) }) }
    } else if (held) { blocks.put(held.id, { from: held.from, long: held.long }); setHeld(null) }
  }
  const used = Array(288).fill(0); live.forEach(b => { for (let i = 0; i < b.long / 5; i++) used[Math.floor(wrap(b.from + i * 5) / 5)]++ })
  const free = used.filter(n => !n).length * 5, twice = used.filter(n => n > 1).length * 5, here = live.find(b => wrap(now0 - b.from) < b.long), after = [...live].sort((a, b) => wrap(a.from - now0) - wrap(b.from - now0)).find(b => b.id !== here?.id)
  const add = () => { if (name.trim() && !blocks.some(b => b.name === name.trim())) { let i = 96; while (i < 276 && used[i]) i++; let n = 0; while (n < 12 && !used[(i + n) % 288]) n++; setSel(blocks.add({ name: name.trim(), from: i * 5, long: Math.max(15, n * 5), ink: blocks.length % 6 })) } setName('') }
  const show = one ?? here
  return (
    <Grid w="fill" minH={screen.height} cols={small ? 1 : [S, 'fill']} gap={small ? 18 : 70} align="center" pad={small ? [16, 18] : [56, 30]}>
      <Stack w={S} h={S} align="center" justify="center">
        <Draw x={0} y={0} w={S} h={S} onDrag={turn} onPress={e => setSel((hit(e) || {}).id ?? null)} label="The day" cursor="pointer">
          <Circle cx={c} cy={c} r={R} stroke="surface" strokeW={thick} />
          {live.map(b => <Arc key={b.id} cx={c} cy={c} r={R} from={deg(b.from) + 0.5} to={deg(b.from + b.long) - 0.5} stroke={INKS[b.ink]} strokeW={sel === b.id ? thick : thick - 12} cap="butt" opacity={!sel || sel === b.id ? 1 : 0.55} />)}
          {one && [one.from, one.from + one.long].map((m, i) => { const [x, y] = pt(R, m + (i ? -9 : 9)); return <Circle key={i} cx={x} cy={y} r={small ? 6 : 8} fill="bg" /> })}
          {Array.from({ length: 24 }, (_, h) => { const [x, y] = pt(c - (small ? 9 : 11), h * 60); return h % (small ? 3 : 1) === 0 && <Label key={h} x={x} y={y} anchor="center" base="middle" size={h % 6 ? 12 : 15} weight={h % 6 ? 500 : 800} color={h % 6 ? 'muted' : 'text'}>{h}</Label> })}
          <Line x1={pt(R - thick / 2 - 16, now0)[0]} y1={pt(R - thick / 2 - 16, now0)[1]} x2={pt(R + thick / 2, now0)[0]} y2={pt(R + thick / 2, now0)[1]} stroke="text" strokeW={3} />
        </Draw>
        <Col w={(R - thick / 2) * 1.6} align="center" gap={2}>
          <Text size={small ? 20 : 28} weight={800} align="center" leading={1.1}>{show ? show.name : 'Free'}</Text>
          <Text size={small ? 15 : 18} color="muted" align="center">{show ? `${hm(show.from)} to ${hm(show.from + show.long)}` : after ? `until ${hm(after.from)}` : 'all day'}</Text>
          {show && <Text size={small ? 15 : 18} color="accent" weight={700}>{one ? span(show.long) : `${span(wrap(show.from + show.long - now0))} left`}</Text>}
        </Col>
      </Stack>
      <Col gap={18} w="fill">
        <Text size={small ? 22 : 30} weight={800} leading={1.15}>{twice ? `${span(twice)} is planned twice` : `${span(free)} is still yours`}</Text>
        <Col w="fill" gap={0}>
          {live.map(b => (
            <Row key={b.id} w="fill" minH={46} gap={12} border="line" borders="b" onPress={() => setSel(sel === b.id ? null : b.id)} label={b.name}>
              <Col w={14} h={14} radius={7} bg={INKS[b.ink]} /><Text grow size={16} weight={sel === b.id ? 800 : 600} lines={1}>{b.name}</Text><Text size={15} color="muted">{hm(b.from)}</Text><Text size={15} color="muted" w={82} align="right">{span(b.long)}</Text>
            </Row>
          ))}
          <Row w="fill" h={50} gap={12}><Icon name="plus" size={16} color="muted" label="Add" onPress={add} /><Entry grow size={16} placeholder="Put something in the first gap" value={name} onChange={setName} onEnter={add} /></Row>
        </Col>
        {one ? <Row gap={8} wrap>{INKS.map((k, i) => <Col key={k} w={34} h={34} radius={17} bg={k} border={one.ink === i ? 'text' : k} borderW={3} onPress={() => blocks.put(one.id, { ink: i })} label={`Colour ${i + 1}`} />)}<Button kind="danger" icon="trash" onPress={() => { blocks.remove(one.id); setSel(null) }}>Remove</Button></Row> : <Text color="muted" size={15}>Drag a block round the ring, or one of its ends.</Text>}
      </Col>
    </Grid>
  )
}
