export const page = { title: 'Key hooks', icon: 'key', about: 'A board that shows which keys are out, and with whom', style: {
  dark: true, colors: { bg: '#0f5257', surface: '#17636a', raised: '#1f747b', line: '#4a979b', text: '#f7f3e3', muted: '#b9d6d3', accent: '#f4b23c', onAccent: '#1c2a2b', bad: '#ffa48a' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 6, card: 10 }, sizes: { sm: 15, md: 16, lg: 20 } } }
const key = (name, cut, tag, spare, who, since) => ({ name, cut, tag, spare, who: who ?? '', since: since === undefined ? null : today(since) })
export const samples = { './keys': [key('Front door', 0, '#f4b23c', 2), key('Back door', 1, '#e2603f', 1), key('Cellar', 2, '#d9d2bd', 0), key('Bicycle', 3, '#7cc0e8', 1, 'Lars', -1), key('Letter box', 3, '#e2603f', 1), key('Shed', 2, '#8fcf8a', 0, 'Mrs Okafor', -23), key('Car', 4, '#2b3132', 1), key('Mum’s flat', 1, '#d8a0d0', 0), key('Garage', 0, '#8fcf8a', 1), key('Bakery next door', 0, '#7cc0e8', 0)] }
const TAGS = ['#f4b23c', '#e2603f', '#d9d2bd', '#7cc0e8', '#8fcf8a', '#d8a0d0'], ago = d => { const n = Math.round((Date.parse(today()) - Date.parse(d)) / 864e5); return n < 1 ? 'since today' : n === 1 ? 'since yesterday' : `for ${n} days` }
// Five cuts of key, hanging from the hook: the bow, then the blade with its teeth.
const CUTS = [
  'M50 34a22 22 0 1 0 .1 0ZM50 42a7 7 0 1 1 -.1 0ZM43 76H57V150L50 158L43 150ZM57 104h9v7h-9M57 118h12v7h-12M57 132h8v7h-8', 'M30 36H70Q76 36 76 44V68Q76 76 66 78H34Q24 76 24 68V44Q24 36 30 36ZM50 42a6 6 0 1 1 -.1 0ZM44 78H56V152L50 160L44 152ZM56 98l8 5l-8 5M56 114l10 5l-10 5M56 130l8 5l-8 5',
  'M50 32C66 32 74 44 68 54C80 60 72 80 56 76V140H78V152H70V146H64V156H56V164H44V76C28 80 20 60 32 54C26 44 34 32 50 32ZM50 40a6 6 0 1 1 -.1 0Z', 'M50 36a17 17 0 1 0 .1 0ZM50 42a5 5 0 1 1 -.1 0ZM45 69H55V118L50 124L45 118ZM55 84h6v5h-6M55 96h8v5h-8', 'M34 36H66Q74 36 74 46V94Q74 104 64 104H36Q26 104 26 94V46Q26 36 34 36ZM50 41a5 5 0 1 1 -.1 0ZM45 104H55V152L50 158L45 152Z']

function Hook({ k, w, on, onPress }) {
  const out = !!k.who, s = w / 100, h = 184 * s
  return (
    <Col w={w} align="center" gap={6} onPress={onPress} label={`${k.name}, ${out ? `with ${k.who}` : 'on its hook'}`}>
      <Draw w={w} h={h} view={[100, 184]}>
        {on && <Rect x={4} y={28} w={92} h={154} r={10} fill="surface" />}
        <Path d={CUTS[k.cut]} fill={out ? 'none' : '#e6dfc8'} stroke={out ? 'line' : '#b5ab8c'} strokeW={out ? 2 : 1.5} dash={out ? [4, 5] : undefined} />
        {!out && k.cut === 4 && <Path d="M38 62h24M38 74h24" stroke="#8c8468" strokeW={6} />}
        {!out && <><Path d="M54 48Q74 62 72 88" stroke="#d9d2bd" strokeW={2} /><Path d="M63 90L72 82L82 90V124H63Z" fill={k.tag} /><Circle cx={72} cy={90} r={2.6} fill="bg" /></>}
        <Path d="M50 10V30Q50 48 40 46Q34 44 36 38" stroke="#c98f3a" strokeW={5} /><Circle cx={50} cy={12} r={8} fill="#c98f3a" />
      </Draw>
      <Text weight={600} align="center" leading={1.15} lines={2} size={screen.narrow ? 14 : 16}>{k.name}</Text>
      <Text size={screen.narrow ? 13 : 15} align="center" lines={1} color={out ? 'accent' : 'muted'}>{out ? k.who : k.spare ? `${k.spare} spare` : 'No spare'}</Text>
    </Col>
  )
}

export default function KeyHooks() {
  const keys = useRecords('./keys')
  const [id, setId] = useState('s6')
  const [who, setWho] = useState('')
  const [people, setPeople] = useSaved('people', ['Lars', 'Mrs Okafor', 'Ines'])
  const one = keys.get(id), out = keys.filter(k => k.who), old = [...out].sort((a, b) => a.since < b.since ? -1 : 1)[0]
  const lend = name => { const n = name.trim(); if (!n || !one) return; keys.put(one.id, { who: n, since: today() }); setPeople([n, ...people.filter(p => p !== n)].slice(0, 5)); setWho('') }
  const per = screen.narrow ? 3 : 5, wide = Math.min(780, screen.width - (screen.narrow ? 24 : 430)), w = screen.narrow ? wide / 3 - 8 : 124, rows = []
  for (let i = 0; i < keys.length; i += per) rows.push(keys.slice(i, i + per))
  const side = (
    <Col w={screen.narrow ? 'fill' : 330} gap={18} pad={screen.narrow ? [16, 0] : 0}>
      <Text size={screen.narrow ? 28 : 40} weight={600} leading={1.08} track={-0.8}>{!out.length ? 'Every key is home' : `${out.length} ${out.length === 1 ? 'key is' : 'keys are'} out`}</Text>
      {old && <Text color="muted">{old.who} has had the {old.name.toLowerCase()} key {ago(old.since)}.</Text>}
      {one ? (
        <Col w="fill" gap={14} pad={[0, 18]} border="line" borders="t">
          <Entry value={one.name} onChange={name => keys.put(one.id, { name })} size={24} weight={600} label="What the key opens" />
          {one.who ? <><Text>With {one.who} {ago(one.since)}.</Text><Button wide size="lg" kind="primary" onPress={() => keys.put(one.id, { who: '', since: null })}>It is back</Button></>
            : <><Row w="fill" gap={8}><Input grow placeholder="Who takes it?" value={who} onChange={setWho} onEnter={() => lend(who)} /><Button kind="primary" off={!who.trim()} onPress={() => lend(who)}>Lend</Button></Row><Row gap={8} wrap>{people.map(p => <Button key={p} kind="outline" onPress={() => lend(p)}>{p}</Button>)}</Row></>}
          <Row w="fill"><Text grow>Spare keys</Text><Stepper value={one.spare} min={0} max={9} onChange={spare => keys.put(one.id, { spare })} /></Row>
          <Row w="fill" gap={8}>{TAGS.map(c => <Col key={c} w={28} h={28} radius={6} bg={c} border={one.tag === c ? 'text' : c} borderW={3} label={`Tag ${c}`} onPress={() => keys.put(one.id, { tag: c })} />)}<Space /><Button kind="quiet" onPress={() => keys.put(one.id, { cut: (one.cut + 1) % 5 })}>Shape</Button><Button kind="quiet" icon="trash" label="Remove this key" onPress={() => keys.remove(one.id)} /></Row>
        </Col>
      ) : <Text color="muted">Tap a key to lend it out.</Text>}
      <Button kind="outline" icon="plus" onPress={() => setId(keys.add(key('New key', keys.length % 5, TAGS[keys.length % 6], 0)))}>Another hook</Button>
    </Col>
  )
  const board = (
    <Col w={wide} gap={screen.narrow ? 20 : 34}>
      {rows.map((r, i) => <Stack key={i} w="fill"><Col x={0} y={8} w={wide} h={screen.narrow ? 12 : 18} radius={3} bg="#7a4f2a" shadow={{ y: 3, blur: 5, color: '#00000055' }} /><Row w="fill" gap={screen.narrow ? 8 : (wide - w * 5) / 5} align="start">{r.map(k => <Hook key={k.id} k={k} w={w} on={k.id === id} onPress={() => setId(k.id)} />)}</Row></Stack>)}
    </Col>
  )
  return screen.narrow ? <Col w="fill" gap={26} pad={[12, 22]}>{board}{side}</Col> : <Row w="fill" minH={screen.height} align="center" justify="center" gap={60}>{board}{side}</Row>
}
