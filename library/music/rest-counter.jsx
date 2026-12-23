export const page = { title: 'Rest counter', icon: 'hourglass', about: 'Count forty bars of rest and come in on time', style: {
  dark: false, colors: { bg: '#ffffff', surface: '#f3f3f1', raised: '#e7e7e4', line: '#cfcfca', text: '#0a0a0a', muted: '#63635f', accent: '#0a0a0a', onAccent: '#ffffff' },
  fonts: { body: 'serif', title: 'didone' }, sizes: { md: 17, sm: 14, lg: 20 }, radius: { control: 0, card: 0 } } }
export const samples = {
  './rests': [['Letter A', 24, '4/4', 'Oboe solo, then two bars', 'Trombone 2, forte'], ['After the pause', 41, '3/4', 'Horns enter, count four', 'Soft, with the bassoons'], ['Letter F', 16, '6/8', 'Timpani roll', 'Straight in, top of the chord'], ['Finale, bar 88', 63, '2/2', 'Strings climb for eight', 'With trumpets']].map(([name, bars, meter, cue, entry], at) => ({ name, bars, meter, cue, entry, at, held: 0 })) }

export default function RestCounter() {
  const rests = useRecords('./rests', { sort: 'at' }), n = screen.narrow
  const [open, setOpen] = useSaved('open', 's1')
  const [bar, setBar] = useSaved('bar', 0)
  const [up, setUp] = useSaved('up', true)
  const [list, setList] = useState(false)
  const i = Math.max(0, rests.findIndex(r => r.id === open)), r = rests[i], left = r ? r.bars - bar : 0, play = r && bar > r.bars, beats = Number(r?.meter.split('/')[0]) || 4
  const next = () => { if (!r) return; if (play) { const to = rests[i + 1] ?? rests[0]; setOpen(to.id); setBar(0) } else setBar(bar + 1) }
  const go = id => { setOpen(id); setBar(0); setList(false) }
  useKey('space', next); useKey('right', next); useKey('left', () => setBar(Math.max(0, bar - 1)))
  // The page warms as the entry comes near, so it can be read from the corner of an eye.
  const bg = play ? '#e02314' : !bar ? '#ffffff' : left < 1 ? '#ff7a1a' : left < 4 ? '#ffc21a' : left < 8 ? '#ffee8f' : '#ffffff', ink = play ? '#ffffff' : '#0a0a0a', soft = play ? '#ffffff' : left < 8 && bar ? '#3a2a00' : 'muted'
  const show = !r ? '' : play ? 'Play' : bar === 0 ? String(r.bars) : String(up ? bar : left + 1), one = r
  return (
    <Stack w="fill" h={screen.height} bg={bg} motion="smooth">
      <Col w="fill" h="fill" pad={n ? [18, 18] : [48, 34]} gap={0}>
        <Row w="fill" gap={12}><Col grow gap={0} onPress={() => setList(true)} label="All rests"><Text size={n ? 'lg' : 28} color={ink} lines={1}>{r ? r.name : 'No rests yet'}</Text>{r && <Text color={soft}>{r.bars} bars of {r.meter}</Text>}</Col>
          <Button kind="quiet" color={ink} onPress={() => setUp(!up)}>{up ? 'Counting up' : 'Counting down'}</Button><Button kind="quiet" icon="undo" label="One bar back" color={ink} onPress={() => setBar(Math.max(0, bar - 1))} /></Row>
        <Col grow w="fill" align="center" justify="center" gap={0} onPress={next} label="Next bar">
          <Text font="title" weight={700} size={show.length > 3 ? (n ? 150 : 340) : n ? 250 : 460} leading={1.3} color={ink}>{show}</Text>
          {r && <Draw w={n ? 340 : 620} h={34} label="Beats of the bar">{({ w }) => Array.from({ length: Math.min(12, beats) }, (_, k) => <Circle key={k} cx={w / 2 + (k - (Math.min(12, beats) - 1) / 2) * (n ? 24 : 40)} cy={17} r={k ? 4 : 8} fill={ink} />)}</Draw>}
        </Col>
        {r ? <Col w="fill" gap={n ? 12 : 18}>
          <Row w="fill" align="end" gap={20}><Col grow gap={0}><Text color={soft} size="sm">{play ? 'Your entry' : 'Listen for'}</Text><Text size={n ? 22 : 32} color={ink} leading={1.2}>{play ? r.entry : r.cue || 'Nothing written'}</Text></Col>{!n && <Text size={24} color={ink}>{!bar ? 'Press anywhere on the first bar' : play ? 'Press for the next rest' : left ? `${left} after this one` : 'Next bar is yours'}</Text>}</Row>
          <Draw w="fill" h={n ? 26 : 34} label="Bars passed">{({ w, h }) => { const g = w / r.bars; return Array.from({ length: r.bars }, (_, k) => <Rect key={k} x={k * g} y={k % 8 ? h * 0.35 : 0} w={Math.max(1.5, g - (r.bars > 60 && n ? 2 : 3))} h={k % 8 ? h * 0.65 : h} fill={k < bar ? ink : play ? '#ffffff70' : '#0a0a0a30'} />) }}</Draw>
        </Col> : <Button kind="primary" size="lg" onPress={() => setList(true)}>Write in a rest</Button>}
      </Col>
      {list && <Sheet title="Rests in this part" onClose={() => setList(false)}>
        {rests.map(x => <Row key={x.id} w="fill" gap={12} pad={[0, 10]} border="line" borders="bottom" onPress={() => go(x.id)} label={`Count ${x.name}`}><Text w={52} font="title" weight={700} size={28}>{x.bars}</Text><Col grow gap={0}><Text weight={x.id === r?.id ? 700 : 400}>{x.name}</Text><Text size="sm" color="muted" lines={1}>{x.cue || 'No cue'}</Text></Col><Text color="muted">{x.meter}</Text><Icon name="trash" size={17} color="muted" label={`Remove ${x.name}`} onPress={() => rests.remove(x.id)} /></Row>)}
        {one && <Col w="fill" gap={8}><Row w="fill" gap={8}><Input grow label="Where" value={one.name} onChange={name => rests.put(one.id, { name })} /><Select w={92} value={one.meter} options={['2/2', '2/4', '3/4', '4/4', '5/4', '6/8', '9/8', '12/8']} onChange={meter => rests.put(one.id, { meter })} /></Row>
          <Row w="fill"><Text grow>Bars of rest</Text><Stepper value={one.bars} min={1} max={200} onChange={bars => { rests.put(one.id, { bars }); setBar(0) }} /></Row>
          <Input w="fill" label="Cue" placeholder="What to listen for" value={one.cue} onChange={cue => rests.put(one.id, { cue })} /><Input w="fill" label="Entry" placeholder="How you come in" value={one.entry} onChange={entry => rests.put(one.id, { entry })} /></Col>}
        <Button icon="plus" kind="primary" onPress={() => { setOpen(rests.add({ name: 'New rest', bars: 16, meter: '4/4', cue: '', entry: '', at: rests.length ? rests.at(-1).at + 1 : 0 })); setBar(0) }}>Add a rest</Button></Sheet>}
    </Stack>
  )
}
