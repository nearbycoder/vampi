export const page = { title: 'Lead chart', icon: 'grid', about: 'Chord charts in chalk, moved to any key', style: {
  dark: true, colors: { bg: '#25332d', surface: '#2d3d36', raised: '#374a42', line: '#5b7167', text: '#f3f1e6', muted: '#a9bdb1', accent: '#ffd978', onAccent: '#25332d', bad: '#ff9d8a' },
  fonts: { body: 'hand', title: 'hand' }, sizes: { xs: 17, sm: 19, md: 22, lg: 27, xl: 32, title: 40 }, radius: { control: 4, card: 4 }, control: { h: 40 } } }
export const samples = { './charts': [
  { title: 'Blues for the 7:42', key: 'F', bpm: 132, bars: 'F7|Bb7|F7|Cm7 F7|Bb7|Bb7|F7|D7|Gm7|C7|F7 D7|Gm7 C7', marks: {} },
  { title: 'Slow Tuesday', key: 'Eb', bpm: 72, bars: 'Ebmaj7|Cm7|Fm7|Bb7|Gm7|C7|Fm7 Bb7|Ebmaj7|Abmaj7|Abm6|Gm7|C7|Fm7|Bb7|Ebmaj7 C7|Fm7 Bb7', marks: { 0: 'A', 8: 'B' } },
  { title: 'Lanterns', key: 'Am', bpm: 118, bars: 'Am|Am|Dm|Am|Bm7b5|E7|Am|E7', marks: { 0: 'A' } } ] }
const SHARPS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'], FLATS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
const at = r => Math.max(SHARPS.indexOf(r), FLATS.indexOf(r)), flatKey = k => ['F', 'Bb', 'Eb', 'Ab', 'Db', 'Gb', 'Dm', 'Gm', 'Cm', 'Fm', 'Bbm', 'Ebm'].includes(k)
const each = (text, f) => text.replace(/[A-G][#b]?/g, (r, i, all) => /[a-z#0-9]/.test(all[i - 1] ?? ' ') ? r : f(at(r), r))
const moveKey = (key, d) => { const m = key.endsWith('m'), i = (at(m ? key.slice(0, -1) : key) + d + 12) % 12, f = FLATS[i] + (m ? 'm' : ''); return flatKey(f) || !SHARPS.includes(FLATS[i]) && i !== 6 ? f : SHARPS[i] + (m ? 'm' : '') }
const DEGREES = ['1', 'b2', '2', 'b3', '3', '4', '#4', '5', 'b6', '6', 'b7', '7']

export default function LeadChart() {
  const charts = useRecords('./charts'), n = screen.narrow
  const [open, setOpen] = useSaved('open', 's2')
  const [pick, setPick] = useState(null)
  const [numbers, setNumbers] = useState(false)
  const [beat, setBeat] = useState(null)
  const one = charts.get(open) ?? charts[0], bars = one?.bars.split('|') ?? [], put = f => charts.put(one.id, f), root = one ? at(one.key.replace('m', '')) : 0
  useInterval(() => setBeat(b => (b + 1) % (bars.length * 4)), beat !== null && one ? 60000 / one.bpm : null)
  const shift = d => { const key = moveKey(one.key, d), names = flatKey(key) ? FLATS : SHARPS; put({ key, bars: each(one.bars, i => names[(i + d + 12) % 12]) }) }
  const setBar = (i, v) => put({ bars: bars.map((b, k) => k === i ? v.replace(/\|/g, '') : b).join('|') })
  const show = b => numbers ? each(b, i => DEGREES[(i - root + 12) % 12]).replace(/maj7/g, '^').replace(/m(?!a)/g, '-') : b
  const cut = () => { const next = bars.filter((_, k) => k !== pick); put({ bars: next.length ? next.join('|') : '%' }); setPick(null) }
  const fresh = () => { setOpen(charts.add({ title: 'New tune', key: 'C', bpm: 100, bars: 'C|F|G7|C', marks: { 0: 'A' } })); setPick(0) }
  if (!one) return <Col w="fill" minH={screen.height} justify="center" align="center" gap={14}><Text size="title" weight={700}>The board is clean</Text><Button kind="primary" onPress={fresh}>Write a chart</Button></Col>
  return (
    <Col w="fill" minH={screen.height} gap={n ? 14 : 24} pad={n ? [14, 16] : [64, 36]}>
      <Row w="fill" gap={12} align="end">
        <Entry grow value={one.title} label="Title" onChange={title => put({ title })} size={n ? 38 : 64} weight={700} />
        <Col align="center" gap={0} onPress={() => setBeat(beat === null ? 0 : null)} label={beat === null ? 'Read along' : 'Stop'}><Icon name={beat === null ? 'play' : 'stop'} size={n ? 26 : 34} color="accent" /></Col>
      </Row>
      <Row w="fill" gap={n ? 6 : 10} wrap>
        <Button icon="chevron-down" label="Down a half step" onPress={() => shift(-1)} /><Text w={64} align="center" size="xl" weight={700} color="accent">{one.key}</Text><Button icon="chevron-up" label="Up a half step" onPress={() => shift(1)} />
        <Button kind={numbers ? 'primary' : 'plain'} onPress={() => setNumbers(!numbers)}>Numbers</Button>
        <Button icon="minus" label="Slower" onPress={() => put({ bpm: Math.max(40, one.bpm - 4) })} /><Text w={78} align="center">{one.bpm} bpm</Text><Button icon="plus" label="Faster" onPress={() => put({ bpm: Math.min(300, one.bpm + 4) })} />
      </Row>
      <Grid cols={4} gap={[0, n ? 14 : 22]}>
        {bars.map((b, i) => { const words = show(b).split(' ').filter(Boolean), now = beat !== null && Math.floor(beat / 4) === i, mark = one.marks?.[i], last = i === bars.length - 1; return (
          <Stack key={i} h={n ? 78 : 102} border={now ? 'accent' : 'text'} borders={last || i % 4 === 3 ? 'lr' : 'l'} borderW={last || i % 4 === 3 ? 2.5 : 2} bg={pick === i ? 'raised' : now ? 'accent/15' : undefined} onPress={() => setPick(pick === i ? null : i)} label={`Bar ${i + 1}`}>
            {mark && <Stack x={4} y={-8} w={26} h={26} border="accent" borderW={2} bg="bg" align="center" justify="center"><Text size={20} weight={700} color="accent" leading={1}>{mark}</Text></Stack>}
            <Row w="fill" h="fill" pad={n ? [5, 0] : [16, 0]} justify={words.length > 1 ? 'between' : 'start'}>{words.map((w, k) => <Text key={k} weight={700} size={n ? (words.length > 1 ? (b.length > 8 ? 16 : 20) : w.length > 4 ? 22 : 30) : words.length > 1 ? 38 : 50} leading={1.2}>{w}</Text>)}</Row>
            {now && <Row x={8} y={n ? 66 : 88} gap={5}>{[0, 1, 2, 3].map(k => <Col key={k} w={7} h={7} radius={4} bg={k <= beat % 4 ? 'accent' : 'line'} />)}</Row>}
          </Stack>) })}
      </Grid>
      {pick !== null && bars[pick] !== undefined && <Row w="fill" gap={8} wrap enter="fade">
        <Text>Bar {pick + 1}</Text><Input w={n ? 170 : 260} focus label="Chords in this bar" placeholder="Dm7 G7" value={bars[pick]} onChange={v => setBar(pick, v)} onEnter={() => setPick((pick + 1) % bars.length)} />
        <Input w={64} label="Letter" placeholder="A" value={one.marks?.[pick] ?? ''} onChange={v => put({ marks: { ...one.marks, [pick]: v.slice(-1).toUpperCase() } })} />
        <Button icon="copy" label="Repeat this bar" onPress={() => { put({ bars: [...bars.slice(0, pick + 1), bars[pick], ...bars.slice(pick + 1)].join('|') }); setPick(pick + 1) }} /><Button icon="trash" label="Remove bar" onPress={cut} />
      </Row>}
      {!n && <Space />}
      <Row w="fill" gap={n ? 8 : 12} wrap><Button kind="outline" icon="plus" onPress={() => { put({ bars: one.bars + '|' + bars.slice(-4).join('|') }); setPick(bars.length) }}>Four more bars</Button>
        {charts.map(c => <Text key={c.id} size="lg" weight={c.id === one.id ? 700 : 400} color={c.id === one.id ? 'accent' : 'muted'} onPress={() => { setOpen(c.id); setPick(null); setBeat(null) }}>{c.title || 'Untitled'}</Text>)}
        <Button kind="quiet" icon="plus" label="New chart" onPress={fresh} /><Button kind="quiet" icon="trash" label="Remove chart" onPress={() => charts.remove(one.id)} /></Row>
    </Col>
  )
}
