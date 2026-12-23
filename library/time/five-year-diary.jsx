export const page = { title: 'Five years', icon: 'pen', about: 'One date to a page, five years down it', style: {
  dark: false, colors: { bg: '#5d6f63', surface: '#fbf7ec', raised: '#ece4d2', line: '#d8cdb6', text: '#2c2a26', muted: '#847a68', accent: '#8d3b2a', onAccent: '#fff7ea' },
  fonts: { body: 'serif', title: 'didone' }, sizes: { xs: 12, sm: 13, md: 16, lg: 18 }, radius: { control: 2, card: 2 } } }
const Y = +today().slice(0, 4), T = (d, y) => `${Y - y}-${today(d).slice(5)}`
export const samples = { './lines': [
  { id: T(0, 1), words: 'Snow at last, though only for an hour. Nils stood at the window in his boots the whole time.' }, { id: T(0, 2), words: 'Finished the shelves. They lean, but they are ours. Soup and early to bed.' }, { id: T(0, 3), words: 'Long call with Mum. She told the one about the ferry again and I wrote it down this time.' },
  { id: T(-1, 0), words: 'Shortest afternoon of the year. We walked the reservoir with torches and saw an owl.' }, { id: T(-1, 1), words: 'Last day at the office. Left the plant with Jo.' }, { id: T(-1, 3), words: 'Fever, tea, three films.' }, { id: T(1, 1), words: 'Everyone here by four. Eleven for dinner, nine chairs.' }, { id: T(1, 2), words: 'Quiet one. Candles in the yard.' }] }
const MONTHS = 'January February March April May June July August September October November December'.split(' '), DAYS = 'Sunday Monday Tuesday Wednesday Thursday Friday Saturday'.split(' ')
const longOf = m => [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m], leap = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0

export default function FiveYears() {
  const n = screen.narrow, lines = useRecords('./lines'), day0 = today(), Y0 = +day0.slice(0, 4)
  const [first, setFirst] = useSaved('first year', Y - 3)
  const [md, setMd] = useState(day0.slice(5))
  const [edit, setEdit] = useState(null)
  const m = +md.slice(0, 2) - 1, d = +md.slice(3), kept = lines.filter(l => l.words && l.id.slice(5) === md).length
  // Pages run through a leap year, so the 29th of February has one of its own.
  const turn = by => { const t = new Date(Date.UTC(2024, m, d + by)); setMd(t.toISOString().slice(5, 10)); setEdit(null) }, open = k => { setMd(`${String(k + 1).padStart(2, '0')}-${String(Math.min(d, longOf(k))).padStart(2, '0')}`); setEdit(null) }
  useKey('left', () => edit === null && turn(-1)); useKey('right', () => edit === null && turn(1))
  const H = n ? 128 : Math.floor((screen.height - 122) / 3), RULE = 27, W = n ? screen.width - 58 : (screen.width - 190) / 2
  const rules = (w, h) => <Path d={Array.from({ length: Math.floor((h - 8) / RULE) }, (_, i) => `M0 ${(i + 1) * RULE + 6}H${w}`).join('')} stroke="line" strokeW={1} />
  const Year = ({ y }) => {
    const id = `${y}-${md}`, l = lines.get(id), none = md === '02-29' && !leap(y), later = id > day0, now = id === day0, writing = edit === id || (now && !l?.words)
    return (
      <Row w="fill" h={H} align="start" gap={n ? 10 : 20} pad={[10, 0, 0, 0]} border={now ? 'accent' : 'text'} borders="t" borderW={now ? 2 : 1}>
        <Col w={n ? 48 : 74} gap={0}><Text size={n ? 21 : 30} font="didone" leading={1.1} color={now ? 'accent' : 'text'}>{y}</Text><Text size="xs" color="muted">{none ? '' : DAYS[new Date(Date.parse(id)).getUTCDay()].slice(0, n ? 3 : 9)}</Text></Col>
        <Stack grow h={H - 16} clip onPress={none || later || writing ? undefined : () => setEdit(id)} label={none || later ? undefined : `Write for ${y}`}>
          <Draw x={0} y={0} w={W} h={H - 16}>{rules(W, H - 16)}</Draw>
          {none ? <Text italic color="muted" leading={1.7}>No such day this year</Text> : writing
            ? <Entry w="fill" lines={n ? 4 : 6} focus={edit === id} size={16} font="serif" label={`Line for ${y}`} placeholder={now ? 'Today, in a few lines' : 'What do you remember?'} value={l?.words ?? ''} onChange={words => lines.put(id, { words })} onEnter={n ? undefined : () => setEdit(null)} />
            : <Text w="fill" italic size={16} leading={RULE / 16} color={l?.words ? 'text' : 'muted'}>{l?.words || (later ? '' : 'Not written')}</Text>}
        </Stack>
      </Row>)
  }
  const years = Array.from({ length: 5 }, (_, i) => first + i)
  const head = (
    <Row w="fill" h={n ? 128 : H} align="start" gap={12}>
      <Col grow gap={0}><Text size={n ? 74 : 124} weight={300} leading={0.95} track={-3} color="accent">{d}</Text><Text size={n ? 22 : 30} font="didone" leading={1.2}>{MONTHS[m]}</Text></Col>
      <Col align="end" gap={n ? 4 : 10}><Row gap={2}><Button kind="quiet" icon="arrow-left" label="Day before" onPress={() => turn(-1)} /><Button kind="quiet" icon="arrow-right" label="Next day" onPress={() => turn(1)} /></Row>{md !== day0.slice(5) && <Button kind="quiet" size="sm" onPress={() => { setMd(day0.slice(5)); setEdit(null) }}>Today</Button>}</Col>
    </Row>)
  const spans = <Row w="fill" gap={8} pad={[6, 0, 0, 0]}><Text size="sm" color="muted" grow>{kept} of 5 written</Text><Icon name="chevron-left" size={16} color="muted" label="Earlier five years" onPress={() => setFirst(first - 1)} /><Text size="sm" color="muted">{first} to {first + 4}</Text><Icon name="chevron-right" size={16} color="muted" label="Later five years" onPress={() => setFirst(Math.min(Y0, first + 1))} /></Row>
  const tabs = (
    <Col w={n ? 26 : 34} h={n ? 780 : screen.height - 64} gap={2} pad={[0, 14]}>
      {MONTHS.map((k, i) => <Stack key={k} w={i === m ? (n ? 26 : 34) : n ? 21 : 28} h={((n ? 780 : screen.height - 64) - 50) / 12} align="center" justify="center" bg={i === m ? 'surface' : '#cdbf9f'} radius={[0, 4, 4, 0]} onPress={() => open(i)} label={k} motion="smooth"><Text size={12} weight={i === m ? 700 : 400} color={i === m ? 'accent' : 'text'}>{k.slice(0, n ? 1 : 3)}</Text></Stack>)}
    </Col>)
  const linen = <Draw x={0} y={0} w={screen.width} h={n ? 960 : screen.height}>{({ w, h }) => <><Path d={Array.from({ length: Math.ceil(w / 4) }, (_, i) => `M${i * 4} 0V${h}`).join('')} stroke="#ffffff" strokeW={0.6} opacity={0.09} /><Path d={Array.from({ length: Math.ceil(h / 4) }, (_, i) => `M0 ${i * 4}H${w}`).join('')} stroke="#000000" strokeW={0.7} opacity={0.12} /></>}</Draw>
  if (n) return <Stack w="fill" minH={screen.height}>{linen}<Row w="fill" align="start" pad={[10, 0, 24, 10]}><Col grow bg="surface" radius={[4, 0, 0, 4]} pad={[14, 14, 18, 14]} gap={0}>{head}{years.map(y => <Year key={y} y={y} />)}{spans}</Col>{tabs}</Row></Stack>
  return (
    <Stack w="fill" h={screen.height}>{linen}
      <Row w="fill" h={screen.height} pad={[32, 32, 32, 40]} align="stretch">
        <Col grow bg={{ from: '#fbf7ec', to: '#eadfc8', angle: 90 }} radius={[4, 0, 0, 4]} pad={[40, 16]} gap={0}>{head}{years.slice(0, 2).map(y => <Year key={y} y={y} />)}</Col>
        <Col grow bg={{ from: '#e6dac1', via: '#fbf7ec', to: '#fbf7ec', angle: 90 }} radius={[0, 4, 4, 0]} pad={[16, 40, 0, 44]} gap={0}>{years.slice(2).map(y => <Year key={y} y={y} />)}{spans}</Col>
        {tabs}
      </Row>
    </Stack>
  )
}
