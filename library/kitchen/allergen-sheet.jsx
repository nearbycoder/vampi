export const page = { title: 'Allergens', icon: 'shield', about: 'What a guest can have, in one glance', style: {
  dark: false, colors: { bg: '#f4f6f8', surface: '#ffffff', raised: '#e6ebef', line: '#cfd8df', text: '#0f1c26', muted: '#566673', accent: '#0f1c26', onAccent: '#ffffff', good: '#0a7d50', warn: '#e39b17', bad: '#d42a34' },
  fonts: { body: 'sans', title: 'sans' }, radius: { control: 6, card: 8 } } }
const ALL = [['Gl', 'Gluten'], ['Cr', 'Crustaceans'], ['Eg', 'Egg'], ['Fi', 'Fish'], ['Pe', 'Peanut'], ['So', 'Soya'], ['Mi', 'Milk'], ['Nu', 'Tree nuts'], ['Ce', 'Celery'], ['Mu', 'Mustard'], ['Se', 'Sesame'], ['Su', 'Sulphites'], ['Lu', 'Lupin'], ['Mo', 'Molluscs']]
// In a dish: 2 contains it, 1 may contain traces.
export const samples = { './dishes': [
  ['Squid, aioli', 'Starters', { Mo: 2, Eg: 2, Mu: 2, Gl: 1 }], ['Burrata, peach', 'Starters', { Mi: 2, Nu: 2 }], ['Beetroot, horseradish', 'Starters', { Su: 2, Mu: 2 }], ['Prawn dumplings', 'Starters', { Cr: 2, Gl: 2, So: 2, Se: 2, Fi: 1 }],
  ['Hake, white beans', 'Mains', { Fi: 2, Ce: 2, Su: 2 }], ['Mushroom ravioli', 'Mains', { Gl: 2, Eg: 2, Mi: 2, Ce: 1 }], ['Lamb, salsa verde', 'Mains', { Mu: 2, Fi: 2, Su: 1 }], ['Aubergine, miso', 'Mains', { So: 2, Se: 2, Gl: 1 }], ['Sirloin and chips', 'Mains', { Su: 1 }],
  ['Chocolate tart', 'Puddings', { Gl: 2, Eg: 2, Mi: 2, So: 1, Nu: 1 }], ['Lemon sorbet', 'Puddings', {}], ['Almond cake', 'Puddings', { Nu: 2, Eg: 2, Mi: 1 }]].map(([name, part, has]) => ({ name, part, has })) }

export default function Allergens() {
  const dishes = useRecords('./dishes'), small = screen.narrow
  const [avoid, setAvoid] = useState(['Mi', 'Nu'])
  const [strict, setStrict] = useSaved('strict', true)
  const [edit, setEdit] = useState(false)
  const [name, setName] = useState('')
  const [part, setPart] = useState('Mains')
  const risk = d => Math.max(0, ...avoid.map(a => d.has[a] ?? 0)), ok = d => risk(d) === 0 || !strict && risk(d) === 1
  const parts = [...new Set([...dishes.map(d => d.part)])], yes = dishes.filter(ok).length, cell = small ? 17 : 44, high = small ? 36 : 34
  const flip = k => setAvoid(avoid.includes(k) ? avoid.filter(x => x !== k) : [...avoid, k]), full = k => ALL.find(a => a[0] === k)[1]
  const add = () => { if (name.trim() && !dishes.some(d => d.name === name.trim())) dishes.add({ name: name.trim(), part, has: {} }); setName('') }
  const why = d => avoid.filter(a => d.has[a]).map(a => `${d.has[a] === 1 ? 'traces of ' : ''}${full(a).toLowerCase()}`).join(', ')
  return (
    <Col w="fill" minH={screen.height} align="center" pad={small ? [12, 18] : [40, 28]} gap={small ? 16 : 20}>
      <Row w="fill" maxW={1120} align="end" gap={16} wrap={small}>
        <Text size={small ? 28 : 38} weight={700} track={-1} leading={1.1} grow={!small}>{!avoid.length ? 'What must they avoid?' : `${yes} of ${dishes.length} dishes without ${avoid.length > 2 ? `those ${avoid.length}` : avoid.map(a => full(a).toLowerCase()).join(' or ')}`}</Text>
        <Row gap={14}><Switch checked={strict} onChange={setStrict}>Traces count</Switch><Button kind={edit ? 'primary' : 'outline'} onPress={() => setEdit(!edit)}>{edit ? 'Done' : 'Edit the sheet'}</Button></Row>
      </Row>
      {small && <Row w="fill" gap={6} wrap>{ALL.map(([k, n]) => { const on = avoid.includes(k); return <Row key={k} h={38} pad={[11, 0]} radius="control" bg={on ? 'bad' : 'surface'} border={on ? 'bad' : 'line'} onPress={() => flip(k)} label={n}><Text size="sm" weight={600} color={on ? '#ffffff' : 'text'}>{n}</Text></Row> })}</Row>}
      <Col w="fill" maxW={1120} bg="surface" border="line" radius="card" gap={0} clip>
        {!small && <Row w="fill" h={62} gap={0} pad={[18, 0]} bg="text"><Col grow><Text color="surface" size="sm">Tap what the guest avoids</Text></Col>{ALL.map(([k, n]) => { const on = avoid.includes(k); return <Col key={k} w={cell} h={62} align="center" justify="center" gap={3} bg={on ? 'bad' : undefined} onPress={() => flip(k)} label={n} tip={n}><Text size={16} weight={700} color="#ffffff">{k}</Text><Text size={11} color="#ffffff" opacity={0.8} lines={1}>{n.length > 7 ? n.slice(0, 6) + '.' : n}</Text></Col> })}</Row>}
        {parts.map(p => (
          <Col key={p} gap={0}>
            <Row w="fill" h={30} pad={[small ? 10 : 18, 0]} bg="raised"><Text size="sm" weight={600} color="muted">{p}</Text></Row>
            {dishes.where({ part: p }).map(d => { const good = ok(d); return (
              <Row key={d.id} w="fill" h={small ? 56 : high} gap={0} pad={[small ? 10 : 18, 0]} border="line" borders="b">
                <Col w={5} h={small ? 30 : 20} radius={3} bg={!avoid.length ? 'line' : good ? 'good' : 'bad'}><Text> </Text></Col>
                <Col grow gap={0} pad={[10, 0]}><Text lines={1} weight={good && avoid.length ? 600 : 400} color={good ? 'text' : 'muted'} strike={!good}>{d.name}</Text>{small && !edit && <Text size={12} lines={1} color={good ? 'good' : 'bad'}>{avoid.length ? (why(d) || 'Safe') : `${Object.keys(d.has).length} noted`}</Text>}</Col>
                {!small && avoid.length > 0 && !edit && <Text size="sm" color={good ? 'good' : 'bad'} lines={1} w={150} align="end">{good ? (risk(d) ? 'Traces only' : 'Safe') : ''}   </Text>}
                {(!small || edit) && ALL.map(([k]) => { const v = d.has[k] ?? 0, on = avoid.includes(k); return <Stack key={k} w={cell} h="fill" align="center" justify="center" bg={on && !small ? 'bad/10' : undefined} onPress={edit ? () => dishes.put(d.id, { has: Object.fromEntries(Object.entries({ ...d.has, [k]: (v + 2) % 3 }).filter(e => e[1])) }) : undefined} label={edit ? `${full(k)} in ${d.name}` : undefined}>
                  {v === 2 ? <Col w={small ? 12 : 16} h={small ? 12 : 16} radius={small ? 3 : 4} bg={on ? 'bad' : 'text'}><Text> </Text></Col> : v === 1 ? <Col w={small ? 12 : 16} h={small ? 12 : 16} radius={small ? 3 : 4} border={on ? 'bad' : 'text'} borderW={2}><Text> </Text></Col> : edit || !small ? <Col w={3} h={3} radius={2} bg="line"><Text> </Text></Col> : null}
                </Stack> })}
                {edit && <Icon name="trash" size={15} color="muted" label={`Remove ${d.name}`} onPress={() => dishes.remove(d.id)} />}
              </Row>) })}
          </Col>))}
        {!dishes.length && <Empty icon="shield" title="No dishes on the sheet" />}
      </Col>
      <Row w="fill" maxW={1120} gap={small ? 10 : 20} wrap={small}>
        <Row gap={7}><Col w={14} h={14} radius={4} bg="text"><Text> </Text></Col><Text size="sm">Contains</Text></Row><Row gap={7}><Col w={14} h={14} radius={4} border="text" borderW={2}><Text> </Text></Col><Text size="sm">May have traces</Text></Row>{!small && <Space />}
        <Row gap={8}><Input w={small ? 190 : 240} placeholder="Another dish" value={name} onChange={setName} onEnter={add} /><Select value={part} options={[...new Set([...parts, 'Starters', 'Mains', 'Sides', 'Puddings'])]} onChange={setPart} /><Button icon="plus" label="Add the dish" onPress={add} /></Row>
      </Row>
    </Col>
  )
}
