export const page = { title: 'Patch cables', icon: 'plug', about: 'Wire a modular synth on paper and see what would sound', style: {
  dark: false, colors: { bg: '#c9ccca', surface: '#e3e5e2', raised: '#d5d8d5', line: '#a4a9a6', text: '#1a1d1c', muted: '#565d5a', accent: '#d4341c', onAccent: '#ffffff', good: '#22713f' },
  fonts: { body: 'condensed', title: 'condensed' }, sizes: { sm: 15, md: 17, lg: 21 }, radius: { control: 3, card: 3 } } }
const MODULES = [
  { id: 'CLK', name: 'Clock', in: [], out: ['pulse'] }, { id: 'SEQ', name: 'Sequencer', in: ['clock'], out: ['pitch', 'gate'] }, { id: 'LFO', name: 'Slow wave', in: [], out: ['sine', 'square'] }, { id: 'ENV', name: 'Envelope', in: ['gate'], out: ['level'] },
  { id: 'VCO', name: 'Oscillator', in: ['pitch', 'bend'], out: ['saw', 'pulse'] }, { id: 'VCF', name: 'Filter', in: ['sound', 'cutoff'], out: ['out'] }, { id: 'VCA', name: 'Amplifier', in: ['sound', 'level'], out: ['out'] }, { id: 'OUT', name: 'Output', in: ['left', 'right'], out: [] } ]
const INKS = ['#d4341c', '#f0b21a', '#1c5fb0', '#22713f', '#1a1d1c', '#e77fa0'], nameOf = m => MODULES.find(x => x.id === m).name
export const samples = { './patches': [
  { name: 'Plucked bass', wires: ['CLK.pulse>SEQ.clock', 'SEQ.pitch>VCO.pitch', 'SEQ.gate>ENV.gate', 'VCO.saw>VCF.sound', 'ENV.level>VCF.cutoff', 'VCF.out>VCA.sound', 'ENV.level>VCA.level', 'VCA.out>OUT.left'] },
  { name: 'Slow drone', wires: ['LFO.sine>VCF.cutoff', 'LFO.square>VCO.bend', 'VCO.saw>VCF.sound', 'VCF.out>OUT.left', 'VCO.pulse>OUT.right'] }, { name: 'First try', wires: ['VCO.saw>VCA.sound', 'VCA.out>OUT.left'] } ] }
const cut = w => w.split('>').map(j => j.split('.'))

// Follows the wires back from the output: what is reached is what can be heard.
const trace = wires => {
  const live = new Set(['OUT']); let grew = true
  while (grew) { grew = false; for (const w of wires) { const [[a], [b]] = cut(w); if (live.has(b) && !live.has(a)) { live.add(a); grew = true } } }
  const into = (m, j) => wires.some(w => w.endsWith(`>${m}.${j}`)), sound = wires.some(w => /^(VCO|VCF|VCA)\.\w+>OUT/.test(w)) && live.has('VCO'), say = []
  if (!wires.length) return { live: new Set(), sound: false, say: ['No cables yet. Press an output, then an input.'] }
  if (!sound) say.push('No sound reaches the output.')
  if (live.has('VCA') && !into('VCA', 'level')) say.push('The amplifier has nothing on its level, so it stays shut.')
  if (sound && !into('VCO', 'pitch')) say.push('The oscillator holds one note.')
  if (live.has('ENV') && !into('ENV', 'gate')) say.push('The envelope is never started.')
  if (live.has('SEQ') && !into('SEQ', 'clock')) say.push('The sequencer has no clock.')
  for (const m of MODULES) if (!live.has(m.id) && wires.some(w => w.includes(m.id + '.'))) say.push(`${m.name} is wired but not heard.`)
  if (sound && !say.length) say.push('Everything wired is heard.')
  return { live: sound ? live : new Set(), sound: sound && !(live.has('VCA') && !into('VCA', 'level')), say }
}
export default function PatchCables() {
  const patches = useRecords('./patches'), n = screen.narrow, cols = n ? 2 : 4, high = n ? 172 : 290, Box = n ? Col : Row
  const [open, setOpen] = useSaved('open', 's1')
  const [from, setFrom] = useState(null)
  const one = patches.get(open) ?? patches[0], wires = one?.wires ?? [], { live, sound, say } = trace(wires)
  const jack = (key, w) => { const [m, j] = key.split('.'), i = MODULES.findIndex(x => x.id === m), mod = MODULES[i], ins = mod.in.includes(j), list = ins ? mod.in : mod.out, k = list.indexOf(j), cw = w / cols, x0 = (i % cols) * cw, y0 = Math.floor(i / cols) * high; return [x0 + cw * (n ? 0.3 : 0.28) + k * cw * (n ? 0.4 : 0.44), y0 + (ins ? (n ? 74 : 112) : (n ? 134 : 200))] }
  const press = e => {
    const all = MODULES.flatMap(m => [...m.in.map(j => [`${m.id}.${j}`, true]), ...m.out.map(j => [`${m.id}.${j}`, false])]), [d, key, ins] = all.map(([k, i]) => { const [x, y] = jack(k, e.w); return [Math.hypot(x - e.x, y - e.y), k, i] }).sort((a, b) => a[0] - b[0])[0]
    if (!one || d > 40) { setFrom(null); return }
    if (!ins) { setFrom(from === key ? null : key); return }
    if (from) { const wire = `${from}>${key}`; patches.put(one.id, { wires: wires.includes(wire) ? wires.filter(w => w !== wire) : [...wires.filter(w => !w.endsWith('>' + key)), wire] }); setFrom(null) } else patches.put(one.id, { wires: wires.filter(w => !w.endsWith('>' + key)) })
  }
  return (
    <Col w="fill" minH={screen.height} gap={n ? 14 : 22} pad={n ? [12, 16] : [36, 30]}>
      <Row w="fill" gap={8} wrap>
        {one && <Entry grow minW={160} value={one.name} label="Name of the patch" onChange={name => patches.put(one.id, { name })} size={n ? 28 : 38} weight={600} />}
        {!one && <Text grow size={n ? 28 : 38} weight={600}>No patches</Text>}
        <Button icon="plus" kind="primary" onPress={() => setOpen(patches.add({ name: 'New patch', wires: [] }))}>New patch</Button>
      </Row>
      <Draw w="fill" h={high * MODULES.length / cols} cursor="pointer" label="Modules" onPress={press}>
        {({ w }) => { const cw = w / cols, r = n ? 11 : 15; return (
          <>
            {MODULES.map((m, i) => { const x = (i % cols) * cw, y = Math.floor(i / cols) * high, on = live.has(m.id); return (
              <Fragment key={m.id}>
                <Rect x={x + 2} y={y + 2} w={cw - 4} h={high - 4} r={3} fill={{ from: '#eceeeb', to: '#d8dbd8', angle: 170 }} stroke="line" strokeW={1} />
                {[[12, 12], [cw - 12, 12], [12, high - 12], [cw - 12, high - 12]].map(([a, b], k) => <Circle key={k} cx={x + a} cy={y + b} r={3} fill="line" />)}
                <Label x={x + 24} y={y + (n ? 30 : 42)} size={n ? 18 : 26} weight={600}>{m.name}</Label><Circle cx={x + cw - 26} cy={y + (n ? 24 : 34)} r={6} fill={on ? 'accent' : '#8e9491'} />
                {m.out.length > 0 && <Rect x={x + 12} y={y + (n ? 106 : 162)} w={cw - 24} h={n ? 54 : 82} r={3} fill="#1a1d1c" />}
              </Fragment>) })}
            {MODULES.flatMap(m => [...m.in.map(j => [m, j, true]), ...m.out.map(j => [m, j, false])]).map(([m, j, ins]) => { const [x, y] = jack(`${m.id}.${j}`, w), on = from === `${m.id}.${j}`; return (
              <Fragment key={m.id + j + ins}><Circle cx={x} cy={y - 4} r={r} fill="#f3f4f2" stroke={on ? 'accent' : '#6f7673'} strokeW={on ? 4 : 2} /><Circle cx={x} cy={y - 4} r={r * 0.45} fill="#111312" /><Label x={x} y={y + r + 11} anchor="center" size={n ? 13 : 15} color={ins ? 'text' : '#eceeeb'}>{j}</Label></Fragment>) })}
            {wires.map((wire, i) => { const [a, b] = wire.split('>'), [x1, y1] = jack(a, w), [x2, y2] = jack(b, w), sag = Math.max(y1, y2) + 26 + Math.abs(x2 - x1) * 0.12, ink = INKS[i % 6]; return (
              <Fragment key={wire}><Path d={`M${x1} ${y1 - 4}C${x1} ${sag} ${x2} ${sag} ${x2} ${y2 - 4}`} stroke={ink} strokeW={n ? 4 : 6} opacity={0.88} />{[[x1, y1], [x2, y2]].map(([x, y], k) => <Circle key={k} cx={x} cy={y - 4} r={r * 0.62} fill={ink} stroke="#00000055" strokeW={1} />)}</Fragment>) })}
          </>) }}
      </Draw>
      <Box w="fill" gap={n ? 16 : 40} align="start">
        <Col grow={!n} gap={2}><Text size="lg" weight={600} color={sound ? 'good' : 'accent'}>{from ? `${nameOf(from.split('.')[0])}, ${from.split('.')[1]}: now press an input` : sound ? 'This patch would sound' : 'This patch is silent'}</Text>{say.slice(0, 3).map(s => <Text key={s} color="muted">{s}</Text>)}</Col>
        <Row w={n ? 'fill' : 520} gap={6} wrap justify={n ? 'start' : 'end'}>{patches.map(p => <Button key={p.id} kind={p.id === one?.id ? 'primary' : 'plain'} bg={p.id === one?.id ? 'text' : 'surface'} onPress={() => { setOpen(p.id); setFrom(null) }}>{p.name || 'Untitled'}</Button>)}{one && <Button icon="trash" label="Remove patch" onPress={() => patches.remove(one.id)} />}</Row>
      </Box>
    </Col>
  )
}
