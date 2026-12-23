export const page = { title: 'Jab booklet', icon: 'syringe', about: 'Vaccinations of the household, page by page', style: {
  dark: false, colors: { bg: '#3a3f45', surface: '#f6d04d', raised: '#eac139', line: '#1b1a14', text: '#1b1a14', muted: '#5d5222', accent: '#1b1a14', onAccent: '#f6d04d', warn: '#a42a18' },
  fonts: { body: 'slab', title: 'slab' }, sizes: { xs: 12, sm: 14, md: 15 }, radius: { control: 2, card: 4 } } }

const FOLK = ['Marta', 'Jonas', 'Ida'], INKS = ['#27408b', '#7a1f4b', '#1d6b4f']
export const samples = { './jabs': [
  { who: 'Marta', what: 'Tetanus, diphtheria', day: '2019-05-14', place: 'Practice Lindenhof', batch: 'AC52B', every: 10 }, { who: 'Marta', what: 'Tick-borne encephalitis', day: '2022-04-02', place: 'Practice Lindenhof', batch: 'X8841', every: 5 }, { who: 'Marta', what: 'Influenza', day: '2026-10-19', place: 'Pharmacy am Markt', batch: 'FL260', every: 1 }, { who: 'Marta', what: 'Hepatitis A', day: '2017-08-21', place: 'Travel clinic', batch: 'HA118', every: 0 },
  { who: 'Jonas', what: 'Tetanus, diphtheria', day: '2015-02-03', place: 'Practice Lindenhof', batch: 'AC11K', every: 10 }, { who: 'Jonas', what: 'Yellow fever', day: '2018-11-12', place: 'Travel clinic', batch: 'YF702', every: 0 }, { who: 'Ida', what: 'Measles, mumps, rubella', day: '2021-06-30', place: 'Dr. Abebe', batch: 'MM309', every: 0 }] }
const MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
const nice = d => { const [y, m, n] = d.split('-').map(Number); return MON[m - 1] ? `${n} ${MON[m - 1]} ${y}` : d }
const again = j => (j.every ? `${+j.day.slice(0, 4) + j.every}${j.day.slice(4)}` : null)
const tidy = d => /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(d)

function Stamp({ jab, i }) {
  const c = INKS[jab.place.length % 3], turn = (i * 37 % 14) - 7
  return (
    <Draw w={92} h={76} label={`Stamp, ${nice(jab.day)}`}>
      <Circle cx={46 + turn / 2} cy={38 + turn / 4} r={34} stroke={c} strokeW={2.4} opacity={0.75} /><Circle cx={46 + turn / 2} cy={38 + turn / 4} r={29} stroke={c} strokeW={1} opacity={0.75} />
      <Line x1={10 + turn} x2={82 + turn / 2} y1={30} y2={30 + turn / 4} stroke={c} strokeW={1.2} opacity={0.75} /><Line x1={10 + turn} x2={82 + turn / 2} y1={47} y2={47 + turn / 4} stroke={c} strokeW={1.2} opacity={0.75} />
      <Label x={46 + turn / 2} y={43 + turn / 5} anchor="center" size={12} weight={700} font="type" color={c}>{jab.day.split('-').reverse().map((x, k) => (k === 2 ? x.slice(2) : x)).join('.')}</Label>
      <Path d={`M${30 + turn} ${66}q8 -16 14 -4q4 6 10 -8q3 -4 8 4q6 6 14 -6`} stroke={c} strokeW={1.6} opacity={0.8} />
    </Draw>
  )
}

export default function JabBooklet() {
  const jabs = useRecords('./jabs')
  const [people, setPeople] = useSaved('people', FOLK)
  const [who, setWho] = useSaved('who', 'Marta')
  const [form, setForm] = useState(null)
  const [name, setName] = useState('')
  const narrow = screen.narrow, list = jabs.where({ who }).by('-day'), due = jabs.filter(j => again(j) && !jabs.some(k => k.who === j.who && k.what === j.what && k.day > j.day)).map(j => ({ ...j, on: again(j) })).sort((a, b) => (a.on > b.on ? 1 : -1))
  const save = () => { if (!form.what.trim() || !tidy(form.day)) return; const { id, ...f } = form; if (id) jabs.put(id, f); else jabs.add({ ...f, who }); setForm(null) }
  const add = () => { const n = name.trim(); if (n && !people.includes(n)) setPeople([...people, n]); if (n) setWho(n); setName('') }
  const Flow = narrow ? Col : Row, w = narrow ? 'fill' : Math.min(1080, screen.width - 100), h = narrow ? undefined : Math.min(690, screen.height - 80)
  const left = (
    <Col w={narrow ? 'fill' : '41%'} h={narrow ? undefined : 'fill'} pad={narrow ? [18, 20] : [34, 32]} gap={narrow ? 14 : 20} border="line" borders={narrow ? 'b' : 'r'} borderW={narrow ? 2 : 1}>
      <Text upper weight={700} track={2} size="sm">Vaccination record</Text>
      <Text size={narrow ? 48 : 68} weight={700} leading={0.95}>{who}</Text>
      {!narrow && <Col grow />}
      <Text weight={700}>Coming round again</Text>
      <Col w="fill" gap={0}>
        {due.slice(0, narrow ? 3 : 6).map(j => <Row key={j.id} w="fill" minH={40} gap={8} border="line" borders="t" onPress={() => setWho(j.who)} label={`${j.what}, ${j.who}`}><Text w={52} weight={700}>{j.on.slice(0, 4)}</Text><Text grow lines={1}>{j.what}</Text><Text size="sm" color={j.on < today() ? 'warn' : 'muted'} weight={j.on < today() ? 700 : 400}>{j.on < today() ? `${j.who}, past` : j.who}</Text></Row>)}
        {!due.length && <Text color="muted">Nothing repeats yet.</Text>}
      </Col>
    </Col>)
  const right = (
    <Scroll grow={!narrow} w={narrow ? 'fill' : undefined} h={narrow ? undefined : 'fill'} pad={narrow ? [18, 16] : [30, 26]} gap={0}>
      {list.map((j, i) => (
        <Row key={j.id} w="fill" gap={12} minH={92} border="line" borders="b" onPress={() => setForm({ ...j })} label={`Change ${j.what}`}>
          <Col grow gap={3}><Text weight={700} size={narrow ? 16 : 18}>{j.what}</Text><Text size="sm" color="muted">{j.place}{j.batch ? `, batch ${j.batch}` : ''}</Text><Text size="sm">{j.every ? `Again ${again(j).slice(0, 4)}` : 'No repeat set'}</Text></Col><Stamp jab={j} i={i} />
        </Row>))}
      {list.length < 6 && <Row w="fill" minH={92} gap={10} onPress={() => setForm({ what: '', day: today(), place: '', batch: '', every: 0 })} label="Add a vaccination"><Icon name="plus" /><Text grow weight={600}>{list.length ? 'Next empty line' : 'The first line is empty'}</Text><Draw w={92} h={76}><Circle cx={46} cy={38} r={33} stroke="muted" strokeW={1.2} dash={[4, 5]} /></Draw></Row>}
    </Scroll>)
  return (
    <Col w="fill" minH={screen.height} align="center" justify={narrow ? 'start' : 'center'} pad={narrow ? [14, 0, 0, 0] : [40, 20]} gap={0}>
      <Row w={w} pad={[narrow ? 12 : 30, 0]} gap={4} align="end">
        {people.map(p => <Row key={p} h={p === who ? 46 : 38} pad={[16, 0]} radius={[8, 8, 0, 0]} bg={p === who ? 'surface' : '#b3983a'} onPress={() => setWho(p)} label={`Page of ${p}`} motion="smooth"><Text weight={700}>{p}</Text></Row>)}
        <Row h={38} w={narrow ? 74 : 130} pad={[10, 0]} radius={[8, 8, 0, 0]} border="#8b9198" borders="tlr"><Entry grow color="#ffffff" placeholder="Name" label="Add a person" value={name} onChange={setName} onEnter={add} /></Row>
      </Row>
      <Flow w={w} h={h} bg="surface" radius={narrow ? 0 : 6} align="stretch" shadow={{ y: 18, blur: 40, color: '#00000066' }}>{left}{right}</Flow>
      {form && <Dialog title={form.id ? form.what : `New for ${who}`} onClose={() => setForm(null)} actions={<>{form.id && <Button onPress={() => { jabs.remove(form.id); setForm(null) }}>Remove</Button>}<Button kind="primary" onPress={save}>Stamp it</Button></>}>
        <Field label="Against" value={form.what} onChange={what => setForm({ ...form, what })} />
        <Field label="Date" placeholder="2026-10-19" error={tidy(form.day) ? null : 'Write it as year-month-day'} value={form.day} onChange={day => setForm({ ...form, day })} />
        <Row w="fill" gap={10}><Field grow label="Where" value={form.place} onChange={place => setForm({ ...form, place })} /><Field w={110} label="Batch" value={form.batch} onChange={batch => setForm({ ...form, batch })} /></Row>
        <Row w="fill"><Text grow>{form.every ? `Repeat after ${form.every} ${form.every === 1 ? 'year' : 'years'}` : 'No repeat'}</Text><Stepper value={form.every} max={20} onChange={every => setForm({ ...form, every })} /></Row>
      </Dialog>}
    </Col>
  )
}
