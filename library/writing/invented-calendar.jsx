export const page = { title: 'Another calendar', icon: 'moon', about: 'Months, weeks and moons for a world that is not this one', style: {
  dark: true, colors: { bg: '#0b1f1c', surface: '#11302b', raised: '#1a433c', line: '#2c5f55', text: '#f4ead2', muted: '#9db8a8', accent: '#e9b872', onAccent: '#0b1f1c' },
  fonts: { body: 'serif', title: 'didone' }, radius: { control: 20, card: 10 } } }
const INKS = ['#7fb7a6', '#a8c686', '#e9b872', '#d9805f', '#b5665f', '#7a7fa8', '#8fb8d0']
const START = { era: 'after the Flood', year: 412, week: ['Firsday', 'Saltday', 'Loomday', 'Highday', 'Rest'], months: [['Thaw', 36], ['Sowing', 41], ['Longlight', 44], ['Reaping', 38], ['Smoke', 33], ['Deepdark', 47], ['The Nameless', 5]], moons: [['Osk', 29], ['Little Venn', 11]] }
export const samples = { './events': [
  { day: 1, name: 'Bridges are blessed' }, { day: 63, name: 'The Salt Fair opens' }, { day: 99, name: 'Night of no lamps' }, { day: 151, name: 'Harvest court' }, { day: 239, name: 'The days nobody counts' } ] }

function Moon({ part, x, y, r }) {
  // Lit from the right while it grows, from the left while it wanes.
  const lit = Math.cos(part * 2 * Math.PI), grows = part < 0.5, side = grows ? 1 : 0
  return <><Circle cx={x} cy={y} r={r} fill="raised" /><Path d={`M${x} ${y - r}A${r} ${r} 0 0 ${side} ${x} ${y + r}A${Math.max(0.1, Math.abs(lit) * r)} ${r} 0 0 ${lit > 0 ? 1 - side : side} ${x} ${y - r}Z`} fill="text" /></>
}
export default function AnotherCalendar() {
  const events = useRecords('./events').by('day')
  const [world, setWorld] = useSaved('world', START)
  const [day, setDay] = useSaved('day', 99)
  const [edit, setEdit] = useState(false)
  const [what, setWhat] = useState('')
  const total = world.months.reduce((n, m) => n + m[1], 0), now = Math.min(day, total), months = []
  let sum = 0
  for (const [name, n] of world.months) { months.push({ name, n, from: sum }); sum += n }
  const m = months.find(x => now > x.from && now <= x.from + x.n) ?? months[0], date = now - m.from, first = (world.year - 1) * total, weekday = world.week[(first + now - 1) % world.week.length]
  const turn = by => { const d = now + by; if (d < 1) { setWorld({ ...world, year: Math.max(1, world.year - 1) }); setDay(total) } else if (d > total) { setWorld({ ...world, year: world.year + 1 }); setDay(1) } else setDay(d) }
  useKey('left', () => turn(-1)); useKey('right', () => turn(1))
  const S = screen.narrow ? screen.width - 24 : Math.min(720, screen.height - 60), c = S / 2, R = c - 16, angle = d => d / total * 360 - 90, at = (d, r) => [c + r * Math.cos(angle(d) * Math.PI / 180), c + r * Math.sin(angle(d) * Math.PI / 180)]
  const spin = e => { const a = (Math.atan2(e.y - c, e.x - c) * 180 / Math.PI + 450) % 360; setDay(Math.max(1, Math.min(total, Math.ceil(a / 360 * total)))) }
  const ticks = Array.from({ length: total }, (_, i) => { const p = at(i + 0.5, R - 26), q = at(i + 0.5, R - ((first + i) % world.week.length === 0 ? 40 : 32)); return `M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}` })
  const today = events.where({ day: now }), later = [...events.filter(e => e.day > now), ...events.filter(e => e.day < now)].slice(0, 6), add = () => { if (what.trim()) events.add({ day: now, name: what.trim() }); setWhat('') }
  const put = (k, i, v) => setWorld({ ...world, [k]: world[k].with(i, v) }), dateOf = d => { const x = months.find(y => d > y.from && d <= y.from + y.n) ?? months[0]; return `${d - x.from} ${x.name}` }
  const Side = screen.narrow ? Col : Row, [hx, hy] = at(now - 0.5, R - 26)
  return (
    <Side w="fill" minH={screen.height} align="center" justify="center" pad={screen.narrow ? [12, 16] : [40, 30]} gap={screen.narrow ? 22 : 60}>
      <Stack w={S} h={S} align="center" justify="center">
        <Draw x={0} y={0} w={S} h={S} onPress={spin} onDrag={spin} cursor="pointer" label="The year. Press or turn it to choose a day">
          {months.map((x, i) => <Fragment key={i}><Arc cx={c} cy={c} r={R} from={angle(x.from) + 0.6} to={angle(x.from + x.n) - 0.6} stroke={INKS[i % INKS.length]} strokeW={x === m ? 24 : 12} cap="butt" motion="smooth" /></Fragment>)}
          <Path d={ticks.slice(now).join('')} stroke="line" strokeW={1.2} /><Path d={ticks.slice(0, now).join('')} stroke="text" strokeW={1.2} />
          {[...new Set(events.map(e => e.day))].map(d => { const [x, y] = at(d - 0.5, R - 52); return d <= total && <Circle key={d} cx={x} cy={y} r={4.5} fill="accent" /> })}
          <Line x1={at(now - 0.5, R * 0.62)[0]} y1={at(now - 0.5, R * 0.62)[1]} x2={hx} y2={hy} stroke="accent" strokeW={3} />
        </Draw>
        <Col w={S * 0.56} align="center" gap={2}>
          <Text size={16} color="muted">{weekday}</Text>
          <Text font="didone" size={screen.narrow ? 76 : 132} weight={700} leading={1}>{date}</Text>
          <Text font="didone" size={screen.narrow ? 25 : 38} italic align="center" leading={1.1} color="accent">{m.name}</Text>
          <Text size={screen.narrow ? 14 : 16} color="muted" align="center">{world.year} {world.era}</Text>
          <Draw w={world.moons.length * 76} h={64}>{world.moons.map(([name, n], i) => <Fragment key={i}><Moon part={((first + now) % Math.max(1, n)) / Math.max(1, n)} x={38 + i * 76} y={24} r={i ? 11 : 17} /><Label x={38 + i * 76} y={60} anchor="center" size={12} color="muted">{name}</Label></Fragment>)}</Draw>
        </Col>
      </Stack>
      <Col w={screen.narrow ? 'fill' : 330} gap={20}>
        <Row w="fill" gap={6}><Button icon="chevron-left" label="Day before" onPress={() => turn(-1)} /><Button icon="chevron-right" label="Next day" onPress={() => turn(1)} /><Space /><Button kind="quiet" icon="settings" onPress={() => setEdit(true)}>The rules</Button></Row>
        <Col w="fill" gap={6}>
          {today.map(e => <Row key={e.id} w="fill" gap={8}><Text grow size={24} leading={1.25}>{e.name}</Text><Icon name="close" size={16} color="muted" label="Remove" onPress={() => events.remove(e.id)} /></Row>)}
          {!today.length && <Text size={20} italic color="muted">Nothing is remembered on this day.</Text>}
          <Input placeholder="Something happens every year" value={what} onChange={setWhat} onEnter={add} end={<Icon name="plus" size={16} label="Add to this day" onPress={add} />} />
        </Col>
        <Col w="fill" gap={0}>{later.map(e => <Row key={e.id} w="fill" h={44} gap={12} border="line" borders="t" onPress={() => setDay(Math.min(total, e.day))}><Text grow size={16} lines={1}>{e.name}</Text><Text size={14} color="muted">{dateOf(e.day)}</Text></Row>)}</Col>
      </Col>
      {edit && (
        <Sheet title="The rules of this year" onClose={() => setEdit(false)}>
          <Row w="fill" gap={8}><Input w={90} type="number" label="Year" value={String(world.year)} onChange={v => setWorld({ ...world, year: Math.max(1, Math.round(+v) || 1) })} /><Input grow label="Era" placeholder="Era" value={world.era} onChange={era => setWorld({ ...world, era })} /></Row>
          <Text color="muted" size={14}>{world.months.length} months, {total} days</Text>
          {world.months.map(([n, d], i) => <Row key={i} w="fill" gap={8}><Col w={6} h={30} bg={INKS[i % INKS.length]} /><Input grow label={`Month ${i + 1}`} value={n} onChange={v => put('months', i, [v, d])} /><Input w={72} type="number" label="Days" value={String(d)} onChange={v => put('months', i, [n, Math.max(1, Math.min(90, Math.round(+v) || 1))])} />{world.months.length > 1 && <Icon name="close" size={15} color="muted" label="Remove month" onPress={() => setWorld({ ...world, months: world.months.toSpliced(i, 1) })} />}</Row>)}
          {world.months.length < 16 && <Button kind="quiet" icon="plus" onPress={() => setWorld({ ...world, months: [...world.months, ['New month', 30]] })}>A month</Button>}
          <Text color="muted" size={14}>Days of the week, with commas</Text><Input label="Week" value={world.week.join(', ')} onChange={v => setWorld({ ...world, week: v.split(',').map(x => x.trimStart()).slice(0, 14) })} />
          <Text color="muted" size={14}>Moons, and days from full to full</Text>{world.moons.map(([n, d], i) => <Row key={i} w="fill" gap={8}><Input grow label={`Moon ${i + 1}`} value={n} onChange={v => put('moons', i, [v, d])} /><Input w={72} type="number" label="Days" value={String(d)} onChange={v => put('moons', i, [n, Math.max(2, Math.round(+v) || 2)])} /></Row>)}
        </Sheet>)}
    </Side>
  )
}
