export const page = { title: 'Chore wheel', icon: 'refresh', about: 'A turn a week, so everybody gets the bathroom', style: {
  dark: false, colors: { bg: '#f3ead9', surface: '#fbf6ea', raised: '#e9dcc3', line: '#d8c7a7', text: '#2c2a26', muted: '#6f6654', accent: '#bf4e30', onAccent: '#fff8ec', bad: '#a8321f' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 999, card: 0 }, sizes: { md: 15 } } }
export const samples = {
  './people': [{ name: 'Nora', color: '#bf4e30' }, { name: 'Idris', color: '#b87a14' }, { name: 'Lena', color: '#5c7f6b' }, { name: 'Papa', color: '#35506b' }],
  './chores': ['Bathroom', 'Hoovering', 'Kitchen floor', 'Bins', 'Laundry', 'Dishwasher', 'Shopping', 'Stairs'].map(name => ({ name })) }
const INKS = ['#bf4e30', '#b87a14', '#5c7f6b', '#35506b', '#a8577e', '#7a6a4f'], C = 260
const weekOf = d => Math.floor((Date.parse(d) / 864e5 + 3) / 7)
const at = (r, deg) => [C + r * Math.cos(deg * Math.PI / 180), C + r * Math.sin(deg * Math.PI / 180)]
const slice = (r0, r1, a, b) => { const p = (r, d) => at(r, d).map(v => v.toFixed(1)).join(' '), big = b - a > 180 ? 1 : 0
  return `M${p(r1, a)}A${r1} ${r1} 0 ${big} 1 ${p(r1, b)}L${p(r0, b)}A${r0} ${r0} 0 ${big} 0 ${p(r0, a)}Z` }

export default function ChoreWheel() {
  const people = useRecords('./people'), chores = useRecords('./chores')
  const [nudge, setNudge] = useSaved('nudge', 0)
  const [done, setDone] = useSaved('done', {})
  const [ahead, setAhead] = useState(0)
  const [name, setName] = useState('')
  const [who, setWho] = useState('')
  const [edit, setEdit] = useState(false)
  const week = weekOf(today()) + ahead, n = Math.max(1, people.length), m = Math.max(1, chores.length)
  const personOf = i => people[(Math.floor(i * n / m) + week + nudge) % n]
  const did = done[week] ?? [], tick = id => setDone({ [week - 1]: done[week - 1] ?? [], ...(ahead ? { [week - ahead]: done[week - ahead] ?? [] } : {}), [week]: did.includes(id) ? did.filter(x => x !== id) : [...did, id] })
  const monday = new Date((week * 7 - 3) * 864e5), label = `${monday.getUTCDate()} ${'January February March April May June July August September October November December'.split(' ')[monday.getUTCMonth()]}`
  const size = screen.narrow ? Math.min(screen.width - 24, 400) : Math.min(620, screen.height - 110)
  const add = (list, v, clear, more) => { if (v.trim()) list.add({ name: v.trim(), ...more }); clear('') }
  const press = e => { // a tap on a chore of the wheel ticks it
    const x = e.x / e.w * 520 - C, y = e.y / e.h * 520 - C, r = Math.hypot(x, y); if (r < 60) return setNudge((nudge + 1) % n)
    const i = Math.floor(((Math.atan2(y, x) * 180 / Math.PI + 450) % 360) / 360 * m); if (r > 150 && r < 256 && chores[i]) tick(chores[i].id)
  }
  const wheel = (
    <Draw w={size} h={size} view={[520, 520]} onPress={press} label="Wheel of chores" cursor="pointer">
      {chores.map((c, i) => {
        const a = -90 + i * 360 / m, b = a + 360 / m, p = personOf(i), ok = did.includes(c.id), [x, y] = at(206, (a + b) / 2), words = c.name.split(' ')
        return (
          <Fragment key={c.id}>
            <Path d={slice(152, 256, a, b)} fill={p ? p.color : 'raised'} opacity={ok ? 0.28 : 1} stroke="bg" strokeW={5} />
            {ok && <Path d={`M${x - 14} ${y + 16}l9 9l18 -20`} stroke="text" strokeW={4} />}
            {words.map((w, k) => <Label key={k} x={x} y={y + (k - (words.length - 1) / 2) * 19 - (ok ? 10 : 0)} anchor="center" base="middle" size={m > 9 ? 13 : 16} weight={600} color={ok ? 'text' : '#fff8ec'}>{w}</Label>)}
          </Fragment>
        )
      })}
      {people.map((p, i) => {
        const k = ((i - week - nudge) % n + n) % n, a = -90 + k * 360 / n, b = a + 360 / n, [x, y] = at(104, (a + b) / 2)
        return <Fragment key={p.id}><Path d={slice(64, 148, a, n === 1 ? b - 0.1 : b)} fill="surface" stroke="bg" strokeW={5} /><Label x={x} y={y} anchor="center" base="middle" size={19} weight={700} color={p.color}>{p.name}</Label></Fragment>
      })}
      <Circle cx={C} cy={C} r={52} fill="text" /><Label x={C} y={C - 8} anchor="center" base="middle" size={13} color="line">Swap</Label><Label x={C} y={C + 10} anchor="center" base="middle" size={13} color="line">round</Label>
    </Draw>
  )
  return (
    <Row w="fill" minH={screen.height} wrap={screen.narrow} align="center" justify="center" gap={screen.narrow ? 24 : 72} pad={screen.narrow ? [12, 24] : [48, 40]}>
      {wheel}
      <Col w={screen.narrow ? 'fill' : 380} gap={24} pad={screen.narrow ? [8, 0] : 0}>
        <Row w="fill" gap={8}>
          <Col grow gap={2}><Text color="muted">{ahead === 0 ? 'This week' : ahead === 1 ? 'Next week' : `In ${ahead} weeks`}</Text><Text size={30} weight={700} leading={1.1}>From {label}</Text></Col>
          <Button icon="chevron-left" label="Week before" off={ahead === 0} onPress={() => setAhead(ahead - 1)} /><Button icon="chevron-right" label="Week after" onPress={() => setAhead(ahead + 1)} />
        </Row>
        <Col w="fill" gap={18}>
          {people.map(p => {
            const mine = chores.filter((c, i) => personOf(i)?.id === p.id), left = mine.filter(c => !did.includes(c.id)).length
            return (
              <Row key={p.id} w="fill" gap={14} align="start">
                <Col w={6} h="fill" radius={3} bg={p.color} />
                <Col grow gap={2}>
                  <Row w="fill"><Text weight={700} size="lg" grow>{p.name}</Text><Text size="sm" color="muted">{!mine.length ? 'week off' : left ? `${left} to do` : 'all done'}</Text>{edit && <Button kind="quiet" size="sm" icon="trash" label={`Remove ${p.name}`} onPress={() => people.remove(p.id)} />}</Row>
                  {mine.map(c => 
                    <Row key={c.id} w="fill" minH={screen.narrow ? 40 : 28}>
                      <Row grow gap={10} onPress={() => tick(c.id)} label={c.name}><Stack w={18} h={18} radius={9} border={p.color} borderW={2} bg={did.includes(c.id) ? p.color : undefined} align="center" justify="center">{did.includes(c.id) && <Icon name="check" size={12} color="#fff8ec" />}</Stack><Text color={did.includes(c.id) ? 'muted' : 'text'}>{c.name}</Text></Row>
                      {edit && <Button kind="quiet" size="sm" icon="trash" label={`Remove ${c.name}`} onPress={() => chores.remove(c.id)} />}
                    </Row>
                  )}
                </Col>
              </Row>
            )
          })}
        </Col>
        {!edit ? <Button kind="quiet" icon="edit" onPress={() => setEdit(true)}>Change people and chores</Button> : <Col w="fill" gap={8}><Row w="fill" gap={8}><Input grow placeholder="Add a chore" value={name} onChange={setName} onEnter={() => add(chores, name, setName)} /><Input grow placeholder="Add a person" value={who} onChange={setWho} onEnter={() => add(people, who, setWho, { color: INKS[people.length % 6] })} /></Row><Button onPress={() => setEdit(false)}>Done</Button></Col>}
      </Col>
    </Row>
  )
}
