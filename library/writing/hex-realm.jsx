export const page = { title: 'Realm', icon: 'map', about: 'Paint a country and name what is in it', style: {
  dark: false, colors: { bg: '#e8d9b0', surface: '#f3e8c8', raised: '#dcc995', line: '#9c824a', text: '#3a2a14', muted: '#6e5730', accent: '#8b2f1c', onAccent: '#f3e8c8' },
  fonts: { body: 'serif', title: 'didone' }, radius: { control: 3, card: 3 } } }
const LAND = { s: ['Sea', '#9fc1b9'], p: ['Plain', '#eddfae'], f: ['Forest', '#9fae6b'], h: ['Hills', '#d6b878'], m: ['Mountains', '#b9a98f'], d: ['Marsh', '#b8bd8c'] }
const COLS = 18, ROWS = 17
const MAP = ['ssssssssssssssssss', 'ssssppffssssssssss', 'sssppfffhhssssssss', 'ssppfffhmmhpssssss', 'sspppfhmmmhppsssss', 'sppphhmmhhpppppsss', 'spppphhhpppffppsss', 'ssppddpppffffppsss', 'ssspdddppfffpppsss', 'sssspddpppppppssss', 'ssssssppppssssssss', 'sssssssspsssssssss', 'ssssssssssssspssss', 'ssssssssssssphhsss', 'sssspssssssspfhsss', 'ssssssssssssspssss', 'ssssssssssssssssss'].map(r => r.slice(0, COLS)).join('')
export const samples = { './places': [
  { at: 5 * COLS + 2, name: 'Harrowmouth', note: 'Port. Speaks two languages before noon and one after.' }, { at: 4 * COLS + 8, name: 'The Teeth', note: 'Nobody has crossed in winter and said so.' }, { at: 7 * COLS + 11, name: 'Ember Wood', note: 'Charcoal burners. Paid in salt.' }, { at: 9 * COLS + 9, name: 'Low Fen Gate', note: 'Where the reed boats change hands.' } ] }

export default function Realm() {
  const places = useRecords('./places')
  const [land, setLand] = useSaved('land', MAP)
  const [name, setName] = useSaved('name', 'The Salt March')
  const [brush, setBrush] = useState('look')
  const [stroke, setStroke] = useState(null)
  const [on, setOn] = useState(null)
  const wide = screen.narrow ? 760 : screen.width - 300, r = Math.min(wide / (COLS + 0.6) / Math.sqrt(3), (screen.narrow ? 560 : screen.height - 40) / (ROWS * 1.5 + 0.6)), dx = r * Math.sqrt(3), w = dx * (COLS + 0.5) + 4, h = r * (ROWS * 1.5 + 0.5) + 4
  const now = stroke ?? land, X = i => dx * (i % COLS + (Math.floor(i / COLS) % 2) / 2 + 0.5) + 2, Y = i => r * (1.5 * Math.floor(i / COLS) + 1) + 2
  const under = e => { let best = -1, far = r * 1.05; const row = Math.round((e.y - r - 2) / (1.5 * r)); for (let k = Math.max(0, row - 1); k <= Math.min(ROWS - 1, row + 1); k++) for (let c = 0; c < COLS; c++) { const i = k * COLS + c, d = Math.hypot(X(i) - e.x, Y(i) - e.y); if (d < far) { far = d; best = i } } return best }
  const paint = (m, i) => i < 0 || m[i] === brush ? m : m.slice(0, i) + brush + m.slice(i + 1)
  const press = e => { const i = under(e); if (i < 0) return; if (brush !== 'look') return setLand(paint(land, i)); const p = places.find(x => x.at === i); setOn(p ? p.id : places.add({ at: i, name: '', note: '' })) }
  const drag = e => { if (brush === 'look') return; const m = paint(e.phase === 'start' ? land : now, under(e)); if (e.phase === 'end') { setLand(m); setStroke(null) } else setStroke(m) }
  const place = places.get(on), ink = '#3a2a14', count = k => [...now].filter(c => c === k).length, dry = Math.max(1, now.length - count('s')), Side = screen.narrow ? Col : Row
  return (
    <Side w="fill" minH={screen.height} align="start" gap={0}>
      <Scroll dir="x" w={screen.narrow ? 'fill' : w + 20} pad={[10, 14]}>
        <Draw w={w} h={h} onPress={press} onDrag={drag} cursor="pointer" label="The map">
          {[...now].map((k, i) => { const x = X(i), y = Y(i); return <Poly key={i} points={[0, 1, 2, 3, 4, 5].map(n => [+(x + r * Math.sin(n * Math.PI / 3)).toFixed(1), +(y - r * Math.cos(n * Math.PI / 3)).toFixed(1)])} fill={LAND[k]?.[1] ?? '#eddfae'} stroke={k === 's' ? '#8db3aa' : '#c2ab70'} strokeW={0.8} closed /> })}
          {[...now].map((k, i) => { const x = X(i), y = Y(i), q = r / 26, odd = i * 7 % 5; return k === 'm' ? <Path key={i} d={`M${x - 17 * q} ${y + 11 * q}L${x - 3 * q} ${y - 15 * q}L${x + 5 * q} ${y}L${x + 9 * q} ${y - 6 * q}L${x + 18 * q} ${y + 11 * q}M${x - 3 * q} ${y - 15 * q}L${x - 1 * q} ${y + 6 * q}`} stroke={ink} strokeW={1.5} />
            : k === 'h' ? <Path key={i} d={`M${x - 14 * q} ${y + 6 * q}q${7 * q} ${-13 * q} ${14 * q} 0M${x - 1 * q} ${y + 6 * q}q${7 * q} ${-10 * q} ${14 * q} 0`} stroke={ink} strokeW={1.2} opacity={0.8} />
            : k === 'f' ? <Path key={i} d={[[-9, 6], [2, -4 - odd], [9, 9]].map(([a, b]) => `M${x + a * q} ${y + b * q}v${-5 * q}l${-5 * q} 0l${5 * q} ${-9 * q}l${5 * q} ${9 * q}l${-5 * q} 0`).join('')} fill="#6f8242" stroke="#3f4d22" strokeW={1} />
            : k === 'd' ? <Path key={i} d={`M${x - 12 * q} ${y + 5 * q}h${10 * q}M${x + 1 * q} ${y - 3 * q}h${11 * q}M${x - 8 * q} ${y + 1 * q}v${-7 * q}M${x + 6 * q} ${y - 6 * q}v${-7 * q}`} stroke="#58602f" strokeW={1.3} /> : k === 's' && odd === 2 ? <Path key={i} d={`M${x - 9 * q} ${y}q${4 * q} ${-5 * q} ${8 * q} 0t${8 * q} 0`} stroke="#6f9a90" strokeW={1.3} /> : null })}
          {places.map(p => <Fragment key={p.id}><Circle cx={X(p.at)} cy={Y(p.at)} r={p.id === on ? 8 : 5} fill="accent" stroke="surface" strokeW={2} /><Label x={X(p.at)} y={Y(p.at) - 13} anchor="center" size={screen.narrow ? 15 : 18} font="didone" italic weight={700} color={ink}>{p.name || '?'}</Label></Fragment>)}
        </Draw>
      </Scroll>
      <Col grow={!screen.narrow} w={screen.narrow ? 'fill' : undefined} minH={screen.narrow ? undefined : screen.height} bg="surface" pad={screen.narrow ? [18, 18] : [24, 30]} gap={20} border="line" borders={screen.narrow ? 't' : 'l'}>
        <Entry font="didone" size={29} weight={700} lines={2} value={name} onChange={setName} label="Name of the land" placeholder="Unnamed land" />
        <Grid cols={screen.narrow ? 4 : 2} gap={6}>
          <Row h={40} pad={[8, 0]} gap={7} border={brush === 'look' ? 'text' : 'line'} borderW={brush === 'look' ? 2 : 1} radius={3} onPress={() => setBrush('look')}><Icon name="pin" size={15} /><Text size={14}>Place</Text></Row>
          {Object.entries(LAND).map(([k, [n, c]]) => <Row key={k} h={40} pad={[8, 0]} gap={7} bg={c} border={brush === k ? 'text' : 'line'} borderW={brush === k ? 2 : 1} radius={3} onPress={() => { setBrush(k); setOn(null) }}><Text size={14} lines={1}>{n}</Text></Row>)}
        </Grid>
        {place ? (
          <Col w="fill" gap={8} border="line" borders="t" pad={[0, 14]}><Entry focus font="didone" size={22} weight={700} value={place.name} onChange={v => places.put(on, { name: v })} label="Place" placeholder="Name this place" /><Entry lines={4} size={16} value={place.note} onChange={note => places.put(on, { note })} label="Lore" placeholder="What is said about it" /><Row gap={8}><Button kind="primary" onPress={() => setOn(null)}>Done</Button><Button kind="quiet" icon="trash" label="Remove place" onPress={() => { places.remove(on); setOn(null) }} /></Row></Col>
        ) : (
          <Col w="fill" gap={0}>{places.map(p => <Col key={p.id} w="fill" gap={1} pad={[0, 9]} border="line" borders="t" onPress={() => { setOn(p.id); setBrush('look') }}><Text size={17} weight={700}>{p.name || 'Unnamed'}</Text><Text size={14} color="muted" leading={1.4}>{p.note}</Text></Col>)}<Text size={14} color="muted">{brush === 'look' ? 'Press the map to found a place.' : `Drag to paint ${LAND[brush][0].toLowerCase()}.`} {Math.round(count('f') / dry * 100)}% of the land is wooded.</Text></Col>)}
      </Col>
    </Side>
  )
}
