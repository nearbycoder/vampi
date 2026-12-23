export const page = { title: 'Bed linen', icon: 'bed', about: 'Which sheets are on, and when they went on', style: {
  dark: false, colors: { bg: '#f4e3dc', surface: '#fff8f4', raised: '#ecd2c8', line: '#d8b5a8', text: '#47232b', muted: '#83585c', accent: '#47232b', onAccent: '#fff8f4', bad: '#a8321f' },
  fonts: { body: 'rounded', title: 'didone' }, radius: { control: 99, card: 16 }, sizes: { sm: 14, md: 16, lg: 19 } } }
const cloth = (id, name, kind, a, b, size) => ({ id, name, kind, a, b, size })
export const samples = {
  './sets': [cloth('sea', 'Sea stripe', 'stripe', '#f7f4ec', '#3f6f96', 'Double'), cloth('moss', 'Moss gingham', 'gingham', '#f3f0e2', '#5f7f52', 'Double'), cloth('plum', 'Plain plum', 'plain', '#7a3550', '#693046', 'Double'), cloth('dots', 'Yellow dots', 'dots', '#f3c65c', '#fffaf0', 'Single'), cloth('sky', 'Sky check', 'gingham', '#f5f8fa', '#5c93c4', 'Single'), cloth('rust', 'Rust ticking', 'stripe', '#f8efe4', '#c25a35', 'Single')],
  './beds': [{ id: 'big', name: 'Ours', size: 'Double', set: 'sea', on: today(-9), every: 14 }, { id: 'ida', name: 'Ida', size: 'Single', set: 'dots', on: today(-16), every: 14 }, { id: 'spare', name: 'Guest room', size: 'Single', set: 'rust', on: today(-33), every: 60 }] }
const ago = d => Math.round((Date.parse(today()) - Date.parse(d)) / 864e5), KINDS = ['stripe', 'gingham', 'dots', 'plain'], INK = [['#f7f4ec', '#3f6f96'], ['#f3f0e2', '#5f7f52'], ['#f3c65c', '#fffaf0'], ['#7a3550', '#693046'], ['#f8efe4', '#c25a35'], ['#dfe3ea', '#525c78']]

function Print({ s, x, y, w, h, g: near }) {
  const g = w / Math.max(1, Math.round(w / near)) // whole repeats from edge to edge
  const v = Array.from({ length: Math.round(w / g) }, (_, i) => i), u = Array.from({ length: Math.floor(h / g) }, (_, i) => i)
  return (
    <>
      <Rect x={x} y={y} w={w} h={h} fill={s.a} />
      {s.kind === 'stripe' && <Path d={v.map(i => `M${x + (i + 0.3) * g} ${y}h${g * 0.36}v${h}h${-g * 0.36}ZM${x + (i + 0.84) * g} ${y}h${g * 0.07}v${h}h${-g * 0.07}Z`).join('')} fill={s.b} />}
      {s.kind === 'gingham' && <><Path d={v.map(i => `M${x + i * g} ${y}h${g / 2}v${h}h${-g / 2}Z`).join('')} fill={s.b} opacity={0.5} /><Path d={u.map(i => `M${x} ${y + i * g}h${w}v${g / 2}h${-w}Z`).join('')} fill={s.b} opacity={0.5} /></>}
      {s.kind === 'dots' && <Path d={u.flatMap(j => v.filter(i => (j % 2 ? i + 1 : i + 0.5) * g < w - g * 0.2).map(i => `M${x + (i + (j % 2 ? 1 : 0.5)) * g - g * 0.17} ${y + (j + 0.5) * g}a${g * 0.17} ${g * 0.17} 0 1 0 ${g * 0.34} 0a${g * 0.17} ${g * 0.17} 0 1 0 ${-g * 0.34} 0Z`)).join('')} fill={s.b} />}
    </>
  )
}

function Bed({ bed, set, w, h, late }) {
  const double = bed.size === 'Double', g = 26, p = double ? (w - 54) / 2 : w * 0.62
  return (
    <Draw w={w} h={h} label={`${bed.name}, ${set?.name ?? 'bare mattress'}`}>
      <Rect x={0} y={0} w={w} h={30} r={8} fill="#8a5a3c" /><Rect x={6} y={20} w={w - 12} h={h - 22} r={12} fill="#fffdf8" />
      {set && <>
        {(double ? [18, 36 + p] : [(w - p) / 2]).map(x => <Fragment key={x}><Print s={set} x={x} y={40} w={p} h={58} g={g * 0.72} /><Rect x={x} y={40} w={p} h={58} r={12} stroke="#fffdf8" strokeW={7} /><Rect x={x + 3} y={43} w={p - 6} h={52} r={11} stroke="#47232b" strokeW={1} opacity={0.25} /></Fragment>)}
        <Print s={set} x={2} y={138} w={w - 4} h={h - 140} g={g} /><Rect x={2} y={112} w={w - 4} h={34} fill={set.kind === 'plain' ? set.b : set.a} /><Path d={`M2 146H${w - 2}`} stroke="#47232b" strokeW={1} opacity={0.3} />
        <Path d={`M${w * 0.25} ${h}Q${w * 0.3} ${h * 0.75} ${w * 0.22} ${h * 0.6}M${w * 0.72} ${h}Q${w * 0.66} ${h * 0.8} ${w * 0.76} ${h * 0.68}`} stroke="#47232b" strokeW={2} opacity={0.14} />
      </>}
      {late && <Path d={`M${w * 0.34} ${h * 0.7}q9 -9 18 0t18 0M${w * 0.55} ${h * 0.82}q9 -9 18 0t18 0`} stroke="#47232b" strokeW={2} opacity={0.35} />}
    </Draw>
  )
}

export default function BedLinen() {
  const sets = useRecords('./sets'), beds = useRecords('./beds')
  const [id, setId] = useState('ida')
  const [draft, setDraft] = useState(null)
  const one = beds.get(id) ?? beds[0], due = b => b.every - ago(b.on), next = [...beds].sort((a, b) => due(a) - due(b))[0], free = one ? sets.filter(s => s.size === one.size && !beds.some(b => b.set === s.id)) : []
  const change = s => beds.put(one.id, { set: s, on: today() }), fresh = [...free][0], F = screen.narrow ? 0.62 : 1, BH = screen.narrow ? 230 : Math.min(390, screen.height - 420)
  const addBed = () => setId(beds.add({ name: 'New bed', size: 'Single', set: '', on: today(), every: 14 }))
  return (
    <Col w="fill" minH={screen.height} justify="between" gap={screen.narrow ? 24 : 30} pad={screen.narrow ? [16, 22] : [56, 40]}>
      <Text font="title" size={screen.narrow ? 34 : 60} leading={1.05} track={-0.8}>{!next ? 'No beds yet' : due(next) <= 0 ? `Time to change ${next.name === 'Ours' ? 'our bed' : next.name}` : `Nothing to change for ${due(next)} ${due(next) === 1 ? 'day' : 'days'}`}</Text>
      <Row w="fill" gap={screen.narrow ? 12 : 48} align="end" wrap={screen.narrow}>
        {beds.map(b => <Col key={b.id} gap={10} onPress={() => setId(b.id)} label={b.name}><Bed bed={b} set={sets.get(b.set)} w={(b.size === 'Double' ? 330 : 212) * F} h={BH} late={due(b) <= 0} />
          <Col gap={0}><Text size="lg" weight={800} underline={b === one || b.id === one?.id}>{b.name}</Text><Text color={due(b) <= 0 ? 'bad' : 'muted'}>{ago(b.on) ? `${ago(b.on)} ${ago(b.on) === 1 ? 'day' : 'days'} on` : 'Changed today'}</Text></Col></Col>)}
        {!screen.narrow && <Space />}<Button icon="plus" kind="outline" off={beds.length > 7} onPress={addBed}>Bed</Button>
      </Row>
      {one && (
        <Col w="fill" gap={14} border="line" borders="t" pad={[0, 20]}>
          <Row w="fill" gap={14} wrap><Entry w={150} size={20} weight={800} value={one.name} label="Name of the bed" onChange={name => beds.put(one.id, { name })} /><Choice value={one.size} options={['Single', 'Double']} onChange={size => beds.put(one.id, { size, set: '' })} /><Text>every</Text><Stepper value={one.every} min={3} max={90} onChange={every => beds.put(one.id, { every })} /><Text>days</Text>{!screen.narrow && <Space />}<Button kind="quiet" icon="trash" label={`Remove ${one.name}`} onPress={() => beds.remove(one.id)} /></Row>
          <Row w="fill" gap={12} wrap>
            {free.map(s => <Col key={s.id} gap={6} onPress={() => change(s.id)} label={`Put on ${s.name}`}><Draw w={132} h={64}><Print s={s} x={0} y={0} w={132} h={64} g={16} /></Draw><Text size="sm" weight={s === fresh ? 800 : 400}>{s.name}</Text></Col>)}
            {one.set && <Button onPress={() => change(one.set)}>Washed, same again</Button>}<Button kind="quiet" icon="plus" onPress={() => setDraft({ name: '', kind: 'stripe', a: INK[0][0], b: INK[0][1], size: one.size })}>Set in the cupboard</Button>
          </Row>
        </Col>
      )}
      {draft && (
        <Dialog title="A set for the cupboard" onClose={() => setDraft(null)} actions={<Button kind="primary" off={!draft.name.trim()} onPress={() => { sets.add({ ...draft, name: draft.name.trim() }); setDraft(null) }}>Put it away</Button>}>
          <Draw w="fill" h={110}>{({ w }) => <Print s={draft} x={0} y={0} w={w} h={110} g={24} />}</Draw>
          <Input value={draft.name} placeholder="Name" onChange={name => setDraft({ ...draft, name })} /><Choice value={draft.kind} options={KINDS.map(k => ({ value: k, label: k[0].toUpperCase() + k.slice(1) }))} onChange={kind => setDraft({ ...draft, kind })} />
          <Row gap={8}>{INK.map(([a, b]) => <Row key={b} gap={0} border={draft.b === b ? 'text' : 'line'} borderW={2} label={`Colours ${a} and ${b}`} onPress={() => setDraft({ ...draft, a, b })}><Col w={18} h={30} bg={a} /><Col w={18} h={30} bg={b} /></Row>)}</Row>
        </Dialog>
      )}
    </Col>
  )
}
