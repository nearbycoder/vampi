export const page = { title: 'Stain guide', icon: 'shirt', about: 'What to do, at once, for this stain on this cloth', style: {
  dark: false, colors: { bg: '#ffffff', surface: '#f2f2ef', raised: '#e4e4df', line: '#cfcfc8', text: '#111111', muted: '#5f5f5a', accent: '#111111', onAccent: '#ffffff', bad: '#b3261e' },
  fonts: { body: 'grotesk', title: 'black' }, radius: { control: 0, card: 0 }, sizes: { sm: 14, md: 16, lg: 20 } } }
// Each stain: colour, what it is made of, and the first thing to do.
const STAINS = { 'Red wine': ['#7d1f3c', 'tannin', 'Dab with kitchen paper. Do not rub.'], Coffee: ['#6b4423', 'tannin', 'Rinse from the back with cold water.'], Blood: ['#a11c1c', 'protein', 'Cold water only. Warm water sets it.'], Grass: ['#5d8a34', 'dye', 'Brush off what is dry.'], 'Olive oil': ['#cdb245', 'fat', 'Cover it with corn starch for 15 minutes.'], 'Tomato sauce': ['#d4482a', 'dye', 'Lift it off with a spoon.'], Chocolate: ['#4a2c1d', 'fat', 'Let it set hard, then scrape it.'], Ink: ['#2743a6', 'dye', 'Put kitchen paper under it and do not wet it.'], 'Candle wax': ['#e3cfa8', 'wax', 'Freeze it, then crack the wax off.'], Mud: ['#8a6a48', 'soil', 'Let it dry, then brush it.'] }
const CLOTHS = { Cotton: [60, 'plain'], Linen: [60, 'loose'], Wool: [30, 'twill'], Silk: [30, 'fine'], Denim: [40, 'denim'], Polyester: [40, 'fine'] }
const CURE = {
  tannin: ['White vinegar and water, half and half. Leave it for 10 minutes.', 'Washing-up liquid with a little oxygen bleach'], protein: ['Soak in cold salt water for half an hour.', 'An enzyme detergent, worked in with a finger'], fat: ['Washing-up liquid, neat. Leave it for 10 minutes.', 'A second round of washing-up liquid'],
  dye: ['Dab with rubbing alcohol on a white cloth, from the edge inward.', 'Oxygen bleach paste for 20 minutes'], wax: ['Iron it between two sheets of kitchen paper, low heat.', 'Washing-up liquid on the greasy ring'], soil: ['Liquid detergent, worked in with a soft brush.', 'A soak in lukewarm water for an hour'] }
const steps = (stain, cloth, age) => {
  const [, kind, first] = STAINS[stain], fine = cloth === 'Wool' || cloth === 'Silk', heat = kind === 'protein' ? Math.min(30, CLOTHS[cloth][0]) : CLOTHS[cloth][0], [a, b] = CURE[kind], list = []
  list.push(age === 'dry' && kind !== 'fat' && kind !== 'wax' ? kind === 'protein' ? 'Soak it in cold water until it softens.' : 'Dab on glycerine or cold water until it softens.' : first)
  list.push(fine && kind === 'protein' ? 'Cold water with a drop of wool detergent. No enzymes: they eat wool and silk.' : cloth === 'Polyester' && kind === 'wax' ? 'Lay it over a bowl and pour hot water through. No iron on polyester.' : a)
  if (age === 'dry' || kind === 'dye') list.push(fine ? 'Wool detergent once more. No bleach on this cloth.' : `${b}.`)
  list.push(fine ? `Wash at ${heat} degrees on the wool cycle and dry it flat.` : `Wash at ${heat} degrees. Look before it goes in the dryer: heat sets what is left.`)
  return list
}

function Swatch({ w, h, cloth, stain, age, left }) {
  const wave = CLOTHS[cloth][1], [c] = STAINS[stain], g = { plain: 11, loose: 17, twill: 13, fine: 7, denim: 9 }[wave], ground = wave === 'denim' ? '#4d6a92' : wave === 'twill' ? '#ddd5c6' : '#f4f1ea', ink = wave === 'denim' ? '#33507a' : wave === 'twill' ? '#bfb39d' : '#d9d4c7'
  const slant = wave === 'twill' || wave === 'denim', lines = slant ? Array.from({ length: Math.ceil((w + h) / g) }, (_, i) => `M${i * g} 0L${i * g - h} ${h}`).join('') : Array.from({ length: Math.ceil(w / g) }, (_, i) => `M${i * g} 0V${h}`).join('') + Array.from({ length: Math.ceil(h / g) }, (_, i) => `M0 ${i * g}H${w}`).join('')
  const x = w * 0.5, y = h * 0.5, R = Math.min(w, h) * 0.36, seed = stain.length * 1.7, pts = (k, n) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, r = R * k * (1 + 0.08 * Math.sin(a * 3 + seed) + 0.05 * Math.sin(a * 7 + seed * 2)); return [x + Math.cos(a) * r, y + Math.sin(a) * r * 0.9] })
  const round = p => p.reduce((d, q, i) => { const n = p[(i + 1) % p.length], m = `${((q[0] + n[0]) / 2).toFixed(1)} ${((q[1] + n[1]) / 2).toFixed(1)}`; return d + (i ? `Q${q[0].toFixed(1)} ${q[1].toFixed(1)} ${m}` : `M${m}`) }, '') + `Q${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)} ${((p[0][0] + p[1][0]) / 2).toFixed(1)} ${((p[0][1] + p[1][1]) / 2).toFixed(1)}Z`
  return (
    <Draw w={w} h={h} label={`${stain} on ${cloth.toLowerCase()}`}>
      <Rect x={0} y={0} w={w} h={h} fill={ground} />
      <Path d={round(pts(1, 26))} fill={c} opacity={(age === 'dry' ? 0.6 : 0.82) * left} motion="smooth" /><Path d={round(pts(0.72, 22))} fill={c} opacity={0.5 * left} motion="smooth" />
      {[[1.32, 0.4, 0.1], [1.25, 2.3, 0.07], [1.42, 5.1, 0.13], [1.5, 3.7, 0.05]].map(([k, a, r]) => <Circle key={a} cx={x + Math.cos(a + seed) * R * k} cy={y + Math.sin(a + seed) * R * k * 0.85} r={R * r} fill={c} opacity={0.75 * left} />)}
      <Path d={lines} stroke={ink} strokeW={slant ? 3 : wave === 'loose' ? 3.5 : 1.6} opacity={0.6} />
    </Draw>
  )
}

export default function StainGuide() {
  const [stain, setStain] = useSaved('stain', 'Red wine')
  const [cloth, setCloth] = useSaved('cloth', 'Linen')
  const [age, setAge] = useState('wet')
  const [done, setDone] = useState(0)
  const [notes, setNotes] = useSaved('notes', { 'Red wine on Linen': 'Worked on the tablecloth after the second round.' })
  const list = steps(stain, cloth, age), key = `${stain} on ${cloth}`, pick = f => v => { f(v); setDone(0) }
  const Flow = screen.narrow ? Col : Row, w = screen.narrow ? screen.width : Math.round(screen.width * 0.44), h = screen.narrow ? 270 : screen.height
  const Words = ({ all, value, onPick, size }) => <Row wrap gap={13}>{all.map(s => <Text key={s} size={size} weight={s === value ? 700 : 400} underline={s === value} color={s === value ? 'text' : 'muted'} onPress={() => onPick(s)}>{s}</Text>)}</Row>
  return (
    <Flow w="fill" minH={screen.height} align="stretch">
      <Swatch w={w} h={h} cloth={cloth} stain={stain} age={age} left={1 - done / list.length * 0.94} />
      <Col grow={!screen.narrow} w={screen.narrow ? 'fill' : undefined} gap={screen.narrow ? 20 : 26} justify="center" pad={screen.narrow ? [16, 22] : [52, 36]}>
        <Text font="black" size={screen.narrow ? 36 : 58} leading={0.98} track={-1}>{stain} on {cloth.toLowerCase()}</Text>
        <Col gap={12}>
          <Words all={Object.keys(STAINS)} value={stain} onPick={pick(setStain)} size={screen.narrow ? 17 : 18} />
          <Divider />
          <Words all={Object.keys(CLOTHS)} value={cloth} onPick={pick(setCloth)} size={screen.narrow ? 17 : 18} />
        </Col>
        <Choice value={age} options={[{ value: 'wet', label: 'Still wet' }, { value: 'dry', label: 'Dried in' }]} onChange={pick(setAge)} />
        <Col w="fill" gap={0}>
          {list.map((t, i) => <Row key={i} w="fill" gap={18} align="start" border="line" borders="t" pad={[0, 14]} onPress={() => setDone(done === i + 1 ? i : i + 1)} label={`Step ${i + 1}`}><Text w={26} size={24} weight={700} leading={1.1} color={i < done ? 'muted' : 'text'}>{i + 1}</Text><Text grow size="lg" leading={1.35} strike={i < done} color={i < done ? 'muted' : 'text'}>{t}</Text></Row>)}
        </Col>
        {done === list.length && <Text weight={700}>Still there? Start again before it dries. Do not iron it.</Text>}
        <Entry w="fill" value={notes[key] ?? ''} placeholder={`What worked for ${stain.toLowerCase()} on ${cloth.toLowerCase()}?`} label="What worked" onChange={v => setNotes({ ...notes, [key]: v })} />
      </Col>
    </Flow>
  )
}
