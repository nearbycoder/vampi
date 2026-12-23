export const page = { title: 'Hut to hut', icon: 'home', about: 'Lit windows are free beds; find a row of nights', style: {
  dark: true, colors: { bg: '#1a1230', surface: '#271c42', raised: '#362856', line: '#4b3b70', text: '#f6ecdc', muted: '#b3a5c9', accent: '#ffc24a', onAccent: '#24163a', good: '#ffc24a', bad: '#ff8f7a' },
  fonts: { body: 'rounded', title: 'rounded' }, radius: { control: 10, card: 14 } } }
export const samples = { './huts': [['Larch Hut', 1840, [6, 4, 0, 2, 9, 5, 3, 0, 8, 6]],
  ['Tarn Refuge', 2210, [0, 3, 5, 0, 4, 7, 2, 1, 0, 6]], ['Orsola Hut', 2590, [2, 0, 4, 1, 0, 3, 8, 4, 0, 2]],
  ['Saddle Hut', 2475, [0, 0, 1, 6, 2, 0, 1, 5, 3, 4]], ['Old Dairy', 1920, [4, 8, 2, 3, 7, 6, 0, 2, 5, 9]]].map(([name, m, beds], n) => ({ name, m, beds, n })) }
const NIGHTS = 10, DAY = 'Sun Mon Tue Wed Thu Fri Sat'.split(' ')

export default function Huts() {
  const huts = useRecords('./huts', { sort: 'n' }), small = screen.narrow
  const [party, setParty] = useSaved('party', 3)
  const [first, setFirst] = useSaved('first', today(1))
  const [want, setWant] = useState(null)
  const [cell, setCell] = useState(null)
  const [name, setName] = useState('')
  const day = n => { const d = new Date(Date.parse(first) + n * 864e5); return [DAY[d.getUTCDay()], d.getUTCDate()] },
    say = n => day(n).join(' '), free = (h, n) => h.beds[n] ?? 0
  // One hut a night, in order: a start works when every hut has room on its own night.
  const starts = Array.from({ length: Math.max(0, NIGHTS - huts.length + 1) }, (_, s) => ({ s, full: huts.filter((h, i) => free(h, s + i) < party) })),
    good = huts.length ? starts.filter(x => !x.full.length) : [],
      near = [...starts].sort((a, b) => a.full.length - b.full.length)[0], go = good.find(x => x.s === want) ?? good[0] ?? near
  const side = small ? 0 : 190,
    W = Math.min(1120, screen.width - (small ? 24 : 96)), cw = (W - side) / NIGHTS,
    rh = small ? 54 : Math.max(64, Math.min(86, (screen.height - 350) / Math.max(1, huts.length) - 22)), h = cell && huts.get(cell[0])
  const setBeds = v => huts.put(h.id, { beds: Array.from({ length: NIGHTS }, (_, i) => i === cell[1] ? v : free(h, i)) }),
    add = () => { if (name.trim()) huts.add({ name: name.trim(),
      m: 2000, beds: Array(NIGHTS).fill(0), n: (huts.at(-1)?.n ?? 0) + 1 }); setName('') }
  const shift = d => { const at = Date.parse(first) + d * 864e5; setFirst(new Date(at).toISOString().slice(0, 10)); huts.forEach(q => huts.put(q.id, { beds: Array.from({ length: NIGHTS },
    (_, i) => free(q, i + d)) })); setCell(null); setWant(null) }
  return (
    <Col w="fill" minH={screen.height} align="center" pad={small ? [12, 22] : [48, 38]} gap={small ? 20 : 26}>
      <Row w={W} wrap={small} align="end" gap={small ? 16 : 40}>
        <Col grow gap={4} minW={small ? W : 0}><Text font="title" weight={700} size={small ? 38 : 58} leading={1.05} track={-1.5}>{!huts.length ? 'Name the huts on your way' : good.length ? `Set off ${say(go.s)}` : go ? 'No clear run yet' : 'More huts than nights'}</Text>
          <Text size={18} color="muted">{!huts.length ? 'In the order you walk them.' : good.length ? `${huts.length} night${huts.length === 1 ? '' : 's'}, ${party} ${party === 1 ? 'bed' : 'beds'} in each hut${good.length > 1 ? `. You could leave on ${good.length} different days.` : '. The only start that works.'}` : go ? `Closest is ${say(go.s)}. Ring ${go.full.map(q => `${q.name} about ${say(go.s + huts.indexOf(q))}`).slice(0, 2).join(' and ')}.` : ''}</Text></Col>
        <Row gap={12}><Text>Beds needed</Text><Stepper label="Beds needed" value={party} min={1} max={12} onChange={v => { setParty(v); setWant(null) }} /></Row>
      </Row>
      <Col w={W} gap={small ? 14 : 12}>
        <Row w="fill" gap={0}>{!small && <Row w={side} gap={6}><Button size="sm" kind="quiet" off={first <= today()} icon="chevron-left" label="A day earlier" onPress={() => shift(-1)} />
          <Button size="sm" kind="quiet" icon="chevron-right" label="A day later" onPress={() => shift(1)} /></Row>}{Array.from({ length: NIGHTS }, (_, n) => { const ok = good.some(x => x.s === n), on = go?.s === n; return <Col key={n} w={cw} h={48} align="center" justify="center" gap={0} radius={10} bg={on && ok ? 'accent' : undefined} onPress={ok ? () => setWant(n) : undefined} label={ok ? `Set off ${say(n)}` : undefined}><Text size={12} color={on && ok ? 'onAccent' : 'muted'}>{day(n)[0]}</Text>
            <Text size={small ? 15 : 18} weight={700} leading={1.1} color={on && ok ? 'onAccent' : ok ? 'accent' : 'text'}>{day(n)[1]}</Text></Col> })}</Row>
        {huts.map((q, i) => { const lit = <Stack w={W - side} h={rh + 16}><Draw x={0} y={0} w={W - side} h={rh + 16}><Poly closed points={[[0, 18], [22, 1], [W - side - 22, 1], [W - side, 18]]} fill="line" />
          <Rect x={W - side - 70} y={-6} w={14} h={12} fill="line" />
            <Rect x={5} y={18} w={W - side - 10} h={rh - 2} fill="surface" /></Draw>
            {Array.from({ length: NIGHTS }, (_, n) => { const f = free(q, n), ok = f >= party, mine = go && n === go.s + i, on = cell?.[0] === q.id && cell[1] === n, w = cw - (small ? 7 : 24), hh = rh - (small ? 16 : 20); return <Stack key={n} x={n * cw + (cw - w) / 2} y={26} w={w} h={hh} radius={small ? 5 : 7} bg={ok ? mine ? '#ffc24a' : '#a8792f' : f ? '#4d3a5c' : '#170f2b'} border={on ? 'text' : mine ? ok ? '#fff1cf' : 'bad' : 'raised'} borderW={on || mine ? 3 : 1} align="center" justify="center" onPress={() => setCell(on ? null : [q.id, n])} label={`${q.name}, ${say(n)}, ${f} free`} motion="smooth"><Text weight={700} size={small ? 15 : 19} leading={1} color={ok ? mine ? '#24163a' : '#ffffff' : f ? 'text' : 'muted'}>{f}</Text></Stack> })}</Stack>
          const who = <Row w={small ? 'fill' : side} gap={8} align="center"><Col grow gap={0}><Text weight={700} size={17} lines={1}>{q.name}</Text>
            <Text color="muted" size={14}>{q.m} m{i ? `, ${q.m >= huts[i - 1].m ? 'up' : 'down'} ${Math.abs(q.m - huts[i - 1].m)}` : ''}</Text></Col>
            <Icon name="close" size={14} color="muted" label={`Remove ${q.name}`} onPress={() => { huts.remove(q.id); setCell(null) }} /><Col w={small ? 2 : 14} /></Row>
          return small ? <Col key={q.id} w="fill" gap={4}>{who}{lit}</Col> : <Row key={q.id} w="fill" gap={0}>{who}{lit}</Row> })}
      </Col>
      <Row w={W} wrap={small} gap={14} h={small ? undefined : 48}>
        {h ? <><Text weight={600} size={17}>{h.name}, {say(cell[1])}</Text>
          <Stepper label="Free beds" value={free(h, cell[1])} min={0} max={40} onChange={setBeds} />
          <Text color="muted">beds free</Text>{!small && <Space />}
            <Input w={110} type="number" label="Height" placeholder="Height" value={String(h.m)} onChange={v => huts.put(h.id, { m: Number(v) || 0 })} />
          <Text color="muted">m high</Text></> : <><Input w={small ? W - 100 : 280} placeholder="Add a hut to the end" value={name} onChange={setName} onEnter={add} />
            <Button kind="primary" icon="plus" onPress={add}>Add</Button>
              <Text color="muted">Press a window to change its free beds.</Text></>}
      </Row>
    </Col>
  )
}
