export const page = { title: 'Medicine cabinet', icon: 'package', about: 'What is on the shelves and until when', style: {
  dark: true, colors: { bg: '#23433f', surface: '#2c524d', raised: '#3a6660', line: '#5f8c85', text: '#f3efe3', muted: '#b5cfc9', accent: '#f0a13a', onAccent: '#2b1a03', bad: '#ff8d73' },
  fonts: { body: 'sans', title: 'slab' }, radius: { control: 6, card: 8 } } }

const SHAPES3 = ['bottle', 'box', 'tube', 'dropper'], SHELF = ['Every day', 'Now and then', 'First aid'], INKS = ['#c8702a', '#e9e2d0', '#4f8fb8', '#c94f4f', '#7ba05b', '#d9b64a']
const day = n => today(n).slice(0, 7)
export const samples = { './things': [
  { name: 'Ibuprofen', shape: 'bottle', shelf: 1, ink: '#c8702a', until: day(410), left: 60 }, { name: 'Antihistamine', shape: 'box', shelf: 1, ink: '#4f8fb8', until: day(35), left: 40 }, { name: 'Nose spray', shape: 'dropper', shelf: 1, ink: '#e9e2d0', until: day(-28), left: 30 }, { name: 'Cough syrup', shape: 'bottle', shelf: 1, ink: '#7ba05b', until: day(200), left: 75 },
  { name: 'Vitamin D', shape: 'bottle', shelf: 0, ink: '#d9b64a', until: day(520), left: 80 }, { name: 'Ramipril', shape: 'box', shelf: 0, ink: '#c94f4f', until: day(300), left: 15 }, { name: 'Eye drops', shape: 'dropper', shelf: 0, ink: '#4f8fb8', until: day(60), left: 50 },
  { name: 'Plasters', shape: 'box', shelf: 2, ink: '#d9b64a', until: day(1200), left: 70 }, { name: 'Burn gel', shape: 'tube', shelf: 2, ink: '#e9e2d0', until: day(-90), left: 90 }, { name: 'Disinfectant', shape: 'bottle', shelf: 2, ink: '#4f8fb8', until: day(640), left: 35 }, { name: 'Bandages', shape: 'box', shelf: 2, ink: '#e9e2d0', until: day(900), left: 100 }] }
const MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '), nice = m => (/^\d{4}-\d\d$/.test(m) ? `${MON[+m.slice(5) - 1] ?? ''} ${m.slice(0, 4)}` : 'no date')
const state = t => (t.until < today().slice(0, 7) ? 'past' : t.until <= day(62) ? 'soon' : 'fine')

function Thing({ t, w, h, faded }) {
  const c = t.ink, light = ['#e9e2d0', '#d9b64a'].includes(c), ink = light ? '#3a2f1c' : '#ffffff', s = state(t), m = w / 2, f = Math.max(0, Math.min(100, t.left)) / 100
  const tall = { bottle: h * 0.78, box: h * 0.6, tube: h * 0.84, dropper: h * 0.66 }[t.shape], y = h - tall, half = { bottle: w * 0.33, box: w * 0.42, tube: w * 0.24, dropper: w * 0.24 }[t.shape]
  const paper = <><Rect x={m - half + 2} y={y + tall * 0.42} w={half * 2 - 4} h={tall * 0.36} fill="#fdf9ee" /><Line x1={m - half + 8} x2={m + half - 8} y1={y + tall * 0.52} y2={y + tall * 0.52} stroke={c} strokeW={4} cap="butt" /><Line x1={m - half + 8} x2={m + half * 0.3} y1={y + tall * 0.63} y2={y + tall * 0.63} stroke="#a59a83" strokeW={2} cap="butt" /></>
  return (
    <Draw w={w} h={h} label={t.name} opacity={faded ? 0.35 : 1}>
      {t.shape === 'bottle' && <><Rect x={m - half * 0.62} y={y} w={half * 1.24} h={tall * 0.17} r={3} fill="#f7f3e8" /><Rect x={m - half} y={y + tall * 0.17} w={half * 2} h={tall * 0.83} r={9} fill={c} opacity={0.55} /><Rect x={m - half} y={y + tall * 0.2 + tall * 0.8 * (1 - f)} w={half * 2} h={tall * 0.8 * f} r={8} fill={c} />{paper}</>}
      {t.shape === 'box' && <><Rect x={m - half} y={y} w={half * 2} h={tall} r={2} fill={c} /><Rect x={m - half} y={y} w={half * 2} h={tall * 0.14} fill="#00000022" /><Rect x={m - half} y={y + tall * 0.7} w={half * 2 * f} h={5} fill={ink} /><Path d={`M${m} ${y + tall * 0.28}v${tall * 0.24}M${m - tall * 0.12} ${y + tall * 0.4}h${tall * 0.24}`} stroke={ink} strokeW={6} cap="butt" /></>}
      {t.shape === 'tube' && <><Rect x={m - half * 0.8} y={h - tall * 0.16} w={half * 1.6} h={tall * 0.16} r={2} fill="#f7f3e8" /><Path d={`M${m - half * 0.9} ${y}h${half * 1.8}l${half * 0.1} ${tall * 0.84}h${-half * 2}z`} fill={c} /><Rect x={m - half * 0.9} y={y} w={half * 1.8} h={7} fill="#00000033" /><Rect x={m - 4} y={y + tall * 0.2} w={8} h={tall * 0.45 * f} fill={light ? '#c94f4f' : '#ffffff'} /></>}
      {t.shape === 'dropper' && <><Path d={`M${m - 5} ${y + tall * 0.3}L${m - 3} ${y}h6l2 ${tall * 0.3}z`} fill="#f7f3e8" /><Rect x={m - half} y={y + tall * 0.3} w={half * 2} h={tall * 0.7} r={7} fill={c} />{paper}</>}
      {s !== 'fine' && <><Circle cx={m + half - 2} cy={y + 8} r={10} fill={s === 'past' ? '#d8402a' : 'accent'} stroke="bg" strokeW={2} /><Label x={m + half - 2} y={y + 8} anchor="center" base="middle" size={13} weight={700} color={s === 'past' ? '#ffffff' : 'onAccent'}>!</Label></>}
    </Draw>
  )
}

export default function Cabinet() {
  const things = useRecords('./things')
  const [form, setForm] = useState(null)
  const [only, setOnly] = useState(false)
  const narrow = screen.narrow, past = things.filter(t => state(t) === 'past'), soon = things.filter(t => state(t) === 'soon'), w = narrow ? 78 : 146, h = narrow ? 104 : 150, W = narrow ? screen.width - 24 : Math.min(1040, screen.width - 100)
  const save = () => { if (!form.name.trim()) return; const { id, ...f } = form; if (id) things.put(id, f); else things.add(f); setForm(null) }
  const month = (by) => { const [y, m] = /^\d{4}-\d\d$/.test(form.until) ? form.until.split('-').map(Number) : day(365).split('-').map(Number), n = y * 12 + m - 1 + by; setForm({ ...form, until: `${Math.floor(n / 12)}-${String(n % 12 + 1).padStart(2, '0')}` }) }
  return (
    <Col w="fill" minH={screen.height} align="center" pad={narrow ? [12, 18] : [50, 34]} gap={narrow ? 16 : 22}>
      <Row w={W} align="end" gap={12} wrap={narrow}>
        <Col grow minW={240}><Text font="title" size={narrow ? 28 : 40} weight={600} leading={1.1}>{past.length ? `${past.length} past the date` : 'Everything in date'}</Text><Text color="muted">{past.length ? past.map(t => t.name).join(', ') : 'Nothing to clear out'}{soon.length ? `. Soon: ${soon.map(t => t.name).join(', ')}` : ''}</Text></Col>
        <Row w="hug" gap={8}><Button kind={only ? 'primary' : 'outline'} onPress={() => setOnly(!only)}>To check</Button><Button kind="primary" icon="plus" onPress={() => setForm({ name: '', shape: 'box', shelf: 1, ink: INKS[1], until: day(365), left: 100 })}>Put in</Button></Row>
      </Row>
      <Col w={W} pad={narrow ? 8 : 16} gap={0} bg="#f3efe3" radius={10} shadow={{ y: 16, blur: 36, color: '#0a1b1988' }}>
        <Col w="fill" bg={{ from: '#16302c', to: '#1e3c38', angle: 180 }} gap={0} radius={4}>
          {SHELF.map((n, i) => (
            <Col key={n} w="fill" gap={0}>
              <Row w="fill" pad={narrow ? [6, 14, 6, 6] : [18, 24, 0, 24]} gap={narrow ? 4 : 16} wrap={narrow} align="end" minH={h + 24}>
                {things.where({ shelf: i }).by('name').map(t => <Col key={t.id} w={w} align="center" gap={0} onPress={() => setForm({ ...t })} label={`${t.name}, ${nice(t.until)}`} hover={{ opacity: 0.85 }}><Thing t={t} w={w} h={h} faded={only && state(t) === 'fine'} /></Col>)}
                {!things.where({ shelf: i }).length && <Text color="muted">An empty shelf</Text>}
              </Row>
              <Row w="fill" h={26} pad={narrow ? [8, 0] : [24, 0]} gap={narrow ? 4 : 16} bg={{ from: '#fdf9ee', to: '#d8d1bd', angle: 180 }}>{narrow ? <Text size={12} weight={600} color="#4b442f">{n}</Text> : <>{things.where({ shelf: i }).by('name').map(t => <Text key={t.id} w={w} align="center" size={12} weight={600} lines={1} color="#4b442f">{t.name}</Text>)}<Text grow align="right" size={12} color="#6b6248">{n}</Text></>}</Row>
            </Col>))}
        </Col>
      </Col>
      {form && <Dialog title={form.id ? form.name : 'Put in the cabinet'} onClose={() => setForm(null)} actions={<>{form.id && <Button kind="danger" onPress={() => { things.remove(form.id); setForm(null) }}>Take out</Button>}<Button kind="primary" onPress={save}>Save</Button></>}>
        <Row w="fill" gap={16}><Thing t={form} w={84} h={110} /><Col grow gap={10}><Input label="Name" placeholder="Name" value={form.name} onChange={name => setForm({ ...form, name })} /><Row w="fill" gap={4}>{INKS.map(c => <Col key={c} w={30} h={30} radius={15} bg={c} border={form.ink === c ? 'text' : c} borderW={3} label={`Colour ${c}`} onPress={() => setForm({ ...form, ink: c })} />)}</Row></Col></Row>
        <Choice wide value={form.shape} options={SHAPES3} onChange={shape => setForm({ ...form, shape })} /><Choice wide value={form.shelf} options={SHELF.map((label, value) => ({ value, label }))} onChange={shelf => setForm({ ...form, shelf })} />
        <Row w="fill" gap={6}><Text grow>Good until</Text><Button size="sm" icon="minus" label="A month earlier" onPress={() => month(-1)} /><Text w={84} align="center" weight={600}>{nice(form.until)}</Text><Button size="sm" icon="plus" label="A month later" onPress={() => month(1)} /><Button size="sm" onPress={() => month(12)}>+1 year</Button></Row>
        <Row w="fill" gap={12}><Text w={80}>{form.left}% left</Text><Col grow><Slider label="How much is left" step={5} value={form.left} onChange={left => setForm({ ...form, left })} /></Col></Row>
      </Dialog>}
    </Col>
  )
}
