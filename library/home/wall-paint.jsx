export const page = { title: 'Wall paint', icon: 'brush', about: 'How many litres, in the colour itself', style: {
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 0, card: 0 }, sizes: { sm: 14, md: 15 } } }
export const samples = { './walls': [{ name: 'Window wall', w: 4.2, h: 2.6, cut: 'window' }, { name: 'Long wall', w: 5.6, h: 2.6, cut: 'none' }, { name: 'Door wall', w: 4.2, h: 2.6, cut: 'door' }] }
const COLORS = [['Chalk', '#ece7dc'], ['Oat', '#d9c9a8'], ['Butter', '#eecf74'], ['Clay', '#c98563'], ['Brick', '#9c4a36'], ['Plum', '#5e3144'], ['Dusk', '#8f9fb3'], ['Petrol', '#23505a'], ['Sage', '#9fae8c'], ['Bottle', '#24463a'], ['Soot', '#2f3134']]
const CUTS = { none: [0, 'Plain'], window: [1.8, 'Window'], door: [1.9, 'Door'], both: [3.7, 'Both'] }, TINS = [10, 5, 2.5, 1]
const light = hex => [1, 3, 5].reduce((a, i, k) => a + parseInt(hex.slice(i, i + 2), 16) * [0.3, 0.59, 0.11][k], 0) > 150
const areaOf = w => Math.max(0, w.w * w.h - CUTS[w.cut][0])

// The tins that leave little over without being many: a tin more has to save more than half a litre.
const tinsFor = litres => {
  const tens = Math.max(0, Math.ceil(litres / 10) - 1), left = litres - tens * 10; let best = [], low = Infinity
  if (litres > 0) for (let i = 0; i < 48; i++) { const l = [i % 2, (i >> 1) % 2, (i >> 2) % 3, Math.floor(i / 12)].flatMap((n, k) => Array(n).fill(TINS[k])), sum = l.reduce((a, t) => a + t, 0), bad = sum + l.length * 0.55; if (sum >= left - 1e-6 && bad < low) { low = bad; best = l } }
  return [...Array(tens).fill(10), ...best]
}

function Walls({ walls, ink, color, picked, onPick }) {
  const total = walls.reduce((a, w) => a + w.w, 0) || 1, tall = Math.max(2, ...walls.map(w => w.h))
  return (
    <Draw w="fill" h={screen.narrow ? 150 : 320} label="The walls side by side" cursor="pointer" onPress={e => { let x = e.x / e.w * total; const hit = walls.find(w => (x -= w.w) <= 0); if (hit) onPick(hit.id) }}>
      {({ w, h }) => {
        const s = Math.min(w / total, (h - 40) / tall), foot = h - 26; let x = 0
        return walls.map(o => {
          const l = x, pw = o.w * s, ph = o.h * s, y = foot - ph, on = o.id === picked; x += w / total * o.w
          const wide = Math.min(1.5 * s, pw * 0.42), win = o.cut === 'window' || o.cut === 'both', door = o.cut === 'door' || o.cut === 'both'
          return (
            <Fragment key={o.id}>
              <Rect x={l + 1} y={y} w={Math.max(4, w / total * o.w - 2)} h={ph} stroke={ink} strokeW={on ? 3 : 1.2} fill={ink + (on ? '14' : '00')} />
              {win && <><Rect x={l + pw * 0.3} y={y + ph * 0.22} w={wide} h={ph * 0.42} fill="#eceeee" /><Path d={`M${l + pw * 0.3 + wide / 2} ${y + ph * 0.22}v${ph * 0.42}M${l + pw * 0.3} ${y + ph * 0.4}h${wide}`} stroke={color} strokeW={3} /></>}
              {door && <><Rect x={l + pw * (win ? 0.78 : 0.58)} y={foot - 2.05 * s} w={0.85 * s} h={2.05 * s} fill="#eceeee" /><Circle cx={l + pw * (win ? 0.78 : 0.58) + 0.12 * s} cy={foot - s} r={3} fill={color} /></>}
              <Label x={l + 4} y={h - 6} size={13} color={ink} weight={on ? 700 : 400}>{`${o.w} × ${o.h} m`}</Label>
            </Fragment>
          )
        })
      }}
    </Draw>
  )
}

const Flow = screen.narrow ? Col : Row

export default function WallPaint() {
  const walls = useRecords('./walls')
  const [color, setColor] = useSaved('color', '#23505a')
  const [coats, setCoats] = useSaved('coats', 2)
  const [covers, setCovers] = useSaved('covers', 12)
  const [picked, setPicked] = useState('s1')
  const pale = light(color), ink = pale ? '#23231f' : '#fdfaf2', one = walls.get(picked) ?? walls[0]
  const area = walls.reduce((a, w) => a + areaOf(w), 0), litres = area * coats / covers, tins = tinsFor(litres)
  const colors = { bg: color, surface: ink + '12', raised: ink + '22', line: ink + '55', text: ink, muted: ink + 'cc', accent: ink, onAccent: color }
  const counts = TINS.map(t => [t, tins.filter(x => x === t).length]).filter(([, n]) => n)
  const set = v => walls.put(one.id, v), name = COLORS.find(c => c[1] === color)?.[0]
  return (
    <Styled with={{ colors }}>
      <Col w="fill" minH={screen.height} bg="bg" color="text" motion="smooth">
        <Row w="fill" h={screen.narrow ? 54 : 72} align="stretch">
          {COLORS.map(([n, c]) => <Col key={c} grow={c === color ? 2.4 : 1} bg={c} label={n} tip={n} onPress={() => setColor(c)} motion="spring" />)}
        </Row>
        <Col w="fill" grow gap={screen.narrow ? 26 : 34} pad={screen.narrow ? 20 : [56, 40]}>
          <Flow w="fill" gap={24} align={screen.narrow ? 'start' : 'end'}>
            <Col grow={!screen.narrow} gap={0}>
              <Text weight={500} size="lg">{name}, {coats} {coats === 1 ? 'coat' : 'coats'}</Text>
              <Text size={screen.narrow ? 92 : 168} weight={600} leading={0.95} track={-4}>{litres.toFixed(1)}<Text size={screen.narrow ? 34 : 56} track={0}> litres</Text></Text>
            </Col>
            <Col gap={6} w={screen.narrow ? 'fill' : 260}>
              <Text size="lg" weight={600}>{counts.length ? `Buy ${counts.map(([t, n]) => `${n} × ${t} l`).join(' and ')}` : 'Add a wall to begin'}</Text>
              <Text color="muted">{area.toFixed(1)} m² of wall. {tins.length ? `${(tins.reduce((a, t) => a + t, 0) - litres).toFixed(1)} l stays for touching up.` : ''}</Text>
              <Row gap={20} pad={[0, 8, 0, 0]}>{[['Coats', coats, 1, 4, setCoats], ['m² a litre', covers, 6, 16, setCovers]].map(([l, v, min, max, f]) => <Col key={l} gap={6}><Text size="sm">{l}</Text><Stepper value={v} min={min} max={max} onChange={f} /></Col>)}</Row>
            </Col>
          </Flow>
          {walls.length > 0 && <Walls walls={walls} ink={ink} color={color} picked={one?.id} onPick={setPicked} />}
          <Row w="fill" gap={screen.narrow ? 18 : 28} wrap align="end">
            {one && <>
              <Col gap={6} w={screen.narrow ? 'fill' : 190} minW={190}><Text size="sm">Wall</Text><Input w="fill" value={one.name} onChange={v => set({ name: v })} label="Name of the wall" /></Col>
              {[['w', 'Width'], ['h', 'Height']].map(([k, l]) => <Col key={k} gap={6}><Text size="sm">{l}, m</Text><Stepper value={one[k]} min={0.5} max={12} step={0.1} onChange={v => set({ [k]: +v.toFixed(1) })} /></Col>)}
              <Col gap={6}><Text size="sm">Openings</Text><Choice value={one.cut} options={Object.entries(CUTS).map(([value, [, label]]) => ({ value, label }))} onChange={v => set({ cut: v })} /></Col>
              <Button kind="outline" icon="trash" label="Remove wall" onPress={() => walls.remove(one.id)} />
            </>}
            <Button kind="outline" icon="plus" onPress={() => setPicked(walls.add({ name: `Wall ${walls.length + 1}`, w: 4, h: 2.6, cut: 'none' }))}>Wall</Button>
          </Row>
        </Col>
      </Col>
    </Styled>
  )
}
