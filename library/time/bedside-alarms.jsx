export const page = { title: 'Bedside', icon: 'alarm', about: 'Alarms as a list you can read without your glasses', style: {
  dark: true, colors: { bg: '#0a0504', surface: '#170b08', raised: '#26120c', line: '#3a1c12', text: '#ff8b4a', muted: '#b5603a', accent: '#ff5a1f', onAccent: '#1a0703' },
  fonts: { body: 'condensed', title: 'condensed' }, sizes: { xs: 13, sm: 15, md: 18, lg: 22, xl: 30 }, radius: { control: 6, card: 6 } } }
export const samples = { './alarms': [{ at: 390, name: 'Swim', days: [2, 5], on: true }, { at: 420, name: 'Work', days: [1, 2, 3, 4, 5], on: true }, { at: 540, name: 'Weekend', days: [6, 0], on: true }, { at: 870, name: 'Leave for the train', days: [], on: false }, { at: 1330, name: 'Go to bed', days: [0, 1, 2, 3, 4], on: true }] }

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], two = v => String(v).padStart(2, '0'), clock = m => `${two(Math.floor(m / 60))}:${two(m % 60)}`
const read = t => { const m = t.trim().match(/^(\d{1,2})[:.]?(\d{2})$/); return m && +m[1] < 24 && +m[2] < 60 ? +m[1] * 60 + +m[2] : null }
const until = m => m < 60 ? `${m} minutes` : m < 1440 ? `${Math.floor(m / 60)} h ${m % 60 ? `${m % 60} min` : ''}` : `${Math.floor(m / 1440)} ${m < 2880 ? 'day' : 'days'} ${Math.floor(m % 1440 / 60)} h`

export default function Bedside() {
  const n = screen.narrow, alarms = useRecords('./alarms'), d = new Date(useNow(1000)), here = d.getHours() * 60 + d.getMinutes(), wd = d.getDay(), stamp = `${today()} ${clock(here)}`
  const [stopped, setStopped] = useSaved('stopped', '')
  const [snooze, setSnooze] = useSaved('snooze', null)
  const [open, setOpen] = useState(null)
  const [words, setWords] = useState('')
  const told = useRef('')
  // Minutes until an alarm next goes off. Without days it goes off once, the next time the clock says so.
  const wait = a => { for (let k = 0; k < 8; k++) { const day = (wd + k) % 7, m = k * 1440 + a.at - here; if (m > 0 && (!a.days.length || a.days.includes(day))) return m } return 1440 }
  const list = [...alarms].sort((a, b) => a.at - b.at), next = list.filter(a => a.on).map(a => ({ ...a, wait: wait(a) })).sort((a, b) => a.wait - b.wait)[0]
  const due = list.find(a => a.on && a.at === here && (!a.days.length || a.days.includes(wd))), ringing = stopped !== stamp && (due ?? (snooze && now() >= snooze.at ? { id: 'snooze', name: snooze.name, at: here, days: [0] } : null))
  useEffect(() => { if (ringing && told.current !== stamp) { told.current = stamp; app.notify(`${clock(here)} ${ringing.name}`) } }, [!!ringing, stamp])
  const stop = () => { if (ringing.id !== 'snooze' && !ringing.days.length) alarms.put(ringing.id, { on: false }); setStopped(stamp); setSnooze(null) }, later = () => { setSnooze({ at: now() + 9 * 6e4, name: ringing.name }); setStopped(stamp) }
  const pick = a => { setOpen(open === a.id ? null : a.id); setWords(clock(a.at)) }, make = () => { const id = alarms.add({ at: (Math.ceil(here / 5) * 5 + 60) % 1440, name: 'Alarm', days: [], on: true }); setOpen(id); setWords(clock((Math.ceil(here / 5) * 5 + 60) % 1440)) }
  const toggle = a => { alarms.put(a.id, { on: !a.on }) }, size = n ? 62 : Math.max(64, Math.min(104, (screen.height - 210) / Math.max(4, list.length) - 14))
  const days = a => !a.days.length ? 'Once' : a.days.length === 7 ? 'Every day' : [1, 2, 3, 4, 5].every(x => a.days.includes(x)) && a.days.length === 5 ? 'Weekdays' : a.days.length === 2 && a.days.includes(6) && a.days.includes(0) ? 'Weekends' : [1, 2, 3, 4, 5, 6, 0].filter(x => a.days.includes(x)).map(x => DAYS[(x + 6) % 7]).join(', ')
  const move = (a, by) => { const at = (a.at + by + 1440) % 1440; alarms.put(a.id, { at, on: true }); setWords(clock(at)) }
  if (ringing) return (
    <Col w="fill" minH={screen.height} align="center" justify="center" gap={30} bg="accent" color="onAccent" pad={24}>
      <Text size={n ? 130 : 300} weight={700} leading={0.95} track={-3} color="onAccent">{clock(here)}</Text><Text size={n ? 34 : 54} weight={600} align="center" color="onAccent">{ringing.name}</Text>
      <Row gap={14}><Button size="lg" bg="onAccent" color="text" border="onAccent" onPress={stop}>Stop</Button><Button size="lg" bg="accent" color="onAccent" border="onAccent" onPress={later}>Nine more minutes</Button></Row>
    </Col>)
  return (
    <Col w="fill" minH={screen.height} pad={n ? [16, 18, 30, 18] : [64, 30]} gap={n ? 10 : 14}>
      <Row w="fill" gap={16} align="end">
        <Text size={n ? 26 : 34} weight={600} grow leading={1.15}>{snooze ? `Again at ${clock(new Date(snooze.at).getHours() * 60 + new Date(snooze.at).getMinutes())}` : next ? `${next.name} in ${until(next.wait)}` : 'No alarm set'}</Text>
        <Text size={n ? 26 : 34} color="muted">{clock(here)}</Text>
      </Row>
      <Col w="fill" gap={0}>
        {list.map(a => { const first = next?.id === a.id, on = open === a.id; return (
          <Col key={a.id} w="fill" border="line" borders="t" gap={0}>
            <Row w="fill" gap={n ? 14 : 36} pad={[0, n ? 8 : 6]}>
              <Text w={n ? 148 : size * 2.45} size={size} weight={600} leading={1} track={-1} color={first ? 'accent' : a.on ? 'text' : '#94502f'} onPress={() => pick(a)} label={`Change ${clock(a.at)} ${a.name}`}>{clock(a.at)}</Text>
              <Col grow gap={0} onPress={() => pick(a)} label={a.name}><Text size={n ? 19 : 26} weight={600} lines={1} color={a.on ? 'text' : 'muted'}>{a.name}</Text><Text size={n ? 14 : 17} color="muted" lines={1}>{a.on || a.days.length ? days(a) : 'Off'}</Text></Col>
              <Stack w={64} h={36} radius={18} border={a.on ? 'text' : '#94502f'} borderW={2} bg={a.on ? 'text' : undefined} motion="smooth" onPress={() => toggle(a)} label={`${a.on ? 'Turn off' : 'Turn on'} ${a.name}`}><Col x={a.on ? 32 : 4} y={4} w={24} h={24} radius={12} bg={a.on ? 'bg' : '#94502f'} motion="spring" /></Stack>
            </Row>
            {on && (
              <Row w="fill" gap={n ? 10 : 14} wrap pad={[6, 0, 18, 0]} enter="fade">
                <Input w={90} label="Time" value={words} onChange={t => { setWords(t); const at = read(t); if (at !== null) alarms.put(a.id, { at }) }} /><Button onPress={() => move(a, -5)} label="Five minutes earlier">−5</Button><Button onPress={() => move(a, 5)} label="Five minutes later">+5</Button>
                <Input w={n ? 150 : 220} label="Name" value={a.name} onChange={name => alarms.put(a.id, { name })} />
                <Row gap={4}>{DAYS.map((k, i) => { const x = (i + 1) % 7, has = a.days.includes(x); return <Stack key={k} w={n ? 42 : 46} h={n ? 42 : 36} radius={6} align="center" justify="center" bg={has ? 'text' : 'raised'} label={k} onPress={() => alarms.put(a.id, { days: has ? a.days.filter(q => q !== x) : [...a.days, x] })}><Text size={15} weight={600} color={has ? 'bg' : 'muted'}>{k}</Text></Stack> })}</Row>
                <Button kind="quiet" icon="trash" label={`Remove ${a.name}`} onPress={() => { alarms.remove(a.id); setOpen(null) }} />
              </Row>)}
          </Col>) })}
        <Row w="fill" h={64} gap={10} border="line" borders="t" onPress={make} label="New alarm"><Icon name="plus" size={22} color="text" /><Text size="lg" weight={600}>New alarm</Text></Row>
      </Col>
    </Col>
  )
}
