export const page = { title: 'Outfit rail', icon: 'shirt', about: 'Put a top, a bottom and shoes together', style: {
  dark: false, colors: { bg: '#ffffff', surface: '#f4f3f1', raised: '#e9e7e3', line: '#dbd8d2', text: '#0e0e0e', muted: '#6b6862', accent: '#0e0e0e', onAccent: '#ffffff', bad: '#b3261a' },
  fonts: { body: 'sans', title: 'display' }, radius: { control: 0, card: 0 } } }
const wear = (part, cut, color, name, warm, last) => ({ part, cut, color, name, warm, last: last === undefined ? null : today(last), times: last === undefined ? 0 : 4 })
export const samples = { './clothes': [
  wear('top', 'knit', '#b8392c', 'Red lambswool', 3, -6), wear('top', 'shirt', '#dfe7ee', 'Pale blue Oxford', 1, -2), wear('top', 'tee', '#23262b', 'Black tee', 1, -1), wear('top', 'coat', '#b08a5b', 'Camel coat', 4, -11), wear('top', 'knit', '#2f4a3c', 'Green roll neck', 3),
  wear('low', 'jeans', '#32496b', 'Dark jeans', 2, -1), wear('low', 'skirt', '#8a8478', 'Grey wool skirt', 2, -20), wear('low', 'jeans', '#cbbfa6', 'Ecru trousers', 2, -9), wear('low', 'shorts', '#5d6b4a', 'Olive shorts', 0),
  wear('feet', 'boot', '#3a2a20', 'Chelsea boots', 3, -1), wear('feet', 'trainer', '#e9e7e0', 'White trainers', 1, -3), wear('feet', 'boot', '#7c2f28', 'Oxblood boots', 3)] }
const PARTS = [['top', 'Top', 250], ['low', 'Bottom', 250], ['feet', 'Shoes', 110]], CUTS = { top: ['tee', 'shirt', 'knit', 'coat'], low: ['jeans', 'skirt', 'shorts'], feet: ['boot', 'trainer'] }
const COLORS = ['#0e0e0e', '#e9e7e0', '#32496b', '#b8392c', '#2f4a3c', '#b08a5b', '#8a8478', '#d8a93c', '#c79ba0'], WARM = ['Hot days', 'Mild', 'Cool', 'Cold', 'Bitter cold']
const FORM = {
  tee: 'M70 14L30 30L10 78L38 90L48 70V186H152V70L162 90L190 78L170 30L130 14Q100 40 70 14Z', shirt: 'M74 12L32 26L8 150L36 156L50 82V188H150V82L164 156L192 150L168 26L126 12L100 32Z', knit: 'M76 16L34 28L6 158L34 166L50 88V188H150V88L166 166L194 158L166 28L124 16Q100 30 76 16Z', coat: 'M72 8L30 24L8 160L36 166L46 84L40 244H160L154 84L164 166L192 160L170 24L128 8L100 60Z',
  jeans: 'M52 6H148L160 240H112L100 70L88 240H40Z', skirt: 'M62 8H138L168 178H32Z', shorts: 'M52 8H148L162 118H106L100 66L94 118H38Z', boot: 'M20 6H62V62Q92 68 94 92H18ZM118 6H160V62Q190 68 192 92H116Z', trainer: 'M10 48L40 42Q58 62 88 66Q96 70 94 86H8ZM112 48L142 42Q160 62 190 66Q198 70 196 86H110Z' }
const LINES = { tee: 'M70 14Q100 48 130 14', shirt: 'M100 32V188M74 12L86 44L100 32L114 44L126 12M124 84H142V104H124Z', knit: 'M72 24Q100 42 128 24M50 176H150M8 148L36 156M192 148L164 156', coat: 'M100 60V244M72 8L84 72L100 60L116 72L128 8M58 156H84M116 156H142', jeans: 'M50 24H150M100 24V70M58 26Q60 48 82 50M142 26Q140 48 118 50', skirt: 'M60 22H140M82 22L70 178M118 22L130 178', shorts: 'M51 24H149M100 24V66', boot: 'M30 40V62M128 40V62M18 82H94M116 82H192', trainer: 'M8 78H94M110 78H196M38 50L48 46M46 58L56 52M140 50L150 46M148 58L158 52' }
const dark = c => [1, 3, 5].reduce((a, i) => a + parseInt(c.slice(i, i + 2), 16), 0) < 300, ago = d => { const n = Math.round((Date.parse(today()) - Date.parse(d)) / 864e5); return n < 1 ? 'today' : n === 1 ? 'yesterday' : `${n} days ago` }

const Piece = ({ c, s = 1 }) => { const high = { coat: 250, jeans: 246, boot: 98, trainer: 94, shorts: 126 }[c.cut] ?? 194; return <Draw w={200 * s} h={high * s} view={[200, high]}><Path d={FORM[c.cut]} fill={c.color} stroke={dark(c.color) ? c.color : '#0e0e0e55'} strokeW={1.5} /><Path d={LINES[c.cut]} stroke={dark(c.color) ? '#ffffff66' : '#0e0e0e77'} strokeW={1.5} /></Draw> }

const BIG = screen.narrow ? 'md' : 'lg'
export default function OutfitRail() {
  const clothes = useRecords('./clothes')
  const [on, setOn] = useSaved('on', { top: 0, low: 0, feet: 0 })
  const [form, setForm] = useState(null)
  const of = part => clothes.filter(c => c.part === part), chosen = k => { const l = of(k); return l[((on[k] % l.length) + l.length) % l.length] }
  const look = PARTS.map(([k]) => chosen(k)).filter(Boolean), warm = look.length ? look.reduce((a, c) => a + c.warm, 0) / look.length : 0, worn = look.length > 0 && look.every(c => c.last === today())
  const step = (k, d) => setOn({ ...on, [k]: on[k] + d }), put = () => look.forEach(c => clothes.put(c.id, { last: today(), times: (c.times ?? 0) + 1 }))
  const rested = () => setOn(Object.fromEntries(PARTS.map(([k]) => { const l = of(k); return [k, Math.max(0, l.indexOf([...l].sort((a, b) => (a.last ?? '') < (b.last ?? '') ? -1 : 1)[0]))] })))
  useKey('space', rested)
  const s = screen.narrow ? 0.86 : 1.16
  const save = () => { if (form.name.trim()) { clothes.add({ ...form, name: form.name.trim(), last: null, times: 0 }); setOn({ ...on, [form.part]: of(form.part).length }); setForm(null) } }
  const figure = (
    <Col w={screen.narrow ? 'fill' : 470} minH={screen.narrow ? 560 : screen.height} bg="surface" align="center" justify="center" gap={0} pad={[0, 20]}>
      {PARTS.map(([k]) => { const c = chosen(k); return (
        <Row key={k} w="fill" justify="between" pad={[screen.narrow ? 6 : 16, 0]}>
          <Button kind="quiet" size="lg" icon="chevron-left" label={`Other ${k}, back`} onPress={() => step(k, -1)} />
          {c ? <Stack enter="fade" key={c.id}><Piece c={c} s={k === 'feet' ? s * 0.72 : s} /></Stack> : <Text color="muted">Nothing here</Text>}
          <Button kind="quiet" size="lg" icon="chevron-right" label={`Other ${k}, on`} onPress={() => step(k, 1)} />
        </Row>) })}
    </Col>
  )
  const Flow = screen.narrow ? Col : Row
  return (
    <Flow w="fill" minH={screen.height} align="stretch">
      {figure}
      <Col grow={!screen.narrow} gap={screen.narrow ? 22 : 30} pad={screen.narrow ? [16, 24] : [48, 44]}>
        <Col gap={2}><Text color="muted">Dressed for</Text><Text font="display" weight={400} size={screen.narrow ? 40 : 64} leading={1.05} upper>{WARM[Math.round(warm)]}</Text></Col>
        <Row gap={8} wrap><Button size={BIG} kind="primary" icon={worn ? 'check' : undefined} off={worn || !look.length} onPress={put}>{worn ? 'Worn today' : 'Wear this today'}</Button><Button size={BIG} kind="outline" onPress={rested}>Longest unworn</Button><Button size={BIG} kind="quiet" icon="plus" onPress={() => setForm({ part: 'top', cut: 'tee', color: COLORS[2], name: '', warm: 1 })}>Add</Button></Row>
        {PARTS.map(([k, name]) => (
          <Col key={k} w="fill" gap={8}>
            <Row w="fill" gap={12} align="end"><Text weight={600} w={58}>{name}</Text><Text grow lines={1}>{chosen(k)?.name}</Text><Text size="sm" color="muted" lines={1}>{chosen(k)?.last ? `Worn ${ago(chosen(k).last)}` : 'Never worn'}</Text></Row>
            <Scroll dir="x" gap={8}>{of(k).map((c, i) => <Stack key={c.id} w={84} h={92} align="center" justify="center" bg="surface" border={c.id === chosen(k)?.id ? 'text' : 'surface'} borderW={2} onPress={() => setOn({ ...on, [k]: i })} label={c.name} tip={c.name}><Piece c={c} s={0.33} /></Stack>)}</Scroll>
          </Col>
        ))}
        {look.length > 0 && <Row gap={14} wrap><Text size="sm" color="muted">Given away?</Text>{look.map(c => <Text key={c.id} size="sm" underline onPress={() => clothes.remove(c.id)} label={`Remove ${c.name}`}>{c.name}</Text>)}</Row>}
      </Col>
      {form && (
        <Dialog title="New on the rail" onClose={() => setForm(null)} actions={<Button kind="primary" onPress={save}>Hang it up</Button>}>
          <Row w="fill" justify="center" h={150}><Piece c={form} s={0.62} /></Row>
          <Choice wide value={form.part} options={PARTS.map(([value, label]) => ({ value, label }))} onChange={part => setForm({ ...form, part, cut: CUTS[part][0] })} />
          <Choice wide value={form.cut} options={CUTS[form.part].map(c => ({ value: c, label: c[0].toUpperCase() + c.slice(1) }))} onChange={cut => setForm({ ...form, cut })} />
          <Row w="fill" gap={6}>{COLORS.map(c => <Col key={c} grow h={30} bg={c} border={form.color === c ? 'text' : 'line'} borderW={form.color === c ? 3 : 1} label={`Colour ${c}`} onPress={() => setForm({ ...form, color: c })} />)}</Row>
          <Field label="What you call it" value={form.name} onChange={name => setForm({ ...form, name })} placeholder="Navy cardigan" /><Row w="fill"><Text grow>For {WARM[form.warm].toLowerCase()}</Text><Stepper value={form.warm} min={0} max={4} onChange={warm => setForm({ ...form, warm })} /></Row>
        </Dialog>
      )}
    </Flow>
  )
}
