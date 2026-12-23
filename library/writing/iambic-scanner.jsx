export const page = { title: 'Scansion', icon: 'ruler', about: 'Mark the beats of a line and hear its foot', style: {
  dark: false, colors: { bg: '#f3b91f', surface: '#ffd35c', raised: '#e0a50c', line: '#171410', text: '#171410', muted: '#574310', accent: '#171410', onAccent: '#f3b91f' },
  fonts: { body: 'slab', title: 'slab' }, radius: { control: 0, card: 0 } } }
export const samples = { './lines': [
  { text: 'Shall I compare thee to a summer’s day', beats: '0101010101' }, { text: 'Tell me not in mournful numbers', beats: '10101010' },
  { text: 'I wandered lonely as a cloud', beats: '01010101' }, { text: 'The Assyrian came down like the wolf on the fold', beats: '001001001001' } ] }
const FEET = { iambic: '01', trochaic: '10', anapaestic: '001', dactylic: '100' }, LONG = ['', 'monometer', 'dimeter', 'trimeter', 'tetrameter', 'pentameter', 'hexameter', 'heptameter', 'octameter']
const cut = word => {
  const w = word.match(/[^aeiouyAEIOUY]*[aeiouyAEIOUY]+(?:[^aeiouyAEIOUY]*$|[^aeiouyAEIOUY](?=[^aeiouyAEIOUY]))?/g) ?? [word]
  // The e in lonely, careless and hopeful is not heard.
  for (let i = w.length - 2; i > 0; i--) if (/^[^aeiouy]e$/i.test(w[i]) && /^(ly|less|ful|ness|ment)/i.test(w[i + 1])) w.splice(i - 1, 2, w[i - 1] + w[i])
  const l = w.at(-1)
  return w.length > 1 && /^[^aeiouyl]*e(d|s)?[.,;:!?]*$/i.test(l) && !/[td]ed/i.test(l) ? [...w.slice(0, -2), w.at(-2) + l] : w
}
const syllablesOf = text => text.trim().split(/\s+/).filter(Boolean).flatMap(w => cut(w).map((s, i, a) => ({ s, end: i === a.length - 1 })))
const readFoot = beats => {
  if (beats.length < 2) return null
  const tried = Object.entries(FEET).map(([name, f]) => { const hits = [...beats].filter((b, i) => b === f[i % f.length]).length; return { name, f, share: hits / beats.length, feet: Math.round(beats.length / f.length) } })
  return tried.sort((a, b) => b.share - a.share)[0]
}
export default function Scansion() {
  const lines = useRecords('./lines')
  const [open, setOpen] = useSaved('open', null)
  const [text, setText] = useState('')
  const [step, setStep] = useState(null)
  const line = lines.get(open) ?? lines[0], parts = line ? syllablesOf(line.text) : [], beats = parts.map((_, i) => line.beats[i] ?? String(i % 2)).join(''), foot = readFoot(beats)
  useInterval(() => setStep(s => s + 1 >= parts.length ? null : s + 1), step === null ? null : beats[step] === '1' ? 430 : 260)
  const turn = i => lines.put(line.id, { beats: beats.slice(0, i) + (beats[i] === '1' ? '0' : '1') + beats.slice(i + 1) })
  const add = () => { if (!text.trim()) return; const n = syllablesOf(text).length; setOpen(lines.add({ text: text.trim(), beats: '01'.repeat(n).slice(0, n) })); setText('') }
  const per = screen.narrow ? 5 : 12, rows = Array.from({ length: Math.ceil(parts.length / per) }, (_, r) => parts.slice(r * per, r * per + per)), tall = screen.narrow ? 92 : 210, w = screen.narrow ? (screen.width - 40) / per : Math.min(112, (screen.width - 112) / Math.max(1, Math.min(per, parts.length)))
  const good = foot && foot.share > 0.7
  return (
    <Col w="fill" minH={screen.height} pad={screen.narrow ? [20, 24] : [56, 44]} gap={screen.narrow ? 26 : 36} justify="between">
      <Row w="fill" gap={20} align="start" wrap={screen.narrow}>
        <Col grow minW={280} gap={2}>
          <Text size={screen.narrow ? 38 : 60} weight={700} leading={1} track={-1}>{!line ? 'No line yet' : good ? `${foot.name[0].toUpperCase()}${foot.name.slice(1)} ${LONG[foot.feet] ?? 'line'}` : 'Free, or broken on purpose'}</Text>
          {foot && <Text size={18}>{beats.length} syllables, {[...beats].filter(b => b === '1').length} beats{good && foot.share < 1 ? `. ${beats.length - Math.round(foot.share * beats.length)} against the foot` : ''}</Text>}
        </Col>
        <Row gap={8}><Button size="lg" kind="primary" icon={step === null ? 'play' : 'stop'} off={!parts.length} onPress={() => setStep(step === null ? 0 : null)}>{step === null ? 'Beat it out' : 'Stop'}</Button>{line && <Button size="lg" kind="quiet" icon="trash" color="text" label="Remove line" onPress={() => { lines.remove(line.id); setOpen(null) }} />}</Row>
      </Row>
      <Col w="fill" gap={18}>
        {rows.map((row, r) => (
          <Row key={r} gap={0} align="end">
            {row.map((p, k) => { const i = r * per + k, hit = beats[i] === '1', edge = foot && good && i % foot.f.length === foot.f.length - 1; return (
              <Col key={i} w={w} h={tall + 46} justify="end" gap={10} pad={[0, 0, 0, 7]} onPress={() => turn(i)} label={`${p.s}, ${hit ? 'stressed' : 'light'}`} border={edge ? 'line' : undefined} borders="r">
                <Col w={w - (edge ? 15 : 9)} h={hit ? tall : tall * 0.22} bg={step === i ? '#ffffff' : 'text'} motion="spring" />
                <Text size={screen.narrow ? 19 : 25} weight={hit ? 700 : 400} lines={1}>{p.s}{p.end ? '' : '-'}</Text>
              </Col>) })}
          </Row>))}
        <Text size={16} color="muted">{line ? 'Press a syllable to raise or drop it.' : 'Write a line below and press its syllables.'}</Text>
      </Col>
      <Col w="fill" gap={0}>
        {lines.map(l => <Row key={l.id} w="fill" h={44} border="line" borders="t" gap={14} onPress={() => { setOpen(l.id); setStep(null) }} label={l.text}><Text grow size={18} weight={l.id === line?.id ? 700 : 400} lines={1}>{l.text}</Text>{!screen.narrow && <Text size={16} mono>{l.beats.replaceAll('0', '·').replaceAll('1', '/')}</Text>}</Row>)}
        <Row w="fill" h={52} border="line" borders="tb" gap={12}><Entry grow size={18} value={text} onChange={setText} onEnter={add} placeholder="Another line" /><Button kind="quiet" color="text" icon="arrow-right" label="Add line" onPress={add} /></Row>
      </Col>
    </Col>
  )
}
