export const page = { title: 'Specimen colours', icon: 'feather', about: 'Palettes taken from feathers, shells and leaves', style: {
  dark: false, colors: { bg: '#f7f4ec', surface: '#fffdf7', raised: '#ece6d6', line: '#d8d0bb', text: '#2a2a24', muted: '#6f6b5c', accent: '#39533f', onAccent: '#fffdf7' },
  fonts: { body: 'serif', title: 'serif' }, radius: { control: 2, card: 2 } } }

// A form is a half width for every height, both from 0 to 1. Colours are laid through it from the top.
const FORMS = {
  feather: t => (t > 0.84 ? 0.025 : Math.sin(Math.pow(t / 0.84, 0.6) * Math.PI) * 0.2 + 0.012), leaf: t => (t > 0.9 ? 0.018 : Math.sin(Math.pow(t / 0.9, 0.8) * Math.PI) * 0.34 + 0.01),
  egg: t => Math.sqrt(Math.max(0, 1 - Math.pow(t * 2 - 1, 2))) * (0.3 + t * 0.09), shell: t => Math.pow(Math.sin(Math.pow(t, 0.55) * Math.PI), 0.8) * 0.4, beetle: t => (t < 0.17 ? Math.sin(t / 0.17 * Math.PI * 0.5) * 0.17 : t < 0.36 ? 0.21 + (t - 0.17) * 0.42 : Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.55) / 0.45, 2))) * 0.335),
}
const BEND = { feather: 0.2, leaf: 0.12, egg: 0, shell: 0.03, beetle: 0 }
export const samples = { './specimens': [
  { name: 'Kingfisher', form: 'feather', from: 'Wing feather, mill stream', day: '2026-04-11', parts: [['#0f4c75', 3], ['#1c8fb5', 4], ['#5fd0d6', 2], ['#e98a3c', 3], ['#f6e7cd', 1]] },
  { name: 'Hazel in October', form: 'leaf', from: 'Hedge by the allotment', day: '2026-10-18', parts: [['#8f3b1b', 2], ['#cf7a23', 3], ['#e3b23c', 4], ['#a7a94a', 2], ['#58662f', 2]] },
  { name: 'Guillemot', form: 'egg', from: 'Museum tray 14', day: '2026-06-02', parts: [['#cfe0d8', 4], ['#8fb9b3', 3], ['#5b8f93', 2], ['#3a4a48', 1], ['#e9e6d5', 2]] },
  { name: 'Scallop', form: 'shell', from: 'Low tide, west beach', day: '2026-08-23', parts: [['#f3ddd0', 2], ['#e6ac97', 3], ['#c96f5e', 3], ['#8d3f45', 2], ['#f8efe4', 1]] },
  { name: 'Rose chafer', form: 'beetle', from: 'On the elder flowers', day: '2026-06-29', parts: [['#24362b', 1.6], ['#2f6b3c', 2], ['#6fa03a', 3], ['#b7b23c', 2], ['#8a5a2b', 1.4]] },
  { name: 'Magpie', form: 'feather', from: 'Garden path', day: '2026-02-07', parts: [['#1b1d2a', 4], ['#27466a', 2], ['#2f7d74', 1], ['#f1efe8', 3], ['#3b3c44', 1]] },
] }

function Form({ s, w, h, on, onPick }) {
  const f = FORMS[s.form], sum = s.parts.reduce((a, p) => a + p[1], 0), bend = t => Math.sin(t * Math.PI * 0.9) * BEND[s.form] * w * 0.5, at = (t, side) => [w / 2 + bend(t) - w * 0.04 * (BEND[s.form] ? 1 : 0) + side * f(t) * w, 8 + t * (h - 16)]
  const v = s.form === 'feather' || s.form === 'leaf' ? 0.05 : s.form === 'shell' ? -0.05 : 0
  let y = 0
  return (
    <Draw w={w} h={h} label={s.name}>
      {s.parts.map(([c, n], i) => {
        const a = y / sum, b = (y += n) / sum, left = [], right = [], mid = t => Math.max(0, Math.min(1, t))
        for (let k = 0; k <= 14; k++) { const t = a + (b - a) * k / 14; left.push(at(mid(t), -1)); right.push(at(mid(t), 1)) }
        const dip = t => { const p = at(mid(t), 0); return [p[0], p[1] + (t > 0.001 && t < 0.999 ? v * h * Math.min(1, f(t) / 0.18) : 0)] }
        return <Poly key={i} closed points={[dip(a), ...right, dip(b), ...left.toReversed()]} fill={c} stroke={on === i ? 'text' : c} strokeW={on === i ? 2 : 0.6} onPress={onPick && (() => onPick(i))} />
      })}
      {(s.form === 'feather' || s.form === 'leaf') && <Path d={Array.from({ length: 30 }, (_, i) => { const p = at(i / 29, 0); return `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}` }).join('')} stroke="#fffdf7" strokeW={Math.max(0.8, w / 150)} opacity={0.75} />}
      {s.form === 'leaf' && <Path d={Array.from({ length: 9 }, (_, i) => { const t = 0.12 + i * 0.08, p = at(t + 0.06, 0), q = at(t, 0.86), r = at(t, -0.86); return `M${q[0]} ${q[1]}L${p[0]} ${p[1]}L${r[0]} ${r[1]}` }).join('')} stroke="#fffdf7" strokeW={Math.max(0.5, w / 300)} opacity={0.5} />}
      {s.form === 'shell' && <Path d={[-0.8, -0.55, -0.28, 0, 0.28, 0.55, 0.8].map(k => { const p = at(0.98, 0), q = at(0.3, k * 1.05), r = at(0.06, k); return `M${p[0]} ${p[1]}Q${q[0]} ${q[1]} ${r[0]} ${r[1]}` }).join('')} stroke="#fffdf7" strokeW={Math.max(0.8, w / 180)} opacity={0.6} />}
      {s.form === 'beetle' && <Path d={`M${w / 2} ${8 + 0.36 * (h - 16)}V${h - 10}M${w * 0.2} ${8 + 0.36 * (h - 16)}H${w * 0.8}`} stroke="#151a12" strokeW={Math.max(0.8, w / 200)} opacity={0.6} />}
    </Draw>
  )
}
const dark = h => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); return r * 0.3 + g * 0.59 + b * 0.11 < 145 }

export default function SpecimenColours() {
  const all = useRecords('./specimens', { sort: '-day' })
  const [openId, setOpenId] = useSaved('open', 's1')
  const [on, setOn] = useState(null)
  const slim = screen.narrow, s = all.get(openId) ?? all[0]
  const add = () => { setOn(0); setOpenId(all.add({ name: 'New find', form: 'leaf', from: 'Where it was found', day: today(), parts: [['#6b7f4a', 3], ['#a9b665', 3], ['#d9c98a', 2], ['#8a6240', 1]] })) }
  if (!s) return <Page title="Specimen colours"><Empty icon="feather" title="The drawer is empty" action={<Button kind="primary" onPress={add}>Add a find</Button>} /></Page>
  const save = f => all.put(s.id, f), part = (i, f) => save({ parts: s.parts.map((p, k) => (k === i ? f(p) : p)) }), sum = s.parts.reduce((a, p) => a + p[1], 0), pick = on !== null && s.parts[on]
  const type = t => { const q = t.startsWith('#') ? t : `#${t}`; if (/^#[0-9a-fA-F]{6}$/.test(q)) part(on, p => [q.toLowerCase(), p[1]]) }
  const drawer = (
    <Grid cols={slim ? 4 : 2} gap={0} w={slim ? 'fill' : 244}>
      {[null, ...all].map((q, i) => q ? <Col key={q.id} h={slim ? 104 : 150} align="center" justify="center" gap={4} bg={q.id === s.id ? 'surface' : undefined} border="line" borderW={0.5} label={`Open ${q.name}`} onPress={() => { setOpenId(q.id); setOn(null) }}><Form s={q} w={slim ? 56 : 82} h={slim ? 66 : 104} /><Text size="xs" color={q.id === s.id ? 'text' : 'muted'} lines={1}>{q.name}</Text></Col>
        : <Col key="add" h={slim ? 104 : 150} align="center" justify="center" gap={6} border="line" borderW={0.5} label="Add a find" onPress={add}><Icon name="plus" /><Text size="xs" color="muted">New find</Text></Col>)}
    </Grid>
  )
  const plate = <Form s={s} w={slim ? 300 : 430} h={slim ? 380 : 620} on={on} onPick={i => setOn(on === i ? null : i)} />
  const notes = (
    <Col w={slim ? 'fill' : 316} gap={slim ? 18 : 24}>
      <Col w="fill" gap={4}><Row w="fill"><Entry grow value={s.name} label="Name" size={slim ? 30 : 34} font="title" onChange={name => save({ name })} /><Button kind="quiet" icon="trash" label="Delete find" onPress={() => { all.remove(s.id); setOn(null) }} /></Row><Entry value={s.from} label="Where it was found" color="muted" onChange={from => save({ from })} /><Text size="sm" color="muted">{s.day.split('-').reverse().join('.')}</Text></Col>
      <Col w="fill" gap={0}>{s.parts.map(([c, n], i) => <Row key={i} w="fill" h={Math.max(38, Math.round(n / sum * (slim ? 280 : 300)))} pad={[14, 0]} bg={c} border="text" borderW={on === i ? 2 : 0} label={`Colour ${i + 1}, ${c}`} onPress={() => setOn(on === i ? null : i)}><Text weight={600} color={dark(c) ? '#fffdf7' : '#2a2a24'} grow>{c}</Text><Text size="sm" color={dark(c) ? '#fffdf7' : '#2a2a24'}>{`${Math.round(n / sum * 100)}%`}</Text></Row>)}</Col>
      {pick ? <Row w="fill" gap={8}><Entry key={`${s.id}${on}`} grow value={pick[0]} label="Colour code" onChange={type} border="line" bg="surface" borderW={1} pad={[10, 8]} radius={2} /><Stepper value={pick[1]} min={1} max={9} onChange={n => part(on, p => [p[0], n])} /><Button kind="quiet" icon="trash" label="Take the colour out" off={s.parts.length < 3} onPress={() => { save({ parts: s.parts.filter((_, i) => i !== on) }); setOn(null) }} /></Row>
        : <Text size="sm" italic color="muted">Press a colour to change it</Text>}
      <Row w="fill" gap={8} wrap><Button kind="primary" icon="copy" onPress={() => { app.copy(s.parts.map(p => p[0]).join(', ')); app.notify('Colours copied') }}>Copy all</Button><Button icon="plus" off={s.parts.length > 7} onPress={() => { save({ parts: [...s.parts, [s.parts.at(-1)[0], 1]] }); setOn(s.parts.length) }}>Colour</Button><Select label="Form" value={s.form} options={Object.keys(FORMS)} onChange={form => save({ form })} /></Row>
    </Col>
  )
  return slim ? <Col w="fill" gap={20} pad={[16, 14]} align="center">{plate}{notes}{drawer}</Col> : <Row w="fill" minH={screen.height} pad={[44, 28]} justify="between" align="center">{drawer}{plate}{notes}</Row>
}
