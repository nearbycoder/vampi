export const page = { title: 'Night feeds', icon: 'baby', about: 'Two big halves for a tired hand', style: {
  dark: true, colors: { bg: '#0d0202', surface: '#1d0605', raised: '#2c0a08', line: '#4d1612', text: '#ff8a6b', muted: '#bd5a45', accent: '#e2482c', onAccent: '#0d0202' },
  fonts: { body: 'rounded', title: 'rounded' }, sizes: { sm: 14, md: 16, lg: 19 }, radius: { control: 24, card: 28 } } }

const M = 6e4, base = now()
export const samples = { './feeds': [[182, 14, 'left'], [355, 18, 'right'], [520, 11, 'left'], [540, 9, 'right'], [705, 90, 'bottle'], [880, 16, 'right'], [1060, 13, 'left']].map(([ago, n, side]) => ({ at: base - ago * M, side, n })), './nappies': [{ at: base - 170 * M, kind: 'Wet' }, { at: base - 510 * M, kind: 'Both' }, { at: base - 860 * M, kind: 'Wet' }] }
const NAME = { left: 'Left', right: 'Right', bottle: 'Bottle' }
const two = n => String(n).padStart(2, '0'), clock = ms => { const d = new Date(ms); return `${two(d.getHours())}:${two(d.getMinutes())}` }
const ago = x => { const m = Math.max(0, Math.round(x)); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${two(m % 60)}` }

function Half({ side, on, next, secs, last, onPress }) {
  const narrow = screen.narrow
  return (
    <Col grow h={narrow ? 330 : Math.max(330, screen.height - 340)} radius={side === 'left' ? [150, 28, 28, 150] : [28, 150, 150, 28]} bg={on ? 'accent' : next ? 'raised' : 'surface'} border={next && !on ? 'muted' : on ? 'accent' : 'line'} borderW={2}
      align="center" justify="center" gap={8} onPress={onPress} label={`${NAME[side]} side`} motion="smooth">
      <Text size={narrow ? 26 : 34} weight={700} color={on ? 'onAccent' : 'text'}>{NAME[side]}</Text>
      <Text size={narrow ? 48 : 92} weight={300} leading={1} color={on ? 'onAccent' : 'text'}>{on ? `${Math.floor(secs / 60)}:${two(secs % 60)}` : next ? 'next' : '·'}</Text>
      <Text color={on ? 'onAccent' : 'muted'} align="center">{on ? 'press to stop' : last ? `${ago((now() - last.at) / M)} ago` : 'not yet'}</Text>
    </Col>
  )
}

export default function NightFeeds() {
  const feeds = useRecords('./feeds'), nappies = useRecords('./nappies')
  const [run, setRun] = useSaved('run', null)
  const [ml, setMl] = useSaved('ml', 90)
  const t = useNow(1000), narrow = screen.narrow, list = feeds.by('-at'), last = list[0], breast = list.find(f => f.side !== 'bottle')
  const next = !run && breast ? (breast.side === 'left' ? 'right' : 'left') : null, secs = run ? Math.round((t - run.at) / 1000) : 0
  const stop = () => { if (run && now() - run.at >= 1000) feeds.add({ at: run.at, side: run.side, n: Math.max(1, Math.round((now() - run.at) / M)) }); setRun(null) }
  const press = side => { const was = run?.side; if (run) stop(); if (was !== side) setRun({ side, at: now() }) }
  const day = list.filter(f => f.at > t - 864e5), wet = nappies.filter(n => n.at > t - 864e5), W = screen.width - (narrow ? 32 : 96)
  const all = [...day.map(f => ({ ...f, from: 'f' })), ...wet.map(n => ({ ...n, from: 'n' }))].sort((a, b) => b.at - a.at)
  return (
    <Col w="fill" minH={screen.height} pad={narrow ? [16, 20] : [48, 30]} gap={narrow ? 16 : 20}>
      <Row w="fill" align="end"><Col grow><Text color="muted">{run ? 'Feeding since' : 'Since the last feed'}</Text><Text size={narrow ? 34 : 46} weight={600} leading={1.1}>{run ? clock(run.at) : last ? ago((t - last.at) / M) : 'None yet'}</Text></Col><Text size={narrow ? 34 : 46} weight={300} leading={1.1} color="muted">{clock(t)}</Text></Row>
      <Row w="fill" gap={narrow ? 8 : 14}>{['left', 'right'].map(side => <Half key={side} side={side} on={run?.side === side} next={next === side} secs={secs} last={list.find(f => f.side === side)} onPress={() => press(side)} />)}</Row>
      <Draw w={W} h={46} label="The last twenty-four hours">
        <Line x1={0} x2={W} y1={22} y2={22} stroke="line" strokeW={2} />
        {day.map(f => { const x = W - (t - f.at) / 864e5 * W; return f.side === 'bottle' ? <Rect key={f.id} x={x - 4} y={14} w={8} h={16} r={4} stroke="text" strokeW={2} /> : <Rect key={f.id} x={x - 3} y={f.side === 'left' ? 4 : 23} w={7} h={17} r={3} fill="accent" /> })}
        <Label x={0} y={44} size={12} color="muted">a day ago</Label><Label x={W} y={44} anchor="end" size={12} color="muted">now</Label>
      </Draw>
      <Row w="fill" gap={8} wrap>
        <Row w={narrow ? W : undefined} h={56} gap={4} pad={[8, 0]} radius={28} border="line" justify="between">
          <Button kind="quiet" icon="minus" label="Less" onPress={() => setMl(Math.max(10, ml - 10))} />
          <Text w={64} align="center" weight={700}>{ml} ml</Text>
          <Button kind="quiet" icon="plus" label="More" onPress={() => setMl(Math.min(300, ml + 10))} />
          <Button h={44} onPress={() => feeds.add({ at: now(), side: 'bottle', n: ml })}>Bottle</Button>
        </Row>
        {['Wet', 'Dirty', 'Both'].map(kind => <Button key={kind} h={56} w={narrow ? (W - 16) / 3 : undefined} onPress={() => nappies.add({ at: now(), kind })}>{kind}</Button>)}
        {!narrow && <><Col grow /><Text color="muted">{day.length} feeds and {wet.length} nappies in a day</Text></>}
      </Row>
      <Col w="fill" gap={0}>
        {all.slice(0, narrow ? 5 : 8).map(e => (
        <Row key={e.from + e.id} w="fill" minH={44} gap={14} border="line" borders="t">
          <Text w={54} color="muted">{clock(e.at)}</Text><Text grow weight={600}>{e.from === 'f' ? NAME[e.side] : `Nappy, ${e.kind.toLowerCase()}`}</Text>
          <Text>{e.from === 'f' ? `${e.n} ${e.side === 'bottle' ? 'ml' : 'min'}` : ''}</Text><Button kind="quiet" icon="trash" label="Remove" onPress={() => (e.from === 'f' ? feeds : nappies).remove(e.id)} />
        </Row>))}
      </Col>
    </Col>
  )
}
