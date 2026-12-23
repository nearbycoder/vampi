export const page = { title: 'Plate cost', icon: 'percent', about: 'What a dish costs and what to ask for it' }
export const samples = { './plates': [
  { id: 'p1', name: 'Hake, white beans, aioli', ask: 24, parts: [{ n: 'Hake fillet', q: 170, u: 'g', buy: 21.5 }, { n: 'White beans', q: 80, u: 'g', buy: 3.4 }, { n: 'Olive oil', q: 35, u: 'ml', buy: 9.8 }, { n: 'Egg yolk', q: 1, u: 'pc', buy: 0.32 }, { n: 'Fennel', q: 90, u: 'g', buy: 2.9 }] },
  { id: 'p2', name: 'Mushroom ravioli', ask: 18, parts: [{ n: '00 flour', q: 90, u: 'g', buy: 1.6 }, { n: 'Egg yolk', q: 3, u: 'pc', buy: 0.32 }, { n: 'Mushrooms', q: 140, u: 'g', buy: 11.5 }, { n: 'Butter', q: 40, u: 'g', buy: 9.2 }, { n: 'Parmesan', q: 20, u: 'g', buy: 19 }] },
  { id: 'p3', name: 'Sirloin, bone marrow', ask: 29, parts: [{ n: 'Sirloin', q: 260, u: 'g', buy: 27 }, { n: 'Marrow bone', q: 1, u: 'pc', buy: 0.9 }, { n: 'Potatoes', q: 250, u: 'g', buy: 1.3 }, { n: 'Butter', q: 50, u: 'g', buy: 9.2 }] }] }
const cost = p => p.u === 'pc' ? p.q * p.buy : p.q * p.buy / 1000, sum = d => d.parts.reduce((a, p) => a + cost(p), 0), eur = n => '€' + n.toFixed(2), num = v => Math.max(0, parseFloat(String(v).replace(',', '.')) || 0)

function Cell({ value, onChange, w, label, end }) {
  const [typed, setTyped] = useState(null)
  return <Row w={w} gap={4} h={34} pad={[screen.narrow ? 1 : 8, 0]} radius="control" hover={{ bg: 'raised' }}><Entry grow align="end" label={label} type="number" value={typed ?? String(value)} onChange={v => { setTyped(v); onChange(num(v)) }} onEnter={() => setTyped(null)} />{end && <Text size="sm" color="muted" w={end.length > 2 ? 32 : 18}>{end}</Text>}</Row>
}
export default function PlateCost() {
  const plates = useRecords('./plates'), { chart } = useStyle(), small = screen.narrow
  const [at, setAt] = useSaved('at', 'p1')
  const [aim, setAim] = useSaved('aim', 30)
  const [tax, setTax] = useSaved('tax', 10)
  const [name, setName] = useState('')
  const d = plates.get(at) ?? plates[0], total = d ? sum(d) : 0, net = d ? d.ask / (1 + tax / 100) : 0, share = net ? total / net * 100 : 0, fair = total / (aim / 100) * (1 + tax / 100), ok = share <= aim + 0.5
  const put = parts => plates.put(d.id, { parts }), part = (i, f) => put(d.parts.map((p, k) => k === i ? { ...p, ...f } : p)), ink = i => chart[(i + 1) % chart.length]
  const add = () => { if (name.trim() && !d.parts.some(p => p.n === name.trim())) put([...d.parts, { n: name.trim(), q: 100, u: 'g', buy: 5 }]); setName('') }
  const fresh = () => setAt(plates.add({ name: 'New plate', ask: 15, parts: [] }))
  if (!d) return <Page><Empty icon="utensils" title="No plates costed" action={<Button kind="primary" onPress={fresh}>Cost a plate</Button>} /></Page>
  const high = small ? 0 : Math.min(560, screen.height - 210), most = Math.max(net, total, 0.01)
  return (
    <Page maxW={1120} gap={small ? 22 : 30}>
      <Scroll dir="x" w="fill" gap={8}>{plates.map(p => { const s = sum(p) / (p.ask / (1 + tax / 100) || 1) * 100; return <Row key={p.id} h={40} gap={10} pad={[14, 0]} radius="control" bg={p.id === d.id ? 'raised' : undefined} border={p.id === d.id ? 'muted' : 'line'} onPress={() => setAt(p.id)}><Text lines={1} weight={500}>{p.name}</Text><Text size="sm" color={s > aim + 0.5 ? 'bad' : 'good'}>{Math.round(s)}%</Text></Row> })}{plates.length < 20 && <Button kind="quiet" icon="plus" label="New plate" onPress={fresh} />}</Scroll>
      <Grid cols={small ? 1 : [250, 'fill']} gap={small ? 24 : 56}>
        {!small && (
          <Row w="fill" gap={16} align="end">
            <Col w={110} h={high} gap={2} justify="end">
              <Col w={110} h={Math.max(0, (net - total) / most * (high - 40))} radius={[8, 8, 0, 0]} bg="raised" align="center" justify="center" motion="smooth">{net - total > most * 0.12 && <><Text size="sm" color="muted">Left over</Text><Text weight={600}>{eur(net - total)}</Text></>}</Col>
              {d.parts.map((p, i) => <Col key={i} w={110} h={Math.max(2, cost(p) / most * (high - 40))} bg={ink(i)} motion="smooth"><Text> </Text></Col>)}
            </Col>
            <Col grow h={high} justify="end" gap={0}><Text size={54} weight={600} leading={1} track={-2} color={ok ? 'text' : 'bad'}>{Math.round(share)}%</Text><Text color="muted">of the price is food</Text><Space h={24} /><Text size={24} weight={600}>{eur(total)}</Text><Text size="sm" color="muted">on the plate</Text></Col>
          </Row>)}
        <Col gap={small ? 14 : 18}>
          <Row w="fill" gap={10}><Entry grow label="Plate" size={small ? 24 : 30} weight={600} value={d.name} onChange={v => plates.put(d.id, { name: v })} /><Button kind="quiet" icon="trash" label="Delete this plate" onPress={() => plates.remove(d.id)} /></Row>
          {small && <Row w="fill" align="end" gap={16}><Text size={52} weight={600} leading={1} color={ok ? 'text' : 'bad'}>{Math.round(share)}%</Text><Text color="muted" grow>of the price is food, {eur(total)} on the plate</Text></Row>}
          <Col gap={0}>
            {d.parts.map((p, i) => (
              <Row key={i} w="fill" gap={small ? 4 : 10} h={small ? 48 : 42} border="line" borders="b">
                <Col w={4} h={20} radius={2} bg={ink(i)}><Text> </Text></Col><Entry grow label="Ingredient" value={p.n} onChange={n => part(i, { n })} />
                <Cell w={small ? 74 : 92} label={`Amount of ${p.n}`} value={p.q} end={p.u} onChange={q => part(i, { q })} />
                {!small && <Row w={42} h={30} justify="center" radius="control" hover={{ bg: 'raised' }} onPress={() => part(i, { u: { g: 'ml', ml: 'pc', pc: 'g' }[p.u] })} label="Change the unit"><Icon name="repeat" size={14} color="muted" /></Row>}
                <Cell w={small ? 86 : 118} label={`Price of ${p.n}`} value={p.buy} end={p.u === 'pc' ? '€' : p.u === 'g' ? '€/kg' : '€/l'} onChange={buy => part(i, { buy })} />
                <Text w={small ? 46 : 60} align="end" weight={500} size={small ? 'sm' : 'md'}>{cost(p).toFixed(2)}</Text>
                <Icon name="close" size={14} color="muted" label={`Remove ${p.n}`} onPress={() => put(d.parts.filter((_, k) => k !== i))} />
              </Row>))}
            <Row w="fill" h={46} gap={10}><Icon name="plus" size={14} color="muted" /><Entry grow placeholder="Another ingredient" label="Another ingredient" value={name} onChange={setName} onEnter={add} />{name.trim() !== '' && <Button size="sm" onPress={add}>Add</Button>}</Row>
          </Col>
          <Grid cols={small ? 1 : 2} gap={[40, 14]}>
            <Col gap={6}><Row w="fill"><Text color="muted" grow>On the menu</Text><Text weight={600}>{eur(d.ask)}</Text></Row><Slider value={d.ask} min={4} max={60} step={0.5} onChange={ask => plates.put(d.id, { ask })} label="Menu price" /></Col>
            <Col gap={6}><Row w="fill"><Text color="muted" grow>Food should be under</Text><Text weight={600}>{aim}%</Text></Row><Slider value={aim} min={18} max={45} onChange={setAim} label="Aim" /></Col>
          </Grid>
          <Row w="fill" gap={12} wrap={small}><Text grow minW={small ? 300 : 0}>{total === 0 ? 'Add what goes on the plate.' : ok ? `Holds. At ${aim}% it could sell for ${eur(fair)}.` : `Ask ${eur(Math.ceil(fair * 2) / 2)}, or take ${eur(total - net * aim / 100)} off the plate.`}</Text><Text color="muted" size="sm">Tax {tax}%</Text><Stepper value={tax} min={0} max={27} onChange={setTax} /></Row>
        </Col>
      </Grid>
    </Page>
  )
}
