export const page = { title: 'Typewriter', icon: 'keyboard', about: 'A first draft that only goes forward', style: {
  dark: false, colors: { bg: '#7d9088', surface: '#f8f4e8', raised: '#8fa199', line: '#5f7169', text: '#1b1c1a', muted: '#2f3d37', accent: '#b3201f', onAccent: '#ffffff', bad: '#a8321f' },
  fonts: { body: 'type', title: 'type' }, radius: { control: 20, card: 0 } } }
export const samples = { './sheets': [
  { day: today(-1), lines: ['The ferry left without us.', '', 'It was not a tragedy. There would be', 'another at six, and the cafe xxxx xx', 'the end of the pier had its lights on', 'already, though it was only two and', 'the rain had not made up its mind.', '', 'My father bought two teas and put them', 'on the wall, as if we had planned to', 'sit there all along.'] },
  { day: today(-4), lines: ['Things I remember about the house:', 'the xxxxxx smell of paraffin, a clock', 'that ran fast, and the drawer nobody', 'was allowed to open.'] } ] }
const WIDE = 40, BELL = 34
const wordsIn = lines => lines.join(' ').split(/\s+/).filter(w => w && !/^x+$/.test(w)).length
// There is no rubber on this machine: the last word that is not yet crossed out gets typed over.
const crossOut = lines => {
  for (let i = lines.length - 1; i >= 0; i--) {
    const parts = lines[i].split(/(\s+)/), at = parts.findLastIndex(p => p.trim() && !/^x+$/.test(p))
    if (at >= 0) return lines.with(i, parts.with(at, 'x'.repeat(parts[at].length)).join(''))
  }
  return lines
}

const PAD = screen.narrow ? 17 : 60
function Platen({ col }) {
  return (
    <Draw w="fill" h={64}>{({ w }) => {
      const step = screen.narrow ? 7.8 : 12, page = step * WIDE, left = (w - page) / 2, x = left + Math.min(col, WIDE) * step
      return (
        <>
          <Rect x={0} y={20} w={w} h={36} r={18} fill="#1f2422" />
          <Rect x={0} y={24} w={w} h={5} r={2} fill="#3d4541" />
          <Rect x={left - PAD} y={44} w={page + PAD * 2} h={20} fill="#d9dccf" />
          {Array.from({ length: WIDE / 2 + 1 }, (_, i) => <Line key={i} x1={left + i * 2 * step} x2={left + i * 2 * step} y1={44} y2={i % 5 ? 50 : 56} stroke={i * 2 >= BELL ? 'accent' : '#1f2422'} strokeW={1} />)}
          <Poly points={[[x - 7, 26], [x + 7, 26], [x, 43]]} fill="accent" closed motion="smooth" />
        </>)
    }}</Draw>
  )
}
export default function Typewriter() {
  const sheets = useRecords('./sheets').by('-day')
  const [at, setAt] = useSaved('sheet', null)
  const [line, setLine] = useState('')
  const sheet = sheets.get(at) ?? sheets[0], lines = sheet?.lines ?? [], size = screen.narrow ? 13 : 20
  const put = l => sheet ? sheets.put(sheet.id, { lines: l }) : setAt(sheets.add({ day: today(), lines: l }))
  const feed = () => { put([...lines, line]); setLine('') }
  const over = () => {
    if (/[^\sx]/.test(line)) setLine(crossOut([line])[0] + ' ')
    else if (lines.length) put(crossOut(lines))
  }
  const fresh = () => { setAt(sheets.add({ day: today(), lines: [] })); setLine('') }
  const clean = lines.map(l => l.replace(/\bx{2,}\b ?/g, '')).join('\n')
  return (
    <Col w="fill" minH={screen.height} align="center" pad={screen.narrow ? [12, 10, 40, 10] : [26, 40, 40, 40]}>
      <Row w="fill" maxW={820} gap={10} wrap>
        <Row grow gap={6} minW={200}>
          {sheets.slice(0, 7).map(s => <Col key={s.id} w={30} h={40} bg="surface" pad={[5, 7]} gap={4} opacity={s.id === sheet?.id ? 1 : 0.5} onPress={() => { setAt(s.id); setLine('') }} label={`Sheet of ${s.day}`} tip={s.lines.find(l => l.trim()) ?? 'Blank'}>
            {[18, 20, 11].map((w, i) => i < Math.max(1, s.lines.length) && <Col key={i} w={w} h={2} bg="muted" />)}</Col>)}
          <Button kind="quiet" color="text" icon="plus" onPress={fresh}>New sheet</Button>
        </Row>
        <Text size={14}>{wordsIn([...lines, line])} words</Text>
        <Menu items={[{ label: 'Copy without the crossings', icon: 'copy', onPress: () => app.copy(clean) }, sheet && { label: 'Tear up this sheet', icon: 'trash', danger: true, onPress: () => { sheets.remove(sheet.id); setAt(null) } }]} />
      </Row>
      <Space h={screen.narrow ? 14 : 22} />
      <Col w="fill" maxW={820}><Platen col={line.length} /></Col>
      <Col w="fill" maxW={PAD * 2 + WIDE * (screen.narrow ? 7.8 : 12) + 2} minH={screen.height - 260} bg="surface" pad={[PAD, screen.narrow ? 26 : 38]} gap={0} shadow={{ y: 14, blur: 30, color: '#1b1c1a55' }}>
        {lines.map((l, i) => <Text key={i} size={size} leading={1.6}>{l || ' '}</Text>)}
        <Row w="fill" gap={2}><Entry focus grow size={size} font="type" value={line} onChange={v => setLine(v.slice(0, WIDE))} onEnter={feed} placeholder={lines.length ? '' : 'Type a line, then return the carriage'} label="This line" /></Row>
        <Col w="fill" h={1} bg="accent/40" />
      </Col>
      <Space h={18} />
      <Row gap={10} wrap justify="center">
        <Button size="lg" bg="#1f2422" color="#f8f4e8" border="#1f2422" onPress={over}>Cross out a word</Button>
        <Button size="lg" kind="primary" icon={line.length >= BELL ? 'bell' : 'arrow-left'} onPress={feed}>{line.length >= BELL ? `${WIDE - line.length} left on the line` : 'Return'}</Button>
      </Row>
    </Col>
  )
}
