export const page = { title: 'Camp pitch', icon: 'tent', about: 'The site plan, and which pitch was good', style: {
  dark: true, colors: { bg: '#223a2a', surface: '#2c4a36', raised: '#375b43', line: '#517a5d', text: '#f5edd3', muted: '#b3c4a6', accent: '#f2b04a', onAccent: '#2a1c04', good: '#a8d58a', bad: '#ff9b7d' },
  fonts: { body: 'rounded', title: 'hand' }, radius: { control: 12, card: 16 } } }
// Pitches on a plan of 100 by 70; [x, y, metres across, power].
const SPOTS = [[14, 16, 9, 1], [25, 11, 9, 1], [37, 10, 8, 1], [50, 12, 11, 0], [60, 11, 9, 0], [74, 15, 12, 0], [20, 33, 8, 1],
  [33, 28, 8, 1], [46, 29, 10, 1], [59, 29, 8, 0], [70, 32, 10, 0], [27, 52, 9, 0], [40, 50, 8, 0], [54, 51, 12, 0]]
const THINGS = { Showers: [40, 38.5], Water: [66, 19.5], Kitchen: [12, 48], Gate: [4, 28] },
  TREES = [[5, 8], [9, 5], [18, 4], [31, 3], [44, 4], [56, 4], [68, 5], [79, 6], [82, 12], [21, 26.5], [67, 5], [80, 22], [81, 33], [80, 42], [6, 14], [22, 60], [33, 60], [15, 55], [47, 60], [53, 24.5], [40, 17.8], [8, 58], [62, 58]]
const WOOD = Array.from({ length: 34 }, (_, i) => [2 + i * 23 % 78 + i % 3, i % 2 ? -3 - i * 7 % 11 : 66 + i * 5 % 12]).sort((a, b) => a[1] - b[1])
const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]),
  facts = i => { const s = SPOTS[i], shade = TREES.reduce((a, t) => a + Math.max(0, 1 - far(s, t) / 14), 0); return { shade, quiet: far(s, THINGS.Gate) + far(s, THINGS.Kitchen),
    river: Math.abs(86 + Math.sin(s[1] / 9) * 4 - s[0]), steps: Math.round(far(s, THINGS.Showers) * 2.6), size: s[2], power: s[3] } }
const ALL = SPOTS.map((_, i) => facts(i)),
  rank = (k, i, low) => ALL.filter(f => low ? f[k] > ALL[i][k] : f[k] < ALL[i][k]).length / 13
const WISH = { shade: ['Shade', 'tree', 0], quiet: ['Quiet', 'moon', 0], river: ['River', 'wave', 1], steps: ['Showers', 'drop', 1], size: ['Large', 'expand', 0], power: ['Power', 'plug', 0] }
export const samples = { './nights': [{ pitch: 6, from: '2025-08-02', nights: 4, stars: 5, note: 'River all night long. Morning sun on the tent at seven.' },
  { pitch: 12, from: '2024-07-19', nights: 2, stars: 3, note: 'Flat but the path to the kitchen runs past.' }, { pitch: 3, from: '2023-08-11', nights: 3, stars: 4, note: 'Good hedge. Bring the long cable.' }] }

export default function Camp() {
  const nights = useRecords('./nights', { sort: '-from' }), small = screen.narrow
  const [on, setOn] = useState(6)
  const [wish, setWish] = useSaved('wish', ['river', 'quiet'])
  const [note, setNote] = useState('')
  const W = small ? screen.width : Math.min(screen.width - 380, (screen.height) * 1.42),
    k = W / 100, H = small ? 70 * k : screen.height,
    up = small ? 0 : Math.max(0, (H - 66 * k) / 2), Y = v => up + v * k, f = ALL[on - 1], mine = nights.where({ pitch: on })
  const score = i => wish.length ? wish.reduce((a, w) => a + (w === 'power' ? ALL[i].power : rank(w, i, WISH[w][2])), 0) / wish.length : 0,
    best = wish.length ? SPOTS.map((_, i) => i).sort((a, b) => score(b) - score(a)).slice(0, 3) : []
  const river = Array.from({ length: 30 }, (_, i) => `${i ? 'L' : 'M'}${((86 + Math.sin((i - 6) * 4 / 9) * 4) * k).toFixed(1)} ${Y((i - 6) * 4).toFixed(1)}`).join('')
  const add = () => { nights.add({ pitch: on, from: today(), nights: 1, stars: 0, note: note.trim() }); setNote('') }
  return (
    <Row w="fill" minH={screen.height} wrap={small} align={small ? 'start' : 'center'}>
      <Stack w={W} h={H}>
        <Draw x={0} y={0} w={W} h={H} label="Plan of the camp site">
          <Path d={river} stroke="#5aa7b8" strokeW={7 * k} /><Path d={river} stroke="#8fd0d8" strokeW={1} dash={[10, 16]} />
          <Path d={`M0 ${Y(28)}H${9 * k}Q${9 * k} ${Y(22)} ${18 * k} ${Y(22)}H${66 * k}Q${77 * k} ${Y(22)} ${77 * k} ${Y(32)}T${66 * k} ${Y(42)}H${18 * k}Q${9 * k} ${Y(42)} ${9 * k} ${Y(28)}`} stroke="#d9c48f" strokeW={2.6 * k} />
          {[...TREES, ...(up > 20 ? WOOD : [])].map(([x, y], i) => <Path key={i} d={`M${x * k} ${Y(y - 3.4)}l${1.9 * k} ${3.2 * k}h${-3.8 * k}ZM${x * k} ${Y(y - 1.6)}l${2.4 * k} ${3.6 * k}h${-4.8 * k}Z`} fill={i % 3 ? '#4f8a5a' : '#6aa067'} />)}
          {Object.entries(THINGS).filter(([n]) => n !== 'Gate').map(([n, [x, y]]) => <Fragment key={n}><Rect x={(x - 2) * k} y={Y(y - 1.6)} w={4 * k} h={3.2 * k} r={2} fill="text" />
            {!small && <Label x={x * k} y={Y(y - 2.6)} anchor="center" size={13} color="muted" weight={700}>{n}</Label>}</Fragment>)}
        </Draw>
        {SPOTS.map(([x, y, m], i) => { const s = m * k * .62 + (small ? 6 : 10), top = best.includes(i), sel = on === i + 1, slept = nights.some(n => n.pitch === i + 1)
          return <Stack key={i} x={x * k - s / 2} y={Y(y) - s / 2} w={s} h={s} radius={s * .28} bg={sel ? 'text' : top ? 'accent' : 'raised'} border={slept ? 'text' : top ? 'accent' : 'line'} borderW={slept ? 3 : 1.5} align="center" justify="center" onPress={() => setOn(i + 1)} label={`Pitch ${i + 1}`} motion="smooth">
            <Text weight={800} size={small ? 13 : 20} color={sel ? 'bg' : top ? 'onAccent' : 'text'}>{i + 1}</Text></Stack> })}
      </Stack>
      <Col grow w={small ? screen.width : undefined} pad={small ? [20, 20, 28, 20] : [28, 28, 28, 12]} gap={22}>
        <Row wrap gap={7}>{Object.entries(WISH).map(([w, [name, icon]]) => { const yes = wish.includes(w); return <Row key={w} h={small ? 42 : 36} pad={[12, 0]} gap={6} radius={21} bg={yes ? 'accent' : 'surface'} onPress={() => setWish(yes ? wish.filter(x => x !== w) : [...wish, w])} label={name} motion="smooth"><Icon name={icon} size={16} color={yes ? 'onAccent' : 'muted'} />
          <Text weight={700} color={yes ? 'onAccent' : 'text'}>{name}</Text></Row> })}</Row>
        <Col gap={4}><Text font="title" size={56} leading={0.95} weight={700}>Pitch {on}</Text>
          <Text size={16} leading={1.5} color="muted">{f.size} metres across, {f.power ? 'with power' : 'no power'}. {f.steps} steps to the showers{f.river < 14 ? ', and you hear the river' : ''}. {f.shade > .9 ? 'Shade most of the day.' : f.shade > .35 ? 'Some shade.' : 'In the sun.'}{best.includes(on - 1) ? ' One of the three that suit you best.' : ''}</Text></Col>
        {mine.map(n => <Col key={n.id} gap={8} bg="surface" pad={16} radius={16} enter="fade">
          <Row w="fill"><Text grow weight={700}>{n.from}, {n.nights} {n.nights === 1 ? 'night' : 'nights'}</Text>
            <Icon name="trash" size={17} color="muted" label="Delete this stay" onPress={() => nights.remove(n.id)} /></Row>
          {!!n.note && <Text font="title" size={25} leading={1.1}>{n.note}</Text>}
          <Row w="fill"><Stars value={n.stars} size={20} onChange={stars => nights.put(n.id, { stars })} /><Space />
            <Stepper value={n.nights} min={1} max={60} onChange={v => nights.put(n.id, { nights: v })} /></Row></Col>)}
        <Row w="fill" gap={8}><Input grow placeholder={mine.length ? 'Slept here again?' : 'How was it here?'} value={note} onChange={setNote} onEnter={add} />
          <Button kind="primary" h={small ? 44 : 36} icon="plus" label="Add a stay here" onPress={add} /></Row>
      </Col>
    </Row>
  )
}
