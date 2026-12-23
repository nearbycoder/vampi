export const page = { title: 'Lives side by side', icon: 'hourglass', about: 'Who was alive at the same time', style: {
  dark: false, colors: { bg: '#fafaf8', surface: '#ffffff', raised: '#efefeb', line: '#dcdcd6', text: '#111111', muted: '#77776f', accent: '#ff3d00', onAccent: '#ffffff' },
  fonts: { body: 'grotesk', title: 'didone' }, radius: { control: 0, card: 0 } } }

const P = (name, born, died, what) => ({ name, born, died, what })
export const samples = { './people': [
  P('Leonardo da Vinci', 1452, 1519, 'painter'), P('Michelangelo', 1475, 1564, 'sculptor'), P('William Shakespeare', 1564, 1616, 'playwright'), P('Galileo Galilei', 1564, 1642, 'astronomer'), P('Johannes Kepler', 1571, 1630, 'astronomer'),
  P('Rembrandt', 1606, 1669, 'painter'), P('Isaac Newton', 1643, 1727, 'physicist'), P('J. S. Bach', 1685, 1750, 'composer'), P('Benjamin Franklin', 1706, 1790, 'printer, statesman'), P('W. A. Mozart', 1756, 1791, 'composer'),
  P('Ludwig van Beethoven', 1770, 1827, 'composer'), P('Jane Austen', 1775, 1817, 'novelist'), P('Charles Darwin', 1809, 1882, 'naturalist'), P('Abraham Lincoln', 1809, 1865, 'president'), P('Ada Lovelace', 1815, 1852, 'mathematician'),
  P('Marie Curie', 1867, 1934, 'physicist, chemist'), P('Mahatma Gandhi', 1869, 1948, 'lawyer, leader'), P('Albert Einstein', 1879, 1955, 'physicist'), P('Frida Kahlo', 1907, 1954, 'painter'), P('Alan Turing', 1912, 1954, 'mathematician'), P('Nelson Mandela', 1918, 2013, 'president')] }

export default function Lives() {
  const people = useRecords('./people', { sort: 'born' })
  const [year, setYear] = useSaved('year', 1816)
  const [adding, setAdding] = useState(false)
  const [name, setName] = useState('')
  const [born, setBorn] = useState('')
  const [died, setDied] = useState('')
  const [picked, setPicked] = useState(null)
  const from = Math.min(1440, ...people.map(p => p.born - 10)), to = Math.max(2020, ...people.map(p => (p.died ?? p.born) + 5)), alive = people.filter(p => p.born <= year && p.died >= year)
  const rowH = screen.narrow ? 24 : Math.max(20, Math.min(27, (screen.height - 250) / Math.max(1, people.length))), h = people.length * rowH + 34
  const move = e => setYear(Math.max(from, Math.min(to, Math.round(from + e.x / e.w * (to - from)))))
  useKey('left', () => setYear(year - 1)); useKey('right', () => setYear(year + 1))
  const a = Number(born), b = Number(died), good = name.trim() && a > 0 && b >= a && b - a < 125 && b < 2200
  const add = () => { if (good) { people.add({ name: name.trim(), born: a, died: b, what: '' }); setName(''); setBorn(''); setDied(''); setAdding(false) } }
  const one = people.get(picked)
  return (
    <Col w="fill" pad={screen.narrow ? [16, 20] : [48, 32]} gap={screen.narrow ? 16 : 22}>
      <Row w="fill" align="end" gap={screen.narrow ? 14 : 28} wrap={screen.narrow}>
        <Text font="title" size={screen.narrow ? 76 : 128} leading={0.86} weight={400} color="accent">{year}</Text>
        <Col grow minW={200} gap={4}>
          <Text size={screen.narrow ? 'lg' : 'xl'} leading={1.35}>{alive.length ? alive.map((p, i) => <Fragment key={p.id}>{i ? ', ' : ''}<Text weight={700}>{p.name}</Text><Text color="muted"> {year - p.born || 'born'}</Text></Fragment>) : 'Nobody on this page is alive.'}</Text>
        </Col>
        <Button kind="outline" icon="plus" onPress={() => setAdding(true)}>A life</Button>
      </Row>
      <Draw w="fill" h={h} onDrag={move} onPress={move} cursor="ew-resize" label="Year">
        {({ w }) => {
          const x = y => (y - from) / (to - from) * w, every = w < 500 ? 100 : 50, marks = []
          for (let y = Math.ceil(from / every) * every; y <= to; y += every) marks.push(y)
          return (
            <>
              {marks.map(y => <Fragment key={y}><Line x1={x(y)} x2={x(y)} y1={0} y2={h - 20} stroke="line" strokeW={1} /><Label x={x(y)} y={h - 5} anchor="center" size={11} color="muted">{y}</Label></Fragment>)}
              {people.map((p, i) => {
                const y = i * rowH + rowH / 2, on = p.born <= year && p.died >= year, x1 = x(p.born), x2 = x(p.died), right = x2 + 8 + p.name.length * 6.6 < w
                return <Fragment key={p.id}>
                  <Rect x={x1} y={y - 3} w={Math.max(2, x2 - x1)} h={6} fill={on ? 'text' : '#c9c9c2'} motion="smooth" />
                  {on && <Rect x={x1} y={y - 3} w={Math.max(1, x(year) - x1)} h={6} fill="accent" />}
                  <Label x={right ? x2 + 8 : x1 - 8} y={y} anchor={right ? 'start' : 'end'} base="middle" size={12} weight={on ? 700 : 400} color={on ? 'text' : 'muted'}>{p.name}</Label>
                </Fragment>
              })}
              <Line x1={x(year)} x2={x(year)} y1={0} y2={h - 18} stroke="accent" strokeW={1.5} />
              <Circle cx={x(year)} cy={h - 16} r={7} fill="accent" />
            </>
          )
        }}
      </Draw>
      <Row w="fill" gap={12} wrap>
        <Select w={210} placeholder="Look someone up" value={picked} options={people.map(p => ({ value: p.id, label: p.name }))} onChange={id => { setPicked(id); const p = people.get(id); setYear(Math.round((p.born + p.died) / 2)) }} />
        {one ? <><Text grow minW={200}>{one.name}, {one.born} to {one.died}{one.what ? `, ${one.what}` : ''}. Shared a year with {people.filter(p => p.id !== one.id && p.born <= one.died && p.died >= one.born).length} others here.</Text><Button kind="quiet" icon="trash" onPress={() => { people.remove(one.id); setPicked(null) }}>Remove</Button></> : <Text color="muted" grow minW={200}>Drag across the years. The number after a name is the age in that year, give or take one.</Text>}
      </Row>
      <Dialog open={adding} title="Add a life" onClose={() => setAdding(false)} actions={<Button kind="primary" off={!good} onPress={add}>Add</Button>}>
        <Field label="Name" value={name} onChange={setName} placeholder="Clara Schumann" focus />
        <Row w="fill" gap={12}><Field grow label="Born" type="number" value={born} onChange={setBorn} placeholder="1819" /><Field grow label="Died" type="number" value={died} onChange={setDied} placeholder="1896" onEnter={add} /></Row>
      </Dialog>
    </Col>
  )
}
