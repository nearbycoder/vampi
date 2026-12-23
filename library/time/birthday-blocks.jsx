export const page = { title: 'Birthday blocks', icon: 'gift', about: 'Twelve fields of colour, and whose day falls in each', style: {
  dark: false, colors: { bg: '#f4efe6', surface: '#fffdf8', raised: '#e8e0d2', line: '#cbbfab', text: '#1c1a17', muted: '#6d665a', accent: '#1c1a17', onAccent: '#fffdf8' },
  fonts: { body: 'grotesk', title: 'grotesk' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 26 }, radius: { control: 0, card: 0 } } }
export const samples = { './people': [
  { name: 'Ada', on: '01-09', year: 1991 }, { name: 'Uncle Piet', on: '01-23', year: 1951 }, { name: 'Clem', on: '02-29', year: 1996 }, { name: 'Mirjam', on: '03-12', year: 1987 }, { name: 'Dad', on: '04-02', year: 1956 }, { name: 'Tomasz', on: '04-30' }, { name: 'Sam', on: '05-22', year: 1986 }, { name: 'The twins', on: '06-17', year: 2019 }, { name: 'Grandma Ruth', on: '07-01', year: 1934 }, { name: 'Jo', on: '07-28' },
  { name: 'Mum', on: '10-08', year: 1961 }, { name: 'Adaeze', on: '10-15', year: 1989 }, { name: 'Nils', on: '11-04', year: 2017 }, { name: 'Ines', on: '12-27', year: 1990 }, { name: 'Marek', on: '12-30' }] }

const MONTHS = 'January February March April May June July August September October November December'.split(' ')
// Twelve fields, cold to warm and back again, with the ink that reads on each.
const FIELDS = [['#23407a', '#f3ead4'], ['#5b7fb8', '#0d1526'], ['#8fb9a8', '#12261e'], ['#c5d36b', '#23280a'], ['#f2d443', '#2a2203'], ['#f5a93b', '#2d1a02'], ['#ee6b3b', '#2b0d02'], ['#d43d3f', '#fff1e6'], ['#a92f55', '#fdeae6'], ['#74365f', '#fbe8ef'], ['#46355f', '#f0e6f7'], ['#1f2d4d', '#f3ead4']]
const leap = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0
const read = t => { const m = t.trim().match(/^(\d{1,2})\s+([A-Za-z]{3})[a-z]*(?:\s+(\d{4}))?\s+(.+)$/), k = m && MONTHS.findIndex(x => x.slice(0, 3).toLowerCase() === m[2].toLowerCase()); if (!m || k < 0 || +m[1] < 1 || +m[1] > new Date(Date.UTC(2024, k + 1, 0)).getUTCDate()) return null; return { on: `${String(k + 1).padStart(2, '0')}-${m[1].padStart(2, '0')}`, year: m[3] ? +m[3] : null, name: m[4].trim() } }

export default function BirthdayBlocks() {
  const n = screen.narrow, people = useRecords('./people'), t = today(), Y = +t.slice(0, 4), M0 = +t.slice(5, 7) - 1
  const [words, setWords] = useState('')
  const [open, setOpen] = useState(null)
  // Someone born on 29 February has their day on the 28th when there is none.
  const next = p => { for (const y of [Y, Y + 1]) { const on = p.on === '02-29' && !leap(y) ? '02-28' : p.on, d = `${y}-${on}`; if (d >= t) return { ...p, date: d, left: Math.round((Date.parse(d) - Date.parse(t)) / 864e5), age: p.year ? y - p.year : null } } }
  const all = people.map(next).sort((a, b) => a.left - b.left), first = all[0], item = read(words), one = all.find(p => p.id === open), add = () => { if (item) { people.add(item); setWords('') } }
  const when = k => k === 0 ? 'today' : k === 1 ? 'tomorrow' : `in ${k} days`, about = p => p.age === null ? '' : p.age === 0 ? 'born' : String(p.age)
  const rows = n ? 12 : 3, high = n ? undefined : (screen.height - 132) / rows
  const block = m => {
    const [ink, on] = FIELDS[m], list = all.filter(p => +p.on.slice(0, 2) === m + 1).sort((a, b) => a.on < b.on ? -1 : 1), here = m === M0
    return (
      <Col key={m} w="fill" h={high} minH={n ? 56 : undefined} bg={ink} color={on} pad={n ? [16, 13] : [18, 16]} gap={n ? 8 : 6} justify={n ? 'center' : 'between'} clip>
        <Row w="fill" gap={8}><Text size={n ? 16 : 19} weight={700} color={on} grow>{MONTHS[m]}</Text>{here && <Text size="sm" color={on}>{+t.slice(8)} today</Text>}</Row>
        {list.length > 0 && <Col w="fill" gap={n ? 2 : 1}>{list.map(p => { const lead = p.id === first?.id; return (
          <Row key={p.id} w="fill" gap={12} align="baseline" onPress={() => setOpen(open === p.id ? null : p.id)} label={`${p.name}, ${+p.on.slice(3)} ${MONTHS[m]}`} minH={n ? 36 : 0}>
            <Text w={n ? 40 : 38} size={lead ? 29 : n ? 23 : 24} weight={700} color={on} leading={1.15}>{+p.on.slice(3)}</Text><Text grow size={lead ? 23 : 17} weight={lead ? 700 : 500} lines={1} color={on}>{p.name}</Text><Text size={15} color={on}>{about(p)}</Text>
          </Row>) })}</Col>}
      </Col>)
  }
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Row w="fill" h={n ? undefined : 132} pad={n ? [16, 18] : [32, 0]} gap={n ? 14 : 40} wrap={n}>
        <Col grow minW={n ? 300 : undefined} gap={0}>
          {one ? <><Text size={n ? 28 : 38} weight={700} track={-1} leading={1.1} lines={1}>{one.name}, {+one.on.slice(3)} {MONTHS[+one.on.slice(0, 2) - 1]}{one.year ? ` ${one.year}` : ''}</Text><Row gap={12}><Text size="lg" color="muted">{when(one.left)}{one.age ? `, turning ${one.age}` : ''}</Text><Text size="sm" underline onPress={() => { people.remove(one.id); setOpen(null) }}>Remove</Text></Row></>
            : first ? <><Text size={n ? 28 : 38} weight={700} track={-1} leading={1.1}>{first.name}{first.age ? ` turns ${first.age}` : ''} {when(first.left)}</Text><Text size="lg" color="muted">{all[1] ? `Then ${all[1].name}, ${when(all[1].left)}` : 'Add the next one'}</Text></> : <Text size={28} weight={700}>Whose birthday comes first?</Text>}
        </Col>
        <Input w={n ? '100%' : 330} h={48} label="Another birthday" placeholder="4 Nov 2017 Nils" value={words} onChange={setWords} onEnter={add} end={<Icon name="plus" size={20} label="Add" opacity={item ? 1 : 0.4} onPress={add} />} />
      </Row>
      <Grid cols={n ? 1 : 4} gap={0}>{MONTHS.map((_, m) => block(m))}</Grid>
    </Col>
  )
}
