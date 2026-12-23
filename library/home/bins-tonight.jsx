export const page = { title: 'Bins tonight', icon: 'trash', about: 'Which bins go to the kerb, and when', style: {
  dark: false, colors: { bg: '#dfe7e4', surface: '#ffffff', raised: '#cfdad6', line: '#b5c4bf', text: '#17211f', muted: '#52625d', accent: '#17211f', onAccent: '#ffffff', bad: '#a8321f' },
  fonts: { body: 'grotesk', title: 'black' }, radius: { control: 999, card: 0 }, sizes: { md: 15 } } }
export const samples = { './bins': [{ name: 'Rubbish', color: '#3a4247', every: 2, first: today(1) }, { name: 'Paper', color: '#2f6fb0', every: 4, first: today(1) }, { name: 'Garden', color: '#5d8a3a', every: 2, first: today(8) }, { name: 'Glass', color: '#c2573a', every: 4, first: today(15) }, { name: 'Food', color: '#a8792f', every: 1, first: today(1) }] }
const COLORS = ['#3a4247', '#2f6fb0', '#5d8a3a', '#c2573a', '#a8792f', '#7a4f86'], DAY = 864e5
const WD = 'Sunday Monday Tuesday Wednesday Thursday Friday Saturday'.split(' '), MON = 'January February March April May June July August September October November December'.split(' ')
const num = d => Date.parse(d) / DAY, day = n => new Date(n * DAY), goes = (b, n) => n >= num(b.first) - 364 && ((n - num(b.first)) % (b.every * 7) + b.every * 7) % (b.every * 7) === 0
const EVERY = [[1, 'Every week'], [2, 'Every 2 weeks'], [3, 'Every 3 weeks'], [4, 'Every 4 weeks']].map(([value, label]) => ({ value, label }))

function Bin({ b, h, out, small }) {
  const w = h * 0.62
  return (
    <Draw w={w} h={h} view={[62, 100]} opacity={out ? 0.35 : 1}>
      <Path d="M8 22H54L49 92H13Z" fill={b.color} /><Path d="M8 22H54L53 33H9Z" fill="#00000026" />
      <Path d="M4 14Q5 9 10 9H52Q57 9 58 14V22H4Z" fill={b.color} /><Path d="M4 14Q5 9 10 9H52Q57 9 58 14V15H4Z" fill="#ffffff33" /><Rect x={22} y={5} w={18} h={5} r={2} fill={b.color} />
      {!small && <><Path d="M22 44V82M31 44V82M40 44V82" stroke="#ffffff2e" strokeW={2.5} /><Circle cx={16} cy={91} r={7} fill="#17211f" /><Circle cx={16} cy={91} r={2.6} fill="#dfe7e4" /></>}
      {out && <Path d="M19 58l9 9l17 -19" stroke="#ffffff" strokeW={5} />}
    </Draw>
  )
}

export default function BinsTonight() {
  const bins = useRecords('./bins')
  const [out, setOut] = useSaved('out', [])
  const [edit, setEdit] = useState(null)
  const t = num(today()), days = Array.from({ length: 57 }, (_, i) => t + i).map(n => [n, bins.filter(b => goes(b, n))]).filter(([, l]) => l.length)
  const [next, list = []] = days.find(([n, l]) => n > t || l.some(b => !out.includes(`${n}/${b.id}`))) ?? [], left = list.filter(b => !out.includes(`${next}/${b.id}`))
  const when = next === undefined ? 'No bins' : next === t ? 'This morning' : next === t + 1 ? 'Tonight' : `${WD[day(next - 1).getUTCDay()]} night`
  const put = b => { const k = `${next}/${b.id}`; setOut(out.includes(k) ? out.filter(x => x !== k) : [...out.slice(-20), k]) }
  const big = screen.narrow ? Math.min(200, (screen.width - 48) / Math.max(1.8, list.length) * 1.5) : Math.min(330, 1500 / Math.max(4, list.length))
  const names = list.map(b => b.name.toLowerCase()), said = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0]
  const save = () => { if (!edit.name.trim()) return; const { id, ...b } = edit; b.name = b.name.trim(); if (id) bins.put(id, b); else bins.add(b); setEdit(null) }
  return (
    <Col w="fill" minH={screen.height} justify="between" gap={28}>
      <Row w="fill" pad={screen.narrow ? [26, 20, 0, 20] : [44, 48, 0, 48]} align="start" gap={20}>
        <Col grow gap={8}>
          <Text font="black" size={screen.narrow ? 44 : 104} weight={400} leading={0.95} track={screen.narrow ? -1 : -4}>{when}</Text>
          <Text size={screen.narrow ? 18 : 24} maxW={620}>{!list.length ? 'Add your bins and the day they are collected.' : left.length ? `Put out ${said}. They are emptied on ${WD[day(next).getUTCDay()]}, ${day(next).getUTCDate()} ${MON[day(next).getUTCMonth()]}.` : 'All of it is out at the kerb.'}</Text>
        </Col>
        {!screen.narrow && <Button icon="plus" kind="outline" onPress={() => setEdit({ name: '', color: COLORS[bins.length % 6], every: 2, first: today(1) })}>Bin</Button>}
      </Row>
      <Col w="fill" gap={0}>
        <Row w="fill" justify="center" align="end" gap={screen.narrow ? 6 : 44}>
          {list.map(b => <Col key={b.id} align="center" gap={0} onPress={() => put(b)} label={`${b.name} is ${out.includes(`${next}/${b.id}`) ? 'out' : 'in'}`}><Text weight={600} size={screen.narrow ? 14 : 18}>{b.name}</Text><Bin b={b} h={big} out={out.includes(`${next}/${b.id}`)} /></Col>)}
        </Row>
        <Col w="fill" h={10} bg="text" /><Col w="fill" h={26} bg="raised" />
        <Grid w="fill" cols={screen.narrow ? 2 : 6} gap={0} bg="surface">
          {days.filter(([n]) => n !== next).slice(0, screen.narrow ? 4 : 6).map(([n, l]) => (
            <Col key={n} gap={10} pad={screen.narrow ? 16 : [24, 22]} border="line" borders="r">
              <Text weight={600}>{WD[day(n).getUTCDay()].slice(0, 3)} {day(n).getUTCDate()} {MON[day(n).getUTCMonth()].slice(0, 3)}</Text>
              <Row gap={6}>{l.map(b => <Stack key={b.id} onPress={() => setEdit(b)} label={`Change ${b.name}`}><Bin b={b} h={44} small /></Stack>)}</Row>
              <Text size="sm" color="muted" lines={1}>{l.map(b => b.name).join(', ')}</Text>
            </Col>
          ))}
        </Grid>
        {screen.narrow && <Col w="fill" pad={16} bg="surface"><Button wide icon="plus" onPress={() => setEdit({ name: '', color: COLORS[bins.length % 6], every: 2, first: today(1) })}>Add a bin</Button></Col>}
      </Col>
      {edit && (
        <Dialog title={edit.id ? edit.name || 'Bin' : 'A new bin'} onClose={() => setEdit(null)} actions={<>{edit.id && <Button kind="danger" onPress={() => { bins.remove(edit.id); setEdit(null) }}>Remove</Button>}<Space /><Button kind="primary" onPress={save}>Save</Button></>}>
          <Field label="What goes in it" value={edit.name} onChange={name => setEdit({ ...edit, name })} placeholder="Cans and plastic" />
          <Row gap={10}>{COLORS.map(c => <Col key={c} w={34} h={34} radius={17} bg={c} border={edit.color === c ? 'text' : 'line'} borderW={3} label={`Colour ${c}`} onPress={() => setEdit({ ...edit, color: c })} />)}</Row>
          <Row w="fill" gap={12}><Text grow>Collected</Text><Select value={edit.every} options={EVERY} onChange={every => setEdit({ ...edit, every })} /></Row>
          <Row w="fill" gap={12}><Text grow>Next time</Text><Select value={edit.first} options={[...new Set([edit.first, ...Array.from({ length: 28 }, (_, i) => today(i))])].map(d => ({ value: d, label: `${WD[day(num(d)).getUTCDay()].slice(0, 3)} ${+d.slice(8)} ${MON[+d.slice(5, 7) - 1]}` }))} onChange={first => setEdit({ ...edit, first })} /></Row>
        </Dialog>
      )}
    </Col>
  )
}
