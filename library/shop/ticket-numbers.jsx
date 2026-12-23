export const page = { title: 'Now Serving', icon: 'hash', about: 'Call the next number to a free counter', style: {
  dark: true, colors: { bg: '#1236c9', surface: '#1f45de', raised: '#2f55ee', line: '#5574f3', text: '#ffffff', muted: '#c5d0ff', accent: '#ffe04a', onAccent: '#0c1f7a', deep: '#0c1f7a' },
  fonts: { body: 'geo', title: 'condensed' }, sizes: { sm: 14, md: 16, lg: 20 }, weights: { title: 700, label: 600 }, radius: { control: 10, card: 14 }, control: { h: 44, touch: 52, pad: 18 } } }
export const samples = { './line': [[412, 'A', 0, 1], [413, 'A', 2], [414, 'B', 5], [415, 'A', 6], [416, 'C', 7], [417, 'A', 9]].map(([no, kind, m, desk]) => ({ no, kind, came: now() - (14 - m) * 60000, called: desk ? now() - 4 * 60000 : null, desk: desk ?? null })), './past': [6, 4, 7, 5, 3].map((min, i) => ({ min, wait: 6 + i, day: today() })) }
const KINDS = { A: 'Parcels and returns', B: 'Repairs', C: 'Advice' }, two = n => String(n).padStart(2, '0')

export default function NowServing() {
  const line = useRecords('./line').by('came'), past = useRecords('./past')
  const [open, setOpen] = useSaved('desks', [1, 2])
  const [flash, setFlash] = useState(0)
  const t = useNow(1000), narrow = screen.narrow, d = new Date(t), at = desk => line.find(x => x.desk === desk), wait = line.filter(x => !x.desk), day = past.where({ day: today() }), pace = day.length ? day.reduce((a, p) => a + p.min, 0) / day.length : 5
  const last = line.filter(x => x.desk).sort((a, b) => b.called - a.called)[0]
  const done = desk => { const c = at(desk); if (c) { past.add({ day: today(), min: Math.max(1, Math.round((t - c.called) / 60000)), wait: Math.max(0, Math.round((c.called - c.came) / 60000)) }); line.remove(c.id) } }
  const call = desk => { done(desk); const n = wait[0]; if (n) { line.put(n.id, { desk, called: t }); setFlash(t) } }
  const take = kind => line.add({ no: Math.max(400, ...line.map(x => x.no)) + 1, kind, came: t, called: null, desk: null })
  const free = open.find(k => !at(k)), about = i => Math.max(1, Math.round((i + 1) * pace / Math.max(1, open.length))), lit = t - flash < 4000 && Math.floor(t / 500) % 2
  useKey('space', () => { const k = free ?? open[0]; if (k) call(k) })
  const big = (
    <Col grow={!narrow} w={narrow ? 'fill' : undefined} gap={narrow ? 0 : 10}>
      <Row w="fill"><Text size={narrow ? 18 : 24} weight={600} grow>Now serving</Text><Text size={narrow ? 18 : 24} weight={600}>{two(d.getHours())}:{two(d.getMinutes())}</Text></Row>
      <Text font="title" size={narrow ? 190 : 430} weight={800} leading={0.86} track={narrow ? -4 : -10} color={lit ? 'accent' : 'text'}>{last ? last.no : '—'}</Text>
      <Row w="fill" gap={16} align="center"><Text size={narrow ? 26 : 40} weight={700} color="accent">{last ? `Counter ${last.desk}` : 'Please wait'}</Text>{last && !narrow && <Text size={22} color="muted">{KINDS[last.kind]}</Text>}</Row>
    </Col>
  )
  const desks = (
    <Row w="fill" gap={narrow ? 8 : 14} align="stretch">
      {[1, 2, 3].map(k => { const c = at(k), on = open.includes(k), mins = c ? Math.floor((t - c.called) / 60000) : 0; return (
        <Col key={k} grow bg={on ? 'surface' : undefined} border={on ? undefined : 'line'} radius={14} pad={narrow ? 12 : 18} gap={narrow ? 8 : 10}>
          <Row w="fill"><Text weight={600} color="muted" grow lines={1}>{narrow ? k : `Counter ${k}`}</Text>{on && !narrow && <Text size="sm" color={mins > pace * 2 ? 'accent' : 'muted'}>{c ? `${mins} min` : 'free'}</Text>}{!c && <Icon name={on ? 'close' : 'plus'} size={16} color="muted" label={on ? `Close counter ${k}` : `Open counter ${k}`} onPress={() => setOpen(on ? open.filter(x => x !== k) : [...open, k].sort())} />}</Row>
          <Text font="title" size={narrow ? 40 : 58} weight={700} leading={1.05} color={c ? 'text' : 'muted'}>{c ? c.no : on ? 'Free' : 'Shut'}</Text>
          {on && (wait.length > 0 || c) && <Button kind={wait.length ? 'primary' : 'plain'} wide onPress={() => call(k)}>{wait.length ? 'Next' : 'Done'}</Button>}
        </Col>) })}
    </Row>
  )
  const queue = (
    <Col w={narrow ? 'fill' : 330} bg="#ffffff" radius={14} pad={narrow ? 18 : 24} gap={14}>
      <Row w="fill" align="end"><Text font="title" size={narrow ? 44 : 60} weight={800} color="deep" leading={1} grow>{wait.length} waiting</Text></Row>
      <Col w="fill" gap={0}>{wait.slice(0, narrow ? 5 : 6).map((x, i) => <Row key={x.id} w="fill" h={46} gap={12} border="#d3dcfb" borders="b"><Text font="title" size={26} weight={700} color="deep" w={54}>{x.no}</Text><Text grow lines={1} color="#4a5a9c" size={15}>{KINDS[x.kind]}</Text><Text color="deep" weight={600}>{about(i)} min</Text><Icon name="close" size={16} color="#6a78b4" label={`${x.no} left`} onPress={() => line.remove(x.id)} /></Row>)}{!wait.length && <Text color="#4a5a9c">Nobody is in line. The next number is served at once.</Text>}</Col>
      <Text color="deep" weight={600}>Take a number</Text>
      <Col w="fill" gap={8}>{Object.entries(KINDS).map(([k, v]) => <Row key={k} w="fill" h={46} pad={[16, 0]} radius={10} bg="accent" onPress={() => take(k)} label={`Take a number for ${v}`}><Text grow weight={600} color="deep">{v}</Text><Icon name="plus" size={18} color="deep" /></Row>)}</Col>
      <Text size="sm" color="#4a5a9c">{day.length} served today, {pace.toFixed(1)} minutes each{day.length ? `, after a wait of ${Math.round(day.reduce((a, p) => a + p.wait, 0) / day.length)}` : ''}</Text>
    </Col>
  )
  return narrow ? <Col w="fill" minH={screen.height} pad={[18, 20]} gap={18}>{big}{desks}{queue}</Col>
    : <Row w="fill" minH={screen.height} pad={[48, 40]} gap={48} align="stretch"><Col grow justify="between" gap={24}>{big}{desks}</Col><Col justify="center">{queue}</Col></Row>
}
