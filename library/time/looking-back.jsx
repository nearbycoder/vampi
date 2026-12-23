export const page = { title: 'Looking back', icon: 'history', about: 'Today, and through it a week, a month, a year and more ago', style: {
  dark: false, colors: { bg: '#f2e4cf', surface: '#f2e4cf', raised: '#e7d2b4', line: '#c9a97e', text: '#33211a', muted: '#7a5a45', accent: '#b0442c', onAccent: '#fff4e4' },
  fonts: { body: 'serif', title: 'didone' }, sizes: { xs: 12, sm: 14, md: 17, lg: 21, xl: 30 }, radius: { control: 0, card: 0 } } }
const back = (y, m = 0, d = 0) => { const t = today().split('-').map(Number), last = new Date(Date.UTC(t[0] - y, t[1] - m, 0)).getUTCDate(); return new Date(Date.UTC(t[0] - y, t[1] - 1 - m, Math.min(t[2], last) - d)).toISOString().slice(0, 10) }
export const samples = { './days': [
  { id: today(-1), words: 'Rain all day. Soup, and the big puzzle out on the table.' }, { id: back(0, 0, 7), words: 'The boiler man came at last. Warm by four.' }, { id: back(0, 1), words: 'A clear cold morning. Walked to work the long way, by the canal.' }, { id: back(1), words: 'Eleven of us for dinner and nine chairs. Nils asleep under the coats.' }, { id: back(5), words: 'Drove north through the snow with one wiper. Sam sang the whole way.' }, { id: back(10), words: 'The flat in Leeds. We bought a tree too tall for it and sawed the top off.' }] }

const MONTHS = 'January February March April May June July August September October November December'.split(' '), DAYS = 'Sunday Monday Tuesday Wednesday Thursday Friday Saturday'.split(' '), nice = d => `${DAYS[new Date(Date.parse(d)).getUTCDay()]} ${+d.slice(8)} ${MONTHS[+d.slice(5, 7) - 1]} ${d.slice(0, 4)}`
// Each frame lies inside the one before it, further off and deeper in colour.
const TONES = [['#f2e4cf', '#33211a'], ['#ecc99a', '#33211a'], ['#df9f6a', '#2c1710'], ['#c26f4b', '#1f0d08'], ['#8f4238', '#ffe9d6'], ['#552a34', '#f6d9c8'], ['#24182a', '#e9cfd0']]

export default function LookingBack() {
  const n = screen.narrow, days = useRecords('./days')
  const [open, setOpen] = useState(null)
  const [edit, setEdit] = useState(false)
  const frames = [['Today', today()], ['Yesterday', today(-1)], ['A week ago', back(0, 0, 7)], ['A month ago', back(0, 1)], ['A year ago', back(1)], ['Five years ago', back(5)], ['Ten years ago', back(10)]]
  const W = screen.width, H = n ? Math.max(780, screen.height) : screen.height, sx = n ? 9 : 46, top = n ? 88 : 80, low = n ? 12 : 24
  const write = (id, words) => (words ? days.put(id, { words }) : days.remove(id)), mine = days.get(today())?.words ?? '', full = open === null ? null : frames[open], kept = [...days].sort((a, b) => a.id < b.id ? 1 : -1)
  // A quiet run of days written, today counting only once it is.
  let run = 0; for (let i = mine ? 0 : -1; days.get(today(i)); i--) run++
  const inner = (i, w, h) => {
    const [name, id] = frames[i], [ink, on] = TONES[i], words = days.get(id)?.words, lastOne = i === frames.length - 1, sel = open === i
    return (
      <Stack key={i} x={i ? sx : 0} y={i ? top : 0} w={w} h={h} bg={ink} shadow={i ? { y: 0, blur: 18, color: '#1a0c0866' } : undefined}>
        <Col x={0} y={0} w={w} h={lastOne ? h : top} pad={n ? [12, 9] : [22, 11]} gap={n ? 0 : 1} justify={lastOne ? 'center' : 'start'} align={lastOne ? 'center' : 'start'} onPress={() => { setOpen(i); setEdit(false) }} label={`${name}, ${nice(id)}`} hover={{ opacity: 0.85 }}>
          <Row w={lastOne ? 'hug' : 'fill'} gap={10} align="baseline"><Text font="didone" size={lastOne && !n ? 26 : n ? 16 : 20} color={on}>{name}</Text>{!n && !lastOne && <Text size="sm" color={on}>{nice(id)}</Text>}</Row>
          {i === 0 ? <Text italic size={n ? 15 : 17} lines={n ? 2 : 1} color={on}>{mine || 'Write today here'}</Text> : <Text italic size={n ? 15 : lastOne ? 18 : 17} leading={n ? 1.3 : 1.4} align={lastOne ? 'center' : undefined} lines={lastOne ? 7 : n ? 2 : 1} color={on}>{words ?? 'Nothing written'}</Text>}
        </Col>
        {!lastOne && inner(i + 1, w - sx * 2, h - top - low)}
      </Stack>)
  }
  if (full) { const [ink, on] = TONES[open], words = days.get(full[1])?.words ?? '', writing = open === 0 || edit; return (
    <Col w="fill" minH={screen.height} bg={ink} color={on} pad={n ? [22, 26] : [120, 70]} gap={n ? 18 : 30} enter="fade">
      <Row w="fill" gap={12}><Col grow gap={2}><Text font="didone" size={n ? 34 : 56} leading={1.1} color={on}>{full[0]}</Text><Text color={on}>{nice(full[1])}</Text></Col><Button kind="outline" color={on} border={on} icon="close" label="Back to all" onPress={() => { setOpen(null); setEdit(false) }} /></Row>
      {writing ? <Entry w="fill" focus lines={n ? 9 : 7} size={n ? 23 : 34} font="serif" color={on} label={`Words for ${full[0]}`} placeholder={open === 0 ? 'What was today?' : 'What do you remember?'} value={words} onChange={v => write(full[1], v)} />
        : <Text size={n ? 25 : 40} italic leading={1.35} color={on}>{words || 'Nothing was written that day.'}</Text>}
      <Space /><Row w="fill" gap={10}><Button kind="outline" color={on} border={on} icon="arrow-left" off={open === frames.length - 1} onPress={() => { setOpen(open + 1); setEdit(false) }}>Further back</Button><Button kind="outline" color={on} border={on} iconEnd="arrow-right" off={open === 0} onPress={() => { setOpen(open - 1); setEdit(false) }}>Nearer</Button><Space />{open > 0 && !edit && <Text underline color={on} onPress={() => setEdit(true)}>{words ? 'Change' : 'Write'}</Text>}</Row>
    </Col>) }
  return (
    <Stack w="fill" h={H}>
      {inner(0, W, H)}
      <Text x={W - (n ? 150 : 250)} y={n ? 12 : 16} w={n ? 138 : 228} align="end" size="sm" color="#7a5a45">{run && !n ? `${run} ${run === 1 ? 'day' : 'days'} running, ` : ''}{kept.length} written</Text>
    </Stack>
  )
}
