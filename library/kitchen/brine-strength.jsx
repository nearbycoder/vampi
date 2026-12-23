export const page = { title: 'Brine', icon: 'wave', about: 'How much salt for how much water', style: {
  dark: true, colors: { bg: '#0a3a6b', surface: '#0f4a86', raised: '#17599d', line: '#3d7cbc', text: '#f2f8ff', muted: '#b3d0ee', accent: '#ffffff', onAccent: '#0a3a6b' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 999, card: 0 } } }

const FOR = [
  { id: 'pasta', name: 'Pasta water', pc: 1, tell: 'Salted like a light soup. Add it once the water boils.' },
  { id: 'bird', name: 'Chicken, overnight', pc: 5, tell: 'Eight hours for a whole bird, two for pieces. Dry it well after.' },
  { id: 'pork', name: 'Pork chops', pc: 6, tell: 'Four hours is plenty. A spoon of sugar helps them brown.' },
  { id: 'fish', name: 'Fish, ten minutes', pc: 8, tell: 'Firms the flesh and keeps the white from leaking out.' },
  { id: 'veg', name: 'Sour vegetables', pc: 3.5, tell: 'Weigh vegetables and water together, and keep them under.' },
  { id: 'feta', name: 'White cheese', pc: 10, tell: 'Hold the cheese under for a fortnight in the cold.' }]
const KINDS = [['Fine salt', 18], ['Flaky', 9], ['Coarse', 15]] // grams in a tablespoon
const big = n => n >= 100 ? String(Math.round(n)) : n.toFixed(1).replace('.0', '')

// The page itself is the pot: the darker the water, the stronger the brine.
function Sea({ pc, h, t }) {
  const W = screen.width, top = h * (0.9 - Math.min(12, pc) / 12 * 0.62)
  const wave = (y, a, p) => `M0 ${h}V${y}` + Array.from({ length: 25 }, (_, i) => `L${(i * W / 24).toFixed(1)} ${(y + Math.sin(i / 3.2 + p) * a).toFixed(1)}`).join('') + `V${h}Z`
  return <Draw x={0} y={0} w={W} h={h}><Path d={wave(top - 18, 9, t * 0.5)} fill="#17599d" opacity={0.55} /><Path d={wave(top, 7, t * 0.7 + 2)} fill="#1b66b3" opacity={0.7} /><Path d={wave(top + 26, 8, t * 0.4 + 4)} fill="#2174c6" opacity={0.6} /></Draw>
}
export default function Brine() {
  const [water, setWater] = useSaved('water', 2)
  const [pc, setPc] = useSaved('pc', 5)
  const [kind, setKind] = useSaved('kind', 'Fine salt')
  const t = useNow(120) / 1000 % 1000, small = screen.narrow, pad = small ? 20 : 64, h = Math.max(screen.height, small ? 844 : 700)
  const salt = water * 1000 * pc / 100, spoon = salt / (KINDS.find(k => k[0] === kind)?.[1] ?? 18), on = FOR.find(f => f.pc === pc)
  const count = (n, what) => `${big(n)} ${what}${n > 1 ? 's' : ''}`, spoons = spoon >= 1 ? count(Math.round(spoon * 2) / 2, 'tablespoon') : count(Math.max(0.5, Math.round(spoon * 6) / 2), 'teaspoon')
  useKey('up', () => setPc(Math.min(12, +(pc + 0.5).toFixed(1)))); useKey('down', () => setPc(Math.max(0.5, +(pc - 0.5).toFixed(1))))
  return (
    <Stack w="fill" h={h} clip>
      <Sea pc={pc} h={h} t={t} />
      <Col w="fill" h={h} pad={[pad, small ? 24 : 48]} justify="between">
        <Row w="fill" wrap gap={small ? 6 : 8}>{FOR.map(f => <Row key={f.id} h={40} pad={[small ? 13 : 16, 0]} radius="pill" border={f.pc === pc ? 'text' : 'line'} bg={f.pc === pc ? 'text' : 'bg/50'} onPress={() => setPc(f.pc)} motion="smooth"><Text size={14} weight={500} color={f.pc === pc ? 'bg' : 'text'}>{f.name}</Text></Row>)}</Row>
        <Col gap={0}>
          <Row align="end" gap={small ? 8 : 18}><Text size={small ? 132 : 280} weight={600} leading={0.82} track={small ? -6 : -14}>{big(salt)}</Text><Text size={small ? 30 : 56} weight={500}>g</Text></Row>
          <Space h={small ? 16 : 30} />
          <Text size={small ? 20 : 28} leading={1.3} weight={500}>of salt in {water} {water === 1 ? 'litre' : 'litres'}. That is about {spoons}.</Text>
          <Text size={16} color="muted" leading={1.5}>{on ? on.tell : pc < 2 ? 'Seasons, does not preserve.' : pc < 7 ? 'Strong enough to season meat right through.' : 'Short baths only, minutes and not hours.'}</Text>
        </Col>
        <Grid cols={small ? 1 : ['fill', 'fill', 'hug']} gap={small ? 12 : 48} align="end">
          <Col gap={6}><Text weight={500}>{water} {water === 1 ? 'litre' : 'litres'} of water</Text><Slider value={water} min={0.25} max={10} step={0.25} onChange={setWater} label="Water" /></Col>
          <Col gap={6}><Text weight={500}>{pc}% strong</Text><Slider value={pc} min={0.5} max={12} step={0.5} onChange={setPc} label="Strength" /></Col>
          <Row gap={6}>{KINDS.map(([k]) => <Row key={k} h={42} pad={[14, 0]} radius="pill" bg={k === kind ? 'text' : 'bg/45'} onPress={() => setKind(k)}><Text size={14} weight={500} color={k === kind ? 'bg' : 'text'}>{k}</Text></Row>)}</Row>
        </Grid>
      </Col>
    </Stack>
  )
}
