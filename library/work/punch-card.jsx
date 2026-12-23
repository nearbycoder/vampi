export const page = { title: 'Punch Card', icon: 'clock', about: 'Stamp in, stamp out, add up the week', style: {
  dark: true, colors: { bg: '#39443f', surface: '#f2e2b4', raised: '#4a5751', line: '#8a7a4c', text: '#f1efe4', muted: '#b3beb6', accent: '#5a2f8f', onAccent: '#ffffff', bad: '#ff9f90' },
  fonts: { body: 'condensed', title: 'condensed' }, sizes: { sm: 15, md: 17, lg: 21 }, radius: { control: 4, card: 6 }, control: { h: 40, touch: 48, pad: 18 } } }
const mon = n => { const d = new Date(Date.parse(today())), back = (d.getUTCDay() + 6) % 7; return today(n - back) }
const early = new Date(now()), since = Math.max(5, early.getHours() * 60 + early.getMinutes() - 94)
export const samples = { './stamps': [[mon(0), 487, 734], [mon(0), 778, 1021], [mon(1), 512, 741], [mon(1), 790, 1068], [today(), since, null], [mon(-7), 480, 1005], [mon(-6), 495, 1010], [mon(-5), 482, 1022], [mon(-4), 500, 990], [mon(-3), 481, 900]].map(([day, a, b]) => ({ day, in: a, out: b })) }
const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'], two = n => String(n).padStart(2, '0'), hm = m => `${two(Math.floor(m / 60))}:${two(Math.round(m) % 60)}`, INK = '#5a2f8f', DARK = '#3a321b'

export default function PunchCard() {
  const stamps = useRecords('./stamps').by('in'), small = screen.narrow, t = useNow(10000), d = new Date(t), mins = d.getHours() * 60 + d.getMinutes()
  const [week, setWeek] = useState(0), [aim, setAim] = useSaved('aim', 38), [sel, setSel] = useState(null)
  const open = stamps.find(s => s.out === null && s.day === today()), one = stamps.get(sel)
  const long = s => Math.max(0, (s.out ?? (s.day === today() ? Math.max(mins, s.in) : s.in)) - s.in)
  const days = DAYS.map((_, i) => { const day = mon(week * 7 + i); return { day, list: stamps.filter(s => s.day === day) } }), of = x => x.list.reduce((n, s) => n + long(s), 0), sum = days.reduce((n, x) => n + of(x), 0), over = sum - aim * 60
  const punch = () => { if (open) stamps.put(open.id, { out: Math.max(open.in + 1, mins) }); else stamps.add({ day: today(), in: mins, out: null }); setWeek(0) }
  const cw = small ? 56 : 84, rh = small ? 50 : 54
  const Stamp = ({ s, k }) => <Row w={cw} h="fill" justify="center" border="line" borders="l" onPress={s ? () => setSel(s.id) : undefined} label={s ? `Change ${k === 'in' ? 'in' : 'out'}` : undefined}>{s && s[k] !== null && <Text font="terminal" size={small ? 22 : 29} color={INK} leading={1}>{hm(s[k])}</Text>}{s && k === 'out' && s.out === null && <Text font="terminal" size={22} color={INK}>in</Text>}</Row>
  return (
    <Row w="fill" minH={screen.height} justify="center" align="center" wrap={small} gap={small ? 24 : 72} pad={small ? [14, 20] : [40, 30]}>
      <Col w={small ? 'fill' : 300} gap={small ? 14 : 22} align="center">
        <Col w="fill" bg="#1d2421" radius={8} pad={[20, small ? 14 : 24]} align="center" border="#64716a" borderW={3}>
          <Text font="terminal" size={small ? 76 : 104} leading={0.9} color="#ffc65c">{hm(mins)}</Text><Text size={17} color="muted">{open ? `In since ${hm(open.in)}, ${hm(mins - open.in)} so far` : 'You are out'}</Text>
        </Col>
        <Button wide size="lg" kind="primary" h={small ? 60 : 76} onPress={punch}>{open ? 'Stamp out' : 'Stamp in'}</Button>
        <Row w="fill" gap={8}><Text grow color="muted" size={17}>Hours a week</Text><Stepper value={aim} min={4} max={60} onChange={setAim} /></Row>
        <Text w="fill" size={17} color="muted">{over < 0 ? `${hm(-over)} still to go this week` : `${hm(over)} over`}</Text>
      </Col>
      <Stack w={small ? screen.width - 28 : 620}>
        <Col w="fill" bg="surface" radius={6} pad={small ? [12, 16] : [26, 24]} gap={12} shadow={{ y: 12, blur: 30, color: '#00000066' }}>
          <Row w="fill" gap={8}>
            <Icon name="chevron-left" color={DARK} label="Week before" onPress={() => setWeek(week - 1)} /><Text grow align="center" size={small ? 20 : 26} weight={600} color={DARK} track={1}>{week === 0 ? 'THIS WEEK' : `WEEK OF ${days[0].day.slice(8)}.${days[0].day.slice(5, 7)}`}</Text><Icon name="chevron-right" color={DARK} label="Week after" onPress={() => setWeek(Math.min(0, week + 1))} />
          </Row>
          <Col w="fill" border="line" borderW={1.5} gap={0}>
            <Row w="fill" h={30} border="line" borders="b"><Row w={small ? 44 : 70} />{['IN', 'OUT', 'IN', 'OUT'].map((h, i) => <Row key={i} w={cw} h="fill" justify="center" border="line" borders="l"><Text size={14} color="#6b5d32" weight={600}>{h}</Text></Row>)}<Row grow h="fill" justify="center" border="line" borders="l"><Text size={14} weight={600} color="#6b5d32">TOTAL</Text></Row></Row>
            {days.map((x, i) => (
              <Row key={x.day} w="fill" h={rh} border="line" borders={i ? 't' : ''} borderW={i ? 1 : 0} bg={x.day === today() ? '#e6cf8b' : undefined}>
                <Row w={small ? 44 : 70} justify="center"><Text weight={700} size={small ? 16 : 20} color={i > 4 ? '#b0432b' : DARK}>{DAYS[i]}</Text></Row>
                {[0, 1].map(k => <Fragment key={k}><Stamp s={x.list[k]} k="in" /><Stamp s={x.list[k]} k="out" /></Fragment>)}
                <Row grow h="fill" justify="center" border="line" borders="l"><Text size={small ? 17 : 22} weight={600} color={DARK}>{of(x) ? hm(of(x)) : ''}{x.list.length > 2 ? ' +' : ''}</Text></Row>
              </Row>
            ))}
          </Col>
          <Row w="fill"><Text grow size={17} color="#6b5d32">{days.filter(x => x.list.length).length} day{days.filter(x => x.list.length).length === 1 ? '' : 's'}</Text><Text size={small ? 34 : 44} weight={700} color={DARK} leading={1}>{hm(sum)}</Text></Row>
        </Col>
        <Draw x={0} y={0} w={36} h={36}><Path d="M0 0H34L0 34Z" fill="bg" /></Draw>
      </Stack>
      {one && <Styled with={{ colors: { surface: '#46534d', line: '#64716a' } }}><Dialog title="Correct the stamp" onClose={() => setSel(null)} actions={<><Button kind="danger" onPress={() => { stamps.remove(one.id); setSel(null) }}>Remove both</Button><Button kind="primary" onPress={() => setSel(null)}>Done</Button></>}>
        <Row w="fill"><Text grow>In at {hm(one.in)}</Text></Row><Slider label="In" color="#ffc65c" value={one.in} min={300} max={1380} step={5} onChange={v => stamps.put(one.id, { in: v, out: one.out === null ? null : Math.max(one.out, v + 5) })} />
        {one.out !== null && <><Text>Out at {hm(one.out)}</Text><Slider label="Out" color="#ffc65c" value={one.out} min={300} max={1435} step={5} onChange={v => stamps.put(one.id, { out: Math.max(v, one.in + 5) })} /></>}
      </Dialog></Styled>}
    </Row>
  )
}
