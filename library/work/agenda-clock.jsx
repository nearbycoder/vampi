export const page = { title: 'Agenda Clock', icon: 'clock', about: 'A meeting drawn on the face of the clock', style: {
  dark: false, colors: { bg: '#f3f2ee', surface: '#ffffff', raised: '#e8e6df', line: '#d6d3ca', text: '#17171a', muted: '#6d6b66', accent: '#e4002b', onAccent: '#ffffff' },
  fonts: { body: 'sans', title: 'sans' }, weights: { title: 600 }, radius: { control: 6, card: 8 }, chart: ['#23395d', '#7ba6a1', '#e0a458', '#b5b1a5', '#8f5e6b', '#5c7f5f', '#c98b7a'] } }
export const samples = { './items': [
  { name: 'What changed since Monday', who: 'Amina', mins: 5, order: 1 }, { name: 'Prices for the spring range', who: 'Joel', mins: 15, order: 2 }, { name: 'Moving the warehouse', who: 'Petra', mins: 12, order: 3 },
  { name: 'Who covers Bristol', who: 'Sam', mins: 8, order: 4 }, { name: 'Decide and read back', who: 'Amina', mins: 5, order: 5 },
] }
const two = n => String(n).padStart(2, '0'), hm = ms => { const d = new Date(ms); return `${two(d.getHours())}:${two(d.getMinutes())}` }

export default function AgendaClock() {
  const items = useRecords('./items').by('order'), { chart } = useStyle(), small = screen.narrow, t = useNow(1000)
  // began: when the meeting began; ends: when each finished item did.
  const [run, setRun] = useSaved('run', null), [name, setName] = useState(''), [mins, setMins] = useState(10)
  const began = run?.began ?? t, at = run ? run.ends.length : 0, on = run && at < items.length, spans = []
  let from = began
  items.forEach((it, i) => { const done = run?.ends[i], to = done ?? Math.max(from + it.mins * 6e4, on && i === at ? t : 0); spans.push({ from, to }); from = to })
  const planned = began + items.reduce((n, i) => n + i.mins, 0) * 6e4, over = Math.round((from - planned) / 6e4), left = on ? spans[at].from + items[at].mins * 6e4 - t : 0
  const size = small ? screen.width - 40 : Math.min(520, screen.height - 120), c = size / 2, R = c - 4, deg = ms => { const d = new Date(ms); return (d.getMinutes() * 60 + d.getSeconds()) / 10 - 90 }
  const pt = (r, a) => `${(c + r * Math.cos(a * Math.PI / 180)).toFixed(1)} ${(c + r * Math.sin(a * Math.PI / 180)).toFixed(1)}`
  const slice = (s, r) => { const a = deg(s.from), sweep = Math.min(359, (s.to - s.from) / 1e4); return `M${c} ${c}L${pt(r, a)}A${r} ${r} 0 ${sweep > 180 ? 1 : 0} 1 ${pt(r, a + sweep)}Z` }
  const next = () => setRun({ ...run, ends: [...run.ends, t] })
  const swap = (i, j) => { items.put(items[i].id, { order: items[j].order }); items.put(items[j].id, { order: items[i].order }) }
  const add = () => { if (name.trim() && !items.some(i => i.name === name.trim())) items.add({ name: name.trim(), who: '', mins, order: (items.at(-1)?.order ?? 0) + 1 }); setName('') }
  const hand = (a, r, w) => <Line x1={c} y1={c} x2={+pt(r, a).split(' ')[0]} y2={+pt(r, a).split(' ')[1]} stroke="text" strokeW={w} />
  const d = new Date(t)
  return (
    <Col w="fill" minH={screen.height} align="center" justify="center" pad={small ? [20, 20] : [48, 30]}>
      <Grid w="fill" maxW={1120} cols={small ? 1 : [size, 'fill']} gap={small ? 26 : 72} align="center">
        <Draw w={size} h={size} label="Clock">
          <Circle cx={c} cy={c} r={R} fill="surface" stroke="text" strokeW={3} />
          {spans.map((s, i) => <Path key={i} d={slice(s, R - (small ? 28 : 40))} fill={chart[i % 7]} stroke="surface" strokeW={2} opacity={run && i < at ? 0.25 : 1} />)}
          {Array.from({ length: 60 }, (_, i) => { const a = i * 6, l = i % 5 === 0, p = pt(R - 6, a).split(' '), q = pt(R - (l ? 20 : 12), a).split(' '); return <Line key={i} x1={+p[0]} y1={+p[1]} x2={+q[0]} y2={+q[1]} stroke="text" strokeW={l ? 4 : 1.3} cap="butt" /> })}
          {hand(((d.getHours() % 12) * 60 + d.getMinutes()) / 2 - 90, R * 0.5, 9)}
          {hand(deg(t), R * 0.86, 5)}
          <Circle cx={c} cy={c} r={10} fill="text" />
          <Line x1={c} y1={c} x2={+pt(R * 0.8, d.getSeconds() * 6 - 90).split(' ')[0]} y2={+pt(R * 0.8, d.getSeconds() * 6 - 90).split(' ')[1]} stroke="accent" strokeW={2} />
          <Circle cx={c} cy={c} r={5} fill="accent" />
        </Draw>
        <Col gap={18}>
          <Col gap={4}>
            <Text size={small ? 26 : 34} weight={600} leading={1.12} track={-0.5}>{on ? items[at].name : run ? 'That is everything' : `Out by ${hm(from)}`}</Text>
            <Text size={16} color={on && left < 0 ? 'accent' : 'muted'}>{on ? `${left < 0 ? 'Over by' : 'Leaves'} ${Math.floor(Math.abs(left) / 6e4)}:${two(Math.floor(Math.abs(left) / 1e3) % 60)}. Meeting ends ${hm(from)}${over > 0 ? `, ${over} min late` : ''}` : run ? `Ended ${hm(from)}${over > 0 ? `, ${over} min late` : over < 0 ? `, ${-over} min early` : ''}` : `${items.length} thing${items.length === 1 ? '' : 's'} in ${items.reduce((n, i) => n + i.mins, 0)} minutes`}</Text>
          </Col>
          <Col gap={0}>
            {items.map((it, i) => (
              <Row key={it.id} w="fill" minH={small ? 52 : 46} gap={12} border="line" borders="b" opacity={run && i < at ? 0.45 : 1}>
                <Col w={12} h={12} radius={6} bg={chart[i % 7]} />
                <Col grow><Text weight={on && i === at ? 700 : 500} size={15} lines={1}>{it.name}</Text>{it.who && <Text size="sm" color="muted">{it.who}</Text>}</Col>
                {run ? <Text color="muted">{hm(spans[i].from)}</Text> : <>
                  {i > 0 && <Button kind="quiet" size="sm" icon="arrow-up" label="Earlier" onPress={() => swap(i, i - 1)} />}
                  <Stepper value={it.mins} min={1} max={45} onChange={mins => items.put(it.id, { mins })} />
                  <Button kind="quiet" size="sm" icon="close" label="Remove" onPress={() => items.remove(it.id)} /></>}
              </Row>
            ))}
            {!run && <Row w="fill" h={52} gap={10}><Entry grow size={15} placeholder="Add something to discuss" value={name} onChange={setName} onEnter={add} /><Button kind="quiet" icon="plus" label="Add" onPress={add} /></Row>}
          </Col>
          <Row gap={8}>
            {!run && <Button kind="primary" size="lg" off={!items.length} onPress={() => setRun({ began: now(), ends: [] })}>Start the meeting</Button>}
            {on && <Button kind="primary" size="lg" iconEnd="arrow-right" onPress={next}>{at === items.length - 1 ? 'Finish' : `Next: ${items[at + 1].name.split(' ').slice(0, 3).join(' ')}`}</Button>}
            {run && <Button size="lg" onPress={() => setRun(null)}>{on ? 'Stop' : 'Plan again'}</Button>}
          </Row>
        </Col>
      </Grid>
    </Col>
  )
}
