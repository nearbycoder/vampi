export const page = { title: 'Vocal range', icon: 'mic', about: 'Slide a song until it fits the singer', style: {
  dark: false, colors: { bg: '#e4dcef', surface: '#f2edf8', raised: '#d3c7e4', line: '#b6a5cf', text: '#2a1840', muted: '#6b5886', accent: '#6a3fb0', onAccent: '#ffffff', bad: '#c02a5b', good: '#1e7a52' },
  fonts: { body: 'geo', title: 'didone' }, sizes: { md: 15 }, radius: { control: 20, card: 0 } } }
const NOTES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'], say = m => NOTES[m % 12] + (Math.floor(m / 12) - 1), LOW = 40, HIGH = 86
export const samples = {
  './singers': [{ name: 'Noor', low: 55, high: 79, from: 58, to: 74 }, { name: 'Elif', low: 52, high: 74, from: 55, to: 70 }, { name: 'Jonas', low: 41, high: 65, from: 45, to: 61 }, { name: 'Sam', low: 46, high: 70, from: 50, to: 65 }],
  './songs': [{ name: 'Harbour Road', low: 57, high: 74, key: 9, move: 0 }, { name: 'Glasshouse', low: 52, high: 71, key: 4, move: 0 }, { name: 'Old Weather', low: 50, high: 66, key: 2, move: 0 }] }
const judge = (s, low, high) => low < s.low || high > s.high ? 'out' : low < s.from || high > s.to ? 'edge' : 'easy'
const WORDS = { easy: 'sits well', edge: 'at the edge', out: 'out of reach' }

export default function VocalRange() {
  const singers = useRecords('./singers'), songs = useRecords('./songs'), n = screen.narrow, Box = n ? Col : Row
  const [open, setOpen] = useSaved('song', 's1')
  const [who, setWho] = useState('s2')
  const grab = useRef(null), song = songs.get(open) ?? songs[0], move = song?.move ?? 0, low = (song?.low ?? 57) + move, high = (song?.high ?? 70) + move, one = singers.get(who), left = 58
  const high0 = n ? 470 : 640, y = m => 10 + (HIGH - m + 0.5) / (HIGH - LOW + 1) * (high0 - 20), at = e => HIGH + 0.5 - (e.y - 10) / (high0 - 20) * (HIGH - LOW + 1)
  // The middle of the song is put on the middle of what is comfortable, by the shortest way.
  const fit = s => songs.put(song.id, { move: Math.round((s.from + s.to) / 2 - (song.low + song.high) / 2) })
  const drag = e => {
    const m = at(e), col = Math.floor((e.x - left) / ((e.w - left) / Math.max(1, singers.length))), s = singers[col]
    if (e.phase === 'start') { if (s) setWho(s.id); const near = s && [['low', s.low], ['high', s.high], ['from', s.from], ['to', s.to]].map(([k, v]) => [Math.abs(v - m), k]).sort((a, b) => a[0] - b[0])[0]; grab.current = song && Math.abs((low + high) / 2 - m) < 2.5 ? { song: move - m } : near && near[0] < 1.6 && s.id === who ? { id: s.id, k: near[1] } : song && m > low && m < high ? { song: move - m } : null }
    else if (e.phase === 'move' && grab.current) {
      const g = grab.current, v = Math.round(Math.max(LOW, Math.min(HIGH, m)))
      if (g.k) { const x = { ...singers.get(g.id), [g.k]: v }; if (x.low <= x.from && x.from < x.to && x.to <= x.high) singers.put(g.id, { [g.k]: v }) } else songs.put(song.id, { move: Math.max(-12, Math.min(12, Math.round(g.song + m))) })
    }
  }
  return (
    <Box w="fill" minH={screen.height} gap={0} align="stretch">
      <Col grow={!n} pad={n ? [12, 14] : [44, 40]} gap={8}>
        <Row w="fill" gap={0} pad={[0, 0, 0, left]}>{singers.map(s => <Col key={s.id} grow align="center" gap={0} onPress={() => setWho(s.id)} label={s.name}><Text size={n ? 20 : 28} font="title" lines={1} color={s.id === who ? 'text' : 'muted'}>{s.name}</Text><Text size={n ? 12 : 14} lines={1} color={{ easy: 'good', edge: 'muted', out: 'bad' }[judge(s, low, high)]} weight={600}>{WORDS[judge(s, low, high)]}</Text></Col>)}</Row>
        <Draw w="fill" h={high0} cursor="pointer" label="Ranges on the keyboard" onDrag={drag} onPress={e => drag({ ...e, phase: 'start' })}>
          {({ w }) => { const cw = (w - left) / Math.max(1, singers.length), step = (high0 - 20) / (HIGH - LOW + 1); return <>
            {Array.from({ length: HIGH - LOW + 1 }, (_, i) => { const m = HIGH - i, dark = [1, 3, 6, 8, 10].includes(m % 12); return <Fragment key={m}><Rect x={0} y={y(m) - step / 2} w={dark ? 30 : 46} h={step - 1} fill={dark ? 'text' : '#ffffff'} />{m % 12 === 0 && <><Line x1={left} x2={w} y1={y(m) + step / 2} y2={y(m) + step / 2} stroke="line" strokeW={1} /><Label x={43} y={y(m)} size={11} base="middle" anchor="end" color="muted">{say(m)}</Label></>}</Fragment> })}
            {song && <Rect x={left - 6} y={y(high) - step / 2} w={w - left + 6} h={(high - low + 1) * step} r={8} fill="accent/22" stroke="accent" strokeW={2} />}
            {singers.map((s, i) => { const x = left + (i + 0.5) * cw, wide = Math.min(n ? 26 : 44, cw * 0.4), on = s.id === who; return <Fragment key={s.id}>
              <Rect x={x - wide / 2} y={y(s.high) - step / 2} w={wide} h={(s.high - s.low + 1) * step} r={wide / 2} fill={on ? 'text/35' : 'line'} /><Rect x={x - wide / 2} y={y(s.to) - step / 2} w={wide} h={(s.to - s.from + 1) * step} r={wide / 4} fill={on ? 'text' : 'muted'} />
              {on && [[s.high, -9], [s.low, 9]].map(([m, d]) => <Label key={d} x={x} y={y(m) + d + (d < 0 ? -2 : 8)} anchor="center" size={12} weight={600}>{say(m)}</Label>)}</Fragment> })}
            {song && <><Label x={n ? left + 5 : w - 10} y={y(high) + (n ? 10 : 14)} anchor={n ? 'start' : 'end'} base="middle" size={14} weight={600} color="accent">{say(high)}</Label><Label x={n ? left + 5 : w - 10} y={y(low) - (n ? 4 : 6)} anchor={n ? 'start' : 'end'} base="middle" size={14} weight={600} color="accent">{say(low)}</Label></>}
          </> }}
        </Draw>
      </Col>
      <Col w={n ? 'fill' : 380} bg="surface" pad={n ? [16, 20] : [32, 44]} gap={20}>
        {song ? <Col w="fill" gap={6}><Entry w="fill" value={song.name} label="Song" onChange={name => songs.put(song.id, { name })} size={34} font="title" />
          <Row w="fill" gap={10}><Button icon="minus" label="Down a half step" onPress={() => songs.put(song.id, { move: Math.max(-12, move - 1) })} /><Text grow align="center" size="lg" weight={600}>In {NOTES[(song.key + move + 24) % 12]}{move ? `, ${move > 0 ? 'up' : 'down'} ${Math.abs(move)}` : ', as written'}</Text><Button icon="plus" label="Up a half step" onPress={() => songs.put(song.id, { move: Math.min(12, move + 1) })} /></Row>
          <Text size="sm" color="muted">Drag the lilac band, or let a singer pull it into place.</Text></Col> : <Text color="muted">Add a song to try it on.</Text>}
        {one && <Col w="fill" gap={10} pad={[14, 0, 0, 0]} border="line" borders="t"><Row w="fill" gap={8}><Input grow label="Singer" value={one.name} onChange={name => singers.put(one.id, { name })} /><Button icon="trash" label="Remove singer" onPress={() => singers.remove(one.id)} /></Row>
          <Text color="muted">Sings {say(one.low)} to {say(one.high)}, at ease from {say(one.from)} to {say(one.to)}. Drag the ends of the bar to change them.</Text>{song && <Button kind="primary" wide onPress={() => fit(one)}>Best key for {one.name || 'this singer'}</Button>}</Col>}
        <Col w="fill" gap={0}>{songs.map(s => <Row key={s.id} w="fill" h={42} gap={8} border="line" borders="t" onPress={() => setOpen(s.id)} label={s.name}><Text grow lines={1} weight={s.id === song?.id ? 700 : 400}>{s.name || 'Untitled'}</Text><Text color="muted">{NOTES[(s.key + s.move + 24) % 12]}</Text>{s.id === song?.id && <Icon name="trash" size={15} color="muted" label="Remove song" onPress={() => songs.remove(s.id)} />}</Row>)}</Col>
        <Row w="fill" gap={8}><Button icon="plus" onPress={() => setOpen(songs.add({ name: 'New song', low: 55, high: 69, key: 0, move: 0 }))}>Song</Button><Button icon="plus" off={singers.length > 5} onPress={() => setWho(singers.add({ name: 'New', low: 48, high: 72, from: 52, to: 67 }))}>Singer</Button></Row>
      </Col>
    </Box>
  )
}
