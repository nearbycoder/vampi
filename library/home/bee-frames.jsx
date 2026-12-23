export const page = { title: 'Bee frames', icon: 'flower', about: 'An inspection, frame by frame, painted on the comb', style: {
  dark: true, colors: { bg: '#241a10', surface: '#33261a', raised: '#453424', line: '#5e4932', text: '#fbeccb', muted: '#c4a982', accent: '#f2a81d', onAccent: '#241a10', bad: '#ff9a80' },
  fonts: { body: 'slab', title: 'slab' }, radius: { control: 5, card: 6 }, sizes: { sm: 14, md: 16, lg: 19 } } }
const WHAT = [['Empty', '#5a4630'], ['Honey', '#f2a81d'], ['Pollen', '#e8623a'], ['Brood', '#b98a5a'], ['Eggs', '#fbeccb']], COLS = 9, ROWS = 6
// A frame as the bees fill it: honey in the corners, pollen under it, brood in the middle. k is how much brood.
const fill = k => Array.from({ length: COLS * ROWS }, (_, i) => { const x = (i % COLS - 4) / 4.5, y = (Math.floor(i / COLS) - 3.2) / 3.4, d = Math.hypot(x, y);
  return d < k * 0.55 ? 4 : d < k ? 3 : d < k + 0.18 && k ? 2 : y < 0.3 + (k ? 0 : 0.4) && d < 1.35 ? 1 : 0 }).join('')
const hive = (name, ks, on) => ({ name, frames: ks.map(fill), queen: true, seen: today(on), temper: 'Calm', note: '' })
export const samples = { './hives': [{ ...hive('Under the lime', [0, 0.3, 0.75, 0.95, 0.9, 0.7, 0.2, 0], -9), id: 'lime' }, { ...hive('By the fence', [0, 0, 0.5, 0.72, 0.6, 0.3, 0], -16), id: 'fence', temper: 'Restless', queen: false, note: 'Two queen cells on frame four' }] }
const ago = d => { const n = Math.round((Date.parse(today()) - Date.parse(d)) / 864e5); return n < 1 ? 'today' : n === 1 ? 'yesterday' : `${n} days ago` }

const hex = (x, y, r) => { let d = ''; for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i + Math.PI / 6; d += `${i ? 'L' : 'M'}${(x + Math.cos(a) * r).toFixed(1)} ${(y + Math.sin(a) * r).toFixed(1)}` } return d + 'Z' }
const R = 30, SX = R * Math.sqrt(3), VW = SX * (COLS + 0.5) + 56, VH = R * 1.5 * ROWS + R * 0.5 + 66, spot = i => { const r = Math.floor(i / COLS);
  return [28 + SX * (i % COLS + 0.5 + (r % 2) / 2), 46 + R + r * R * 1.5] }

export default function BeeFrames() {
  const hives = useRecords('./hives')
  const [id, setId] = useState('lime')
  const [at, setAt] = useState(3)
  const [tool, setTool] = useState(3)
  const h = hives.get(id) ?? hives[0], frames = h?.frames ?? [], f = frames[at] ?? frames[0], put = v => hives.put(h.id, { seen: today(), ...v })
  const add = () => { setId(hives.add({ ...hive('New hive', [0, 0, 0.3, 0.3, 0], 0), queen: false })); setAt(0) }
  const paint = e => {
    const x = e.x / e.w * VW, y = e.y / e.h * VH; let best = -1, near = R
    for (let i = 0; i < f.length; i++) { const [cx, cy] = spot(i), d = Math.hypot(x - cx, y - cy); if (d < near) { near = d; best = i } }
    if (best >= 0 && f[best] !== String(tool)) put({ frames: frames.map((o, k) => k === frames.indexOf(f) ? f.slice(0, best) + tool + f.slice(best + 1) : o) })
  }
  if (!h) return <Page><Empty icon="flower" title="No hives yet" action={<Button kind="primary" onPress={add}>Add a hive</Button>} /></Page>
  // A cell here stands for a patch of about 60 real cells on both sides; a full frame of honey is 2.2 kg.
  const count = k => frames.join('').split(String(k)).length - 1, honey = count(1) / (COLS * ROWS) * 2.2, brood = (count(3) + count(4)) / (COLS * ROWS), winter = 18
  const say = !h.queen && !count(4) ? 'No queen and no eggs' : !h.queen ? 'Eggs, but no queen seen' : brood > frames.length * 0.45 ? 'Short of room, may swarm' : honey < 3 ? 'Little honey, feed them' : 'A sound colony'
  const FW = screen.narrow ? screen.width - 28 : Math.min(720, screen.width - 470), Flow = screen.narrow ? Col : Row
  return (
    <Col w="fill" minH={screen.height} justify="between" gap={screen.narrow ? 20 : 26} pad={screen.narrow ? [14, 20] : [48, 36]}>
      <Row w="fill" gap={22} wrap>{hives.map(o => <Text key={o.id} size={18} weight={o.id === h.id ? 700 : 400} color={o.id === h.id ? 'accent' : 'muted'} onPress={() => { setId(o.id);
        setAt(0) }}>{o.name}</Text>)}<Icon name="plus" size={20} color="muted" label="Add a hive" onPress={add} /><Space />{!screen.narrow && <Text color="muted">Opened {ago(h.seen)}</Text>}</Row>
      <Flow w="fill" gap={screen.narrow ? 20 : 56} align="center">
        {f ? (
          <Draw w={FW} h={FW * VH / VW} view={[VW, VH]} label={`Frame ${at + 1}, paint what is in it`} cursor="crosshair" onPress={paint} onDrag={paint}>
            <Rect x={0} y={0} w={VW} h={26} r={4} fill="#c79a5c" /><Rect x={12} y={20} w={VW - 24} h={VH - 22} r={4} stroke="#c79a5c" strokeW={14} fill="#1a120a" />
            {f.split('').map((c, i) => { const [x, y] = spot(i);
              return <Fragment key={i}><Path d={hex(x, y, R - 1.8)} fill={WHAT[c][1]} />{c === '4' && <Path d={`M${x - 3} ${y + 6}L${x + 3} ${y - 6}`} stroke="#8a6a3a" strokeW={4} />}{c === '3' && <Circle cx={x} cy={y} r={R * 0.55} fill="#d1a473" />}{c === '1' && <Path d={`M${x - 11} ${y - 8}Q${x} ${y - 17} ${x + 11} ${y - 8}`} stroke="#ffd98a" strokeW={4} />}{c === '2' && <Circle cx={x} cy={y} r={R * 0.4} fill="#f59a5a" />}</Fragment> })}
          </Draw>
        ) : <Text color="muted">No frames in this hive.</Text>}
        <Col grow={!screen.narrow} w={screen.narrow ? 'fill' : undefined} gap={screen.narrow ? 16 : 22}>
          <Text size={screen.narrow ? 30 : 44} weight={700} leading={1.08} track={-0.8}>{say}</Text>
          <Text size="lg" color="muted">{honey.toFixed(1)} kg of honey, {brood.toFixed(1)} frames of brood. {honey < winter ? `${(winter - honey).toFixed(1)} kg short for winter.` : 'Enough for winter.'}</Text>
          <Row wrap gap={8}>{WHAT.map(([l, c], i) => <Row key={l} gap={8} pad={[12, 9]} radius={5} bg={tool === i ? 'raised' : undefined} border={tool === i ? 'accent' : 'line'} onPress={() => setTool(i)} label={`Paint ${l.toLowerCase()}`}><Col w={14} h={14} radius={7} bg={c} />
            <Text weight={tool === i ? 700 : 400}>{l}</Text></Row>)}</Row>
          <Row w="fill"><Text grow>Saw the queen</Text><Switch checked={h.queen} label="Saw the queen" onChange={queen => put({ queen })} /></Row>
          <Row w="fill"><Text grow>They were</Text><Select value={h.temper} options={['Calm', 'Restless', 'Angry']} onChange={temper => put({ temper })} /></Row>
          <Entry value={h.note} onChange={note => put({ note })} placeholder="Write a note" label="Note" lines={2} w="fill" />
        </Col>
      </Flow>
      <Row w="fill" gap={screen.narrow ? 5 : 10} align="end" wrap={screen.narrow}>
        {frames.map((o, i) => <Col key={i} gap={5} align="center" onPress={() => setAt(i)} label={`Frame ${i + 1}`}><Draw w={screen.narrow ? 66 : 96} h={screen.narrow ? 45 : 64} view={[96, 64]}><Rect x={1.5} y={1.5} w={93} h={61} r={3} stroke={o === f && i === at ? 'accent' : 'line'} strokeW={3} />{WHAT.map(([l, c], q) => <Path key={l} d={'M0 0' + o.split('').map((v, k) => +v === q ? `M${(6 + k % COLS * 9.4).toFixed(1)} ${(6 + Math.floor(k / COLS) * 8.8).toFixed(1)}h9v8.4h-9Z` : '').join('')} fill={c} />)}</Draw>
          <Text size="sm" color={i === at ? 'accent' : 'muted'}>{i + 1}</Text></Col>)}
        <Space /><Button size="sm" icon="minus" label="Take this frame out" off={!frames.length} onPress={() => { put({ frames: frames.filter((_, i) => i !== at) });
          setAt(Math.max(0, at - 1)) }} /><Button size="sm" icon="plus" label="Put in an empty frame" off={frames.length > 11} onPress={() => put({ frames: [...frames, '0'.repeat(COLS * ROWS)] })} />
        <Button size="sm" kind="quiet" icon="trash" label="Remove this hive" onPress={() => hives.remove(h.id)} />
      </Row>
    </Col>
  )
}
