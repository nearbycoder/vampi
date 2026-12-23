export const page = { title: 'Spice drawer', icon: 'palette', about: 'Every tin from above, and the blends they make', style: {
  dark: false, colors: { bg: '#f3b79a', surface: '#fff8f2', raised: '#f9d2bd', line: '#cf8a6a', text: '#3a170b', muted: '#7a4631', accent: '#3a170b', onAccent: '#fff8f2' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 999, card: 22 } } }
export const samples = { './tins': [['Cumin', '#a9713a', 'seed', 7], ['Turmeric', '#eba50f', 'dust', 4], ['Paprika', '#b5301a', 'dust', 9], ['Coriander', '#c7a267', 'round', 14], ['Cinnamon', '#8f4c22', 'dust', 3], ['Black pepper', '#33261f', 'round', 6], ['Cardamom', '#8fa05a', 'seed', 11], ['Cloves', '#4b2416', 'seed', 19], ['Fennel seed', '#a8a859', 'seed', 5], ['Chilli flakes', '#c93a17', 'flake', 8], ['Star anise', '#6b3216', 'flake', 16], ['Sumac', '#7a1c35', 'dust', 2], ['Ginger', '#dcb675', 'dust', 13], ['Nutmeg', '#9c6b41', 'dust', 22], ['Oregano', '#6f7c45', 'flake', 10], ['Mustard seed', '#d9a63a', 'round', 6], ['Sesame', '#ecd9ad', 'seed', 1], ['Sichuan pepper', '#94402f', 'round', 12]].map(([name, ink, cut, age]) => ({ name, ink, cut, since: today(-Math.round(age * 30.4)) })) }
const BLENDS = { 'Garam masala': { Cumin: 2, Coriander: 3, Cardamom: 1.5, 'Black pepper': 1, Cinnamon: 1, Cloves: 0.5, Nutmeg: 0.5 }, 'Five spice': { 'Star anise': 2, 'Fennel seed': 2, Cinnamon: 1, Cloves: 0.5, 'Sichuan pepper': 1 }, 'Barbecue rub': { 'Paprika': 3, Cumin: 1, 'Black pepper': 1, 'Mustard seed': 1, 'Chilli flakes': 0.5, Oregano: 1 }, 'Za’atar': { Sumac: 2, Sesame: 2, Oregano: 2, Cumin: 0.5 }, 'Curry powder': { Turmeric: 2, Coriander: 3, Cumin: 2, Ginger: 1, 'Mustard seed': 1, 'Chilli flakes': 0.5 } }
const months = t => Math.max(0, Math.round((new Date(today()) - new Date(t.since)) / 864e5 / 30.4)), good = t => t.cut === 'dust' ? 12 : 24, spoon = n => { const q = Math.round(n * 4) / 4, w = Math.floor(q); return `${(w || !(q % 1) ? w : '')}${['', '¼', '½', '¾'][(q - w) * 4]}` }

function Tin({ t, size, on, dim, amount, onPress }) {
  const c = size / 2, r = c * 0.78, stale = months(t) > good(t), n = { dust: 46, seed: 40, round: 34, flake: 34 }[t.cut] ?? 34
  return (
    <Col w={size} align="center" gap={4} opacity={dim ? 0.28 : 1} onPress={onPress} label={`${t.name}, ${months(t)} month${months(t) === 1 ? '' : 's'}`} motion="smooth">
      <Draw w={size} h={size}>
        <Circle cx={c} cy={c + size * 0.03} r={c * 0.94} fill="#7d3a1c" opacity={0.28} /><Circle cx={c} cy={c} r={c * 0.94} fill={{ from: '#ffffff', via: '#d9dde0', to: '#a9b0b5', angle: 135 }} /><Circle cx={c} cy={c} r={c * 0.86} fill="#8b9297" /><Circle cx={c} cy={c} r={r} fill={t.ink} />
        {Array.from({ length: n }, (_, i) => { const a = i * 2.39996, d = Math.sqrt((i + 0.5) / n) * r * 0.93, x = c + Math.cos(a) * d, y = c + Math.sin(a) * d, lit = i % 2 ? '#ffffff' : '#000000', k = size / 110
          return t.cut === 'round' ? <Circle key={i} cx={x} cy={y} r={4 * k} fill={lit} opacity={0.17} /> : t.cut === 'dust' ? <Circle key={i} cx={x} cy={y} r={(1 + i % 3) * k} fill={lit} opacity={0.11} /> : <Line key={i} x1={x} y1={y} x2={x + Math.cos(a * 3) * 7 * k} y2={y + Math.sin(a * 3) * 7 * k} stroke={lit} strokeW={(t.cut === 'seed' ? 2.6 : 4.2) * k} opacity={0.18} /> })}
        {stale && <Circle cx={c} cy={c} r={r} fill="#d8cfc6" opacity={0.5} />}{on && <Circle cx={c} cy={c} r={c * 0.94} stroke="text" strokeW={4} />}
        {amount && <><Circle cx={c} cy={c} r={c * 0.4} fill="surface" /><Label x={c} y={c} anchor="center" base="middle" size={size * 0.2} weight={700}>{amount}</Label></>}
      </Draw>
      <Text size={size < 90 ? 11.5 : 14} weight={600} lines={1} align="center">{t.name}</Text>
    </Col>
  )
}
export default function Drawer() {
  const tins = useRecords('./tins'), small = screen.narrow
  const [at, setAt] = useState(null)
  const [blend, setBlend] = useState(null)
  const [spoons, setSpoons] = useState(1)
  const [name, setName] = useState('')
  const per = small ? 4 : 6, W = small ? screen.width - 28 : screen.width - 500, gap = small ? 8 : 18, size = Math.min(small ? 100 : 128, (W - gap * (per - 1)) / per), mix = blend && BLENDS[blend], whole = mix ? Object.values(mix).reduce((a, b) => a + b, 0) : 1
  const t = tins.get(at), stale = tins.filter(x => months(x) > good(x)), miss = mix ? Object.keys(mix).filter(k => !tins.some(x => x.name === k)) : [], part = n => mix[n] / whole * spoons * 3
  const add = () => { if (name.trim() && !tins.some(x => x.name === name.trim())) setAt(tins.add({ name: name.trim(), ink: '#a9713a', cut: 'dust', since: today() })); setName(''); setBlend(null) }
  const Flow = small ? Col : Row, INKS = ['#a9713a', '#eba50f', '#b5301a', '#8f4c22', '#33261f', '#6f7c45', '#ecd9ad', '#7a1c35']
  return (
    <Flow w="fill" minH={screen.height} gap={small ? 18 : 56} pad={small ? [14, 16] : [48, 32]} align={small ? 'stretch' : 'center'} justify="center">
      <Grid cols={per} gap={[gap, small ? 10 : 14]} w={size * per + gap * (per - 1)}>{tins.map(x => <Tin key={x.id} t={x} size={size} on={at === x.id} dim={mix && !mix[x.name]} amount={mix?.[x.name] ? spoon(Math.max(0.25, part(x.name))) : null} onPress={() => { setBlend(null); setAt(at === x.id ? null : x.id) }} />)}</Grid>
      <Col w={small ? 'fill' : 330} gap={small ? 14 : 20} bg="surface" radius="card" pad={small ? 18 : 26}>
        {mix ? <Col gap={12} enter="fade">
          <Text size={32} weight={600} leading={1.1}>{blend}</Text><Row w="fill"><Text grow color="muted">Tablespoons to make</Text><Stepper value={spoons} min={1} max={12} onChange={setSpoons} /></Row>
          <Col gap={0}>{Object.keys(mix).map(k => <Row key={k} w="fill" h={34} border="raised" borders="b"><Text grow color={miss.includes(k) ? 'muted' : 'text'}>{k}{miss.includes(k) ? ', not in the drawer' : ''}</Text><Text weight={700}>{spoon(Math.max(0.25, part(k)))} tsp</Text></Row>)}</Col>
          <Text size="sm" color="muted">Toast the whole ones first, then grind.</Text>
        </Col> : t ? <Col gap={12} enter="fade">
          <Entry label="Spice" value={t.name} size={30} weight={600} onChange={v => tins.put(at, { name: v })} />
          <Text color="muted">{months(t) > good(t) ? `${months(t)} month${months(t) === 1 ? '' : 's'} open. It has little left to say.` : `${months(t)} ${months(t) === 1 ? 'month' : 'months'} open, good for ${good(t) - months(t)} more.`}</Text>
          <Choice wide value={t.cut} options={[{ value: 'dust', label: 'Ground' }, { value: 'seed', label: 'Seed' }, { value: 'round', label: 'Berry' }, { value: 'flake', label: 'Leaf' }]} onChange={cut => tins.put(at, { cut })} />
          <Row w="fill" gap={7}>{INKS.map(c => <Col key={c} w={26} h={26} radius={13} bg={c} border={c === t.ink ? 'text' : 'line'} borderW={2} label="Colour" onPress={() => tins.put(at, { ink: c })}><Text> </Text></Col>)}</Row>
          <Row w="fill" gap={8}><Button kind="primary" size="lg" onPress={() => tins.put(at, { since: today() })}>Refilled today</Button><Button kind="quiet" size="lg" icon="trash" label="Take the tin out" onPress={() => { tins.remove(at); setAt(null) }} /></Row>
        </Col> : <Col gap={8}><Text size={small ? 26 : 32} weight={600} leading={1.12}>{stale.length ? `${stale.map(x => x.name).slice(0, 2).join(' and ')} ${stale.length === 1 ? 'has' : 'have'} gone quiet` : 'All of it still smells'}</Text><Text color="muted">Ground spices last a year, whole ones two.</Text></Col>}
        <Row w="fill" gap={7} wrap>{Object.keys(BLENDS).map(b => <Row key={b} h={38} pad={[14, 0]} radius="pill" bg={b === blend ? 'text' : 'raised'} onPress={() => { setAt(null); setBlend(b === blend ? null : b) }}><Text size="sm" weight={600} color={b === blend ? 'surface' : 'text'}>{b}</Text></Row>)}</Row>
        <Input placeholder="Another tin" value={name} onChange={setName} onEnter={add} end={<Icon name="plus" size={18} label="Add the tin" onPress={add} />} />
      </Col>
    </Flow>
  )
}
