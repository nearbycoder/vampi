export const page = { title: 'Wall numerals', icon: 'calendar', about: 'A month of numerals as large as the wall allows', style: {
  dark: false, colors: { bg: '#ffffff', surface: '#ffffff', raised: '#efefef', line: '#0a0a0a', text: '#0a0a0a', muted: '#6a6a6a', accent: '#e3120b', onAccent: '#ffffff' },
  fonts: { body: 'sans', title: 'sans' }, sizes: { sm: 13, md: 15, lg: 18 }, radius: { control: 0, card: 0 } } }
export const samples = { './dates': [
  { day: today(), at: '11:00', what: 'Collect the goose from Marlow’s' }, { day: today(), at: '20:00', what: 'Drinks with the Okafors' },
  { day: today(1), at: '18:00', what: 'Carols at St Olave’s' }, { day: today(2), at: '13:00', what: 'Lunch at Mum’s, bring the pudding' }, { day: today(-6), at: '19:30', what: 'Office dinner' },
  { day: today(-14), at: '08:50', what: 'Dentist' }, { day: today(5), at: '10:15', what: 'Train to Leeds' }, { day: today(8), at: '21:00', what: 'Late supper at the Okafors’' }, { day: today(19), at: '09:00', what: 'Boiler service' }] }

const MONTHS = 'January February March April May June July August September October November December'.split(' '), DAYS = 'Sun Mon Tue Wed Thu Fri Sat'.split(' ')
const key = (y, m, d) => new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10), daysIn = (y, m) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate(), dayOf = k => new Date(Date.parse(k)).getUTCDay()
// `9.30 Dentist` is a time and what happens; anything else is only what happens.
const read = t => { const m = t.trim().match(/^(\d{1,2})[:.](\d{2})\s+(.+)$/); return m && +m[1] < 24 && +m[2] < 60 ? { at: `${m[1].padStart(2, '0')}:${m[2]}`, what: m[3] } : { at: '', what: t.trim() } }

export default function WallNumerals() {
  const n = screen.narrow, dates = useRecords('./dates'), day0 = today()
  const [first, setFirst] = useSaved('week starts', 1)
  const [at, setAt] = useState([+day0.slice(0, 4), +day0.slice(5, 7) - 1])
  const [pick, setPick] = useState(day0)
  const [words, setWords] = useState('')
  const [y, m] = at, lead = (dayOf(key(y, m, 1)) - first + 7) % 7, long = daysIn(y, m), rows = Math.ceil((lead + long) / 7)
  // Every other month hangs the other way round, black for white.
  const dark = m % 2 === 0, ink = dark ? '#ffffff' : '#0a0a0a', wall = dark ? '#0a0a0a' : '#ffffff', soft = dark ? '#a3a3a3' : '#6a6a6a', red = dark ? '#ff3b30' : '#e3120b'
  const turn = by => { const q = new Date(Date.UTC(y, m + by, 1)), Y = q.getUTCFullYear(), M = q.getUTCMonth(); setAt([Y, M]); setPick(key(Y, M, Math.min(+pick.slice(8), daysIn(Y, M)))) }
  const home = () => { setAt([+day0.slice(0, 4), +day0.slice(5, 7) - 1]); setPick(day0) }
  useKey('left', () => turn(-1)); useKey('right', () => turn(1))
  const list = dates.where({ day: pick }).by('at'), add = () => { if (words.trim()) dates.add({ day: pick, ...read(words) }); setWords('') }
  const high = n ? 64 : Math.floor((screen.height - 236) / rows), size = n ? 38 : Math.min(high * 1.02, screen.width / 9.6)
  const busy = new Set(dates.map(d => d.day))
  const arrow = (icon, label, by) => <Row w={44} h={44} justify="center" label={label} onPress={() => turn(by)} hover={{ opacity: 0.6 }}><Icon name={icon} size={24} stroke={2.4} color={ink} /></Row>
  return (
    <Styled with={{ colors: { bg: wall, surface: wall, text: ink, muted: soft, line: ink, accent: red } }}>
      <Col w="fill" minH={screen.height} bg={wall} color={ink} pad={n ? [16, 14] : [24, 44, 28, 44]} gap={n ? 10 : 8} motion="smooth">
        <Row w="fill" gap={n ? 4 : 10}>
          <Text size={n ? 28 : 34} weight={700} track={-1} onPress={home} label="Go to today">{MONTHS[m]} {y}</Text><Space />
          {!n && <Text size="sm" color={soft} onPress={() => setFirst(first ? 0 : 1)}>{first ? 'Weeks start on Monday' : 'Weeks start on Sunday'}</Text>}
          {arrow('arrow-left', 'Month before', -1)}{arrow('arrow-right', 'Next month', 1)}
        </Row>
        <Grid cols={7} gap={0}>{DAYS.map((_, i) => <Text key={i} size={n ? 12 : 13} weight={600} color={soft} align={n ? 'center' : 'start'}>{DAYS[(i + first) % 7]}</Text>)}</Grid>
        <Grid cols={7} gap={0}>
          {Array.from({ length: rows * 7 }, (_, i) => {
            const d = i - lead + 1; if (d < 1 || d > long) return <Col key={i} h={high} />
            const k = key(y, m, d), on = k === pick, now = k === day0
            return (
              <Stack key={i} w="fill" h={high} justify="center" align={n ? 'center' : 'start'} bg={on ? ink : undefined} onPress={() => setPick(k)} label={`${d} ${MONTHS[m]}${busy.has(k) ? ', something on' : ''}`} hover={on ? undefined : { opacity: 0.65 }}>
                <Text size={size} weight={700} leading={1} track={-size * 0.075} color={now ? red : on ? wall : ink}>{d}</Text>
                {busy.has(k) && <Col x={n ? 22 : 6} y={high - (n ? 8 : 5)} w={n ? 6 : 26} h={n ? 4 : 5} bg={now ? red : on ? wall : ink} />}
              </Stack>)
          })}
        </Grid>
        {!n && <Space />}
        <Row w="fill" gap={n ? 12 : 40} align="start" wrap={n} pad={[14, 0, 0, 0]} border={ink} borders="t" borderW={3}>
          <Text w={n ? '100%' : 230} size={n ? 20 : 22} weight={700} track={-0.5}>{DAYS[dayOf(pick)]} {+pick.slice(8)} {MONTHS[+pick.slice(5, 7) - 1]}</Text>
          <Col w={n ? '100%' : undefined} grow={!n} gap={6}>
            {list.map(d => <Row key={d.id} w="fill" gap={14}><Text w={48} color={soft}>{d.at || 'All day'}</Text><Text grow weight={500}>{d.what}</Text><Icon name="close" size={16} color={soft} label={`Remove ${d.what}`} onPress={() => dates.remove(d.id)} /></Row>)}
            {!list.length && <Text color={soft}>Nothing on.</Text>}
          </Col>
          <Row w={n ? '100%' : 330} gap={8} pad={[0, 0, 6, 0]} border={ink} borders="b" borderW={2}><Entry grow label="Add to this day" placeholder="19:30 Dinner with Ana" value={words} onChange={setWords} onEnter={add} /><Icon name="plus" size={20} stroke={2.4} label="Add" onPress={add} /></Row>
        </Row>
      </Col>
    </Styled>
  )
}
