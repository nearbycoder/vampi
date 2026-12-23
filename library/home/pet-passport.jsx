export const page = { title: 'Pet passport', icon: 'paw', about: 'Jabs, chip number and weight, as a passport', style: {
  dark: false, colors: { bg: '#7a2433', surface: '#f4eee4', raised: '#e7dccb', line: '#cdbda6', text: '#2b2330', muted: '#6d6068', accent: '#7a2433', onAccent: '#fbf5ea', bad: '#a8321f' },
  fonts: { body: 'serif', title: 'serif' }, radius: { control: 3, card: 6 } } }
export const samples = {
  './pets': [{ id: 'miso', name: 'Miso', kind: 'Cat', breed: 'European shorthair', born: '2021-04-18', chip: '276098106514237' }, { id: 'bruno', name: 'Bruno', kind: 'Dog', breed: 'Border terrier', born: '2018-09-02', chip: '276095620118840' }],
  './jabs': [{ pet: 'miso', what: 'Rabies', on: today(-410), years: 3 }, { pet: 'miso', what: 'Cat flu', on: today(-347), years: 1 }, { pet: 'miso', what: 'Panleucopenia', on: today(-347), years: 3 }, { pet: 'bruno', what: 'Rabies', on: today(-120), years: 3 }, { pet: 'bruno', what: 'Lepto', on: today(-380), years: 1 }],
  './weights': [['miso', -300, 4.1], ['miso', -90, 4.6], ['miso', -10, 4.5], ['bruno', -120, 6.9], ['bruno', -20, 7]].map(([pet, d, kg]) => ({ pet, on: today(d), kg })) }
const MON = 'JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' '), say = d => `${d.slice(8)} ${MON[+d.slice(5, 7) - 1]} ${d.slice(0, 4)}`
const due = j => `${+j.on.slice(0, 4) + j.years}${j.on.slice(4)}`, INKS = ['#2b4d8f', '#7a2433', '#2d6a52', '#6a3f7d']
const code = (s, n) => s.toUpperCase().replace(/[^A-Z0-9]/g, '<').padEnd(n, '<').slice(0, n)

function Face({ kind, w }) {
  return (
    <Draw w={w} h={w * 1.25} view={[80, 100]} bg="raised">
      {kind === 'Cat' ? <><Path d="M14 100Q12 78 28 72H52Q68 78 66 100Z" fill="#2b2330" /><Path d="M31 74Q40 96 49 74Z" fill="#f4eee4" /><Path d="M18 52L16 20L31 32Q40 29 49 32L64 20L62 52Q62 76 40 76Q18 76 18 52Z" fill="#2b2330" /><Path d="M25 50Q31 44 36 51Q30 56 25 50ZM55 50Q49 44 44 51Q50 56 55 50Z" fill="#c9b44c" /></>
        : <><Path d="M12 100Q12 80 28 74H52Q68 80 68 100Z" fill="#9a7550" /><Path d="M20 34Q8 34 10 54Q18 56 24 46ZM60 34Q72 34 70 54Q62 56 56 46Z" fill="#5f4630" /><Path d="M20 40Q22 24 40 24T60 40V56Q58 80 40 80T20 56Z" fill="#a98259" /><Circle cx={31} cy={47} r={3.4} fill="#241a12" /><Circle cx={49} cy={47} r={3.4} fill="#241a12" /><Path d="M34 58H46Q45 65 40 65T34 58Z" fill="#241a12" /></>}
    </Draw>
  )
}

function Stamp({ j, i, onPress }) {
  const end = due(j), left = Math.round((Date.parse(end) - Date.parse(today())) / 864e5), ink = left < 0 ? '#b02a2a' : INKS[i % 4], round = i % 3 === 1
  return (
    <Draw w={158} h={118} onPress={onPress} label={`${j.what}, good until ${say(end)}`} opacity={0.88}>
      {[0, 6].map(o => round ? <Circle key={o} cx={79} cy={59} r={56 - o} stroke={ink} strokeW={o ? 1 : 2.5} /> : <Rect key={o} x={4 + o} y={12 + o} w={150 - o * 2} h={94 - o * 2} r={i % 3 ? 14 - o : 2} stroke={ink} strokeW={o ? 1 : 2.5} />)}
      <Label x={79} y={44} anchor="center" size={j.what.length > 11 ? 12 : 17} weight={700} color={ink}>{j.what}</Label>
      <Label x={79} y={64} anchor="center" size={12} color={ink} font="mono">{say(j.on)}</Label>
      <Label x={79} y={83} anchor="center" size={12} weight={600} color={ink}>{left < 0 ? 'RUN OUT' : left < 60 ? `${left} DAYS LEFT` : `TO ${end.slice(0, 4)}`}</Label>
    </Draw>
  )
}

const Curve = ({ kg }) => (
  <Draw w="fill" h={104}>
    {({ w }) => { const all = kg.map(k => k.kg), low = Math.min(...all), span = Math.max(...all) - low || 1, p = kg.map((k, i) => [24 + i * (w - 48) / (kg.length - 1), 66 - (k.kg - low) / span * 40])
      return <><Poly points={p} stroke="accent" strokeW={2} />{p.map(([x, y], i) => <Fragment key={i}><Circle cx={x} cy={y} r={4} fill="surface" stroke="accent" strokeW={2} /><Label x={x} y={y - 12} anchor="center" size={13}>{kg[i].kg}</Label><Label x={x} y={96} anchor="center" size={12} color="muted">{MON[+kg[i].on.slice(5, 7) - 1]}</Label></Fragment>)}</> }}
  </Draw>
)

const Flow = screen.narrow ? Col : Row
export default function PetPassport() {
  const pets = useRecords('./pets'), jabs = useRecords('./jabs', { sort: '-on' }), weights = useRecords('./weights', { sort: 'on' })
  const [id, setId] = useState('miso')
  const [form, setForm] = useState(null)
  const issue = kind => setId(pets.add({ name: 'New pet', kind, breed: '', born: today(), chip: '' }))
  const p = pets.get(id) ?? pets[0]
  if (!p) return <Page><Empty icon="paw" title="No pets" action={<Button kind="primary" onPress={() => issue('Cat')}>Issue one</Button>} /></Page>
  const mine = jabs.filter(j => j.pet === p.id), kg = weights.filter(w => w.pet === p.id), age = Math.floor((Date.parse(today()) - Date.parse(p.born)) / 31557e6), last = kg.at(-1)
  const set = v => setForm({ ...form, ...v }), save = () => {
    const f = form
    if (f.type === 'jab' && f.what.trim()) jabs.add({ pet: p.id, what: f.what.trim(), on: today(), years: f.years })
    if (f.type === 'kg' && +f.kg > 0) weights.put(`${p.id}-${today()}`, { pet: p.id, on: today(), kg: +f.kg })
    if (f.type === 'pet') pets.put(p.id, { name: f.name.trim() || p.name, breed: f.breed, chip: f.chip })
    setForm(null)
  }
  const Line2 = ({ l, v, mono }) => <Col gap={0}><Text size={12} color="muted">{l}</Text><Text size={17} weight={600} mono={mono} leading={1.25}>{v || 'Not given'}</Text></Col>
  const sheet = { grow: !screen.narrow, w: 'fill', minH: screen.narrow ? undefined : 560, bg: 'surface', gap: 20, pad: screen.narrow ? 20 : 34 }
  return (
    <Col w="fill" minH={screen.height} align="center" justify="center" gap={20} pad={screen.narrow ? [14, 18] : [48, 36]}>
      <Row w="fill" maxW={1080} gap={18}>
        {pets.map(o => <Text key={o.id} size={20} weight={600} color="onAccent" opacity={o.id === p.id ? 1 : 0.6} underline={o.id === p.id} onPress={() => setId(o.id)}>{o.name}</Text>)}<Space />
        <Text color="onAccent" onPress={() => issue(p.kind === 'Cat' ? 'Dog' : 'Cat')}>Issue another</Text>
      </Row>
      <Flow w="fill" maxW={1080} gap={screen.narrow ? 3 : 0} align="stretch" shadow="pop">
        <Col {...sheet} radius={screen.narrow ? 6 : [8, 0, 0, 8]}>
          <Row w="fill"><Text grow weight={600} color="accent">Passport for a {p.kind.toLowerCase()}</Text><Button size="sm" kind="quiet" icon="edit" label="Change details" onPress={() => setForm({ type: 'pet', ...p })} /></Row>
          <Row w="fill" gap={screen.narrow ? 16 : 26} align="start"><Face kind={p.kind} w={screen.narrow ? 118 : 164} />
            <Col grow gap={11}><Text size={34} weight={600} leading={1}>{p.name}</Text><Line2 l="Breed" v={p.breed} /><Line2 l="Born" v={`${say(p.born)}, ${age} ${age === 1 ? 'year' : 'years'}`} /></Col></Row>
          <Line2 l="Microchip" mono v={p.chip.replace(/(\d{3})(?=\d)/g, '$1 ')} />
          <Space />
          <Text mono size={screen.narrow ? 11.5 : 15} leading={1.7} lines={2}>{`P<${code(p.kind, 3)}${code(p.name + '<<' + p.breed, 24)}\n${code(p.chip, 16)}${p.born.replaceAll('-', '')}<<<`}</Text>
        </Col>
        <Col {...sheet} radius={screen.narrow ? 6 : [0, 8, 8, 0]} border="line" borders="l">
          <Row w="fill"><Text grow weight={600} color="accent">Vaccinations</Text><Button size="sm" icon="syringe" onPress={() => setForm({ type: 'jab', what: '', years: 1 })}>Stamp</Button></Row>
          <Row wrap gap={14} w="fill">{mine.map((j, i) => <Stamp key={j.id} j={j} i={i} onPress={() => setForm({ type: 'old', j })} />)}{!mine.length && <Text color="muted">None yet.</Text>}</Row>
          <Space />
          <Row w="fill"><Text grow weight={600} color="accent">Weight{last ? `, ${last.kg} kg` : ''}</Text><Button size="sm" icon="plus" onPress={() => setForm({ type: 'kg', kg: String(last?.kg ?? '') })}>Weigh</Button></Row>
          {kg.length > 1 && <Curve kg={kg} />}
        </Col>
      </Flow>
      {form && (
        <Dialog title={{ jab: 'New vaccination', kg: `What does ${p.name} weigh?`, pet: 'Details', old: form.j?.what }[form.type]} onClose={() => setForm(null)} actions={form.type === 'old'
? <><Button kind="danger" onPress={() => { jabs.remove(form.j.id); setForm(null) }}>Remove</Button><Space /><Button kind="primary" onPress={() => { jabs.put(form.j.id, { on: today() }); setForm(null) }}>Given again today</Button></> : <Button kind="primary" onPress={save}>Save</Button>}>
          {form.type === 'old' && <Text>Given {say(form.j.on)}, good until {say(due(form.j))}.</Text>}
          {form.type === 'jab' && <><Field label="Against" value={form.what} onChange={what => set({ what })} /><Row w="fill"><Text grow>Years</Text><Stepper value={form.years} max={5} onChange={years => set({ years })} /></Row></>}
          {form.type === 'kg' && <Input type="number" value={form.kg} onChange={v => set({ kg: v })} onEnter={save} />}
          {form.type === 'pet' && ['name', 'breed', 'chip'].map(k => <Field key={k} label={{ name: 'Name', breed: 'Breed', chip: 'Chip number' }[k]} value={form[k]} onChange={v => set({ [k]: v })} />)}
        </Dialog>
      )}
    </Col>
  )
}
