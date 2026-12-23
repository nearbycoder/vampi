export const page = { title: 'Swell', icon: 'wave', about: 'Every surf as one line of water', style: {
  colors: { bg: '#07282d', surface: '#0c363c', raised: '#124850', line: '#2c6a72', text: '#f4e9d2', muted: '#a3c0bd', accent: '#ffb454', onAccent: '#2a1700' },
  fonts: { body: 'sans', title: 'didone' }, sizes: { md: 15 }, radius: { control: 4, card: 6 } } }
export const samples = { './surfs': [
  ['2026-10-03', 'Harlyn', 0.9, 8, 'On', 2, 75], ['2026-10-11', 'Croyde', 1.4, 10, 'Off', 4, 90], ['2026-10-18', 'Croyde', 1.1, 9, 'Cross', 3, 60], ['2026-10-31', 'Fistral', 1.9, 12, 'Off', 5, 110], ['2026-11-08', 'Harlyn', 0.7, 7, 'On', 1, 45], ['2026-11-15', 'Porthleven', 2.4, 14, 'Off', 5, 85], ['2026-11-22', 'Croyde', 1.6, 11, 'Cross', 3, 80], ['2026-11-29', 'Fistral', 1.2, 9, 'Off', 4, 95], ['2026-12-06', 'Harlyn', 2.1, 13, 'Cross', 3, 70], ['2026-12-13', 'Fistral', 1.5, 12, 'Off', 5, 120], ['2026-12-20', 'Croyde', 1.0, 8, 'On', 2, 50],
].map(([day, spot, high, secs, wind, good, mins]) => ({ day, spot, high, secs, wind, good, mins })) }
const nice = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' })
const WORDS = ['', 'Should have stayed in bed', 'Wet, at least', 'Good fun', 'Very good', 'One to remember']

function Lines({ surfs, at, onAt, w, h }) {
  const top = 90, n = surfs.length, gap = (h - top - 34) / Math.max(1, n - 1), y0 = i => top + i * gap
  // Higher waves are taller, longer periods are wider, an onshore wind makes them ragged.
  const wave = (s, i) => { const p = [], len = s.secs * w / 62, steps = 110; for (let k = 0; k <= steps; k++) { const x = k / steps * w, t = (x / len + i * 0.37) % 1, hump = Math.pow(Math.max(0, Math.sin(t * Math.PI)), 3.2), fade = Math.sin(Math.PI * Math.min(1, Math.max(0, x / w))) ** 0.7, rag = s.wind === 'On' ? Math.sin(k * 1.9 + i) * 2.6 : s.wind === 'Cross' ? Math.sin(k * 1.1 + i * 2) * 1.1 : 0; p.push(`${x.toFixed(1)} ${(y0(i) - hump * fade * s.high * Math.min(34, h / 17) - rag * fade).toFixed(1)}`) } return 'M' + p.join('L') }
  return (
    <Draw w={w} h={h} label="Your surfs, oldest at the back" cursor="pointer" onPress={e => onAt(Math.max(0, Math.min(n - 1, Math.round((e.y / e.h * h - top + gap * 0.3) / gap))))}>
      {surfs.map((s, i) => { const d = wave(s, i), on = i === at; return <Fragment key={s.id}><Path d={`${d}L${w} ${y0(i) + gap + 8}L0 ${y0(i) + gap + 8}Z`} fill="bg" /><Path d={d} stroke={on ? 'accent' : 'text'} strokeW={on ? 3.5 : 1.5} opacity={on ? 1 : 0.4 + 0.6 * (i + 1) / n} /></Fragment> })}
    </Draw>
  )
}

export default function Swell() {
  const surfs = useRecords('./surfs', { sort: 'day' })
  const [sel, setSel] = useState('s10')
  const [draft, setDraft] = useState(null)
  const small = screen.narrow, shown = surfs.slice(-16), at = Math.max(0, shown.findIndex(s => s.id === sel)), s = shown[at], W = small ? screen.width : screen.width - 420, H = small ? 400 : screen.height
  useKey('up', () => shown[at - 1] && setSel(shown[at - 1].id)); useKey('down', () => shown[at + 1] && setSel(shown[at + 1].id))
  const spots = [...new Set(surfs.map(x => x.spot))].map(p => { const l = surfs.filter(x => x.spot === p); return { p, n: l.length, good: l.reduce((a, x) => a + x.good, 0) / l.length } }).sort((a, b) => b.good - a.good)
  const best = [...surfs].filter(x => x.good >= 4), off = best.filter(x => x.wind === 'Off').length, hours = surfs.reduce((a, x) => a + x.mins, 0) / 60
  const save = () => { if (draft.spot.trim()) { setSel(surfs.add({ ...draft, spot: draft.spot.trim() })); setDraft(null) } }
  const slide = (label, k, min, max, step, show) => <Col gap={4}><Row w="fill"><Text grow>{label}</Text><Text weight={600}>{show}</Text></Row><Slider value={draft[k]} min={min} max={max} step={step} label={label} onChange={v => setDraft({ ...draft, [k]: v })} /></Col>
  const side = (
    <Col w={small ? 'fill' : 420} minH={small ? undefined : H} pad={small ? [18, 18] : [44, 44]} gap={small ? 20 : 26} justify="between">
      {s ? <Col gap={4}>
        <Text color="muted">{nice(s.day)}</Text><Text font="title" size={small ? 46 : 64} weight={700} leading={1.1}>{s.spot}</Text>
        <Text size={small ? 19 : 22}>{`${s.high} m at ${s.secs} seconds, ${s.wind === 'Off' ? 'offshore' : s.wind === 'On' ? 'onshore' : 'cross-shore'}`}</Text>
        <Text color="accent">{`${WORDS[s.good]}, ${s.mins} minutes in`}</Text>
        <Row gap={2} pad={[0, 6]}>{[1, 2, 3, 4, 5].map(k => <Stack key={k} w={34} h={34} align="start" justify="center" onPress={() => surfs.put(s.id, { good: k })} label={`${k} of 5`}><Col w={k <= s.good ? 22 : 10} h={k <= s.good ? 22 : 10} radius={11} bg={k <= s.good ? 'accent' : 'line'} motion="spring" /></Stack>)}<Button kind="quiet" size="sm" icon="trash" label="Remove this surf" onPress={() => surfs.remove(s.id)} /></Row>
      </Col> : <Empty icon="wave" title="Flat">Add your first surf.</Empty>}
      <Col gap={0}>{spots.slice(0, 5).map(({ p, n, good }) => <Row key={p} w="fill" h={40} gap={12} border="line" borders="t"><Text grow lines={1}>{p}</Text><Text color="muted" size="sm">{n === 1 ? 'once' : `${n} times`}</Text><Text w={34} align="end" weight={600}>{good.toFixed(1)}</Text></Row>)}</Col>
      <Text color="muted">{best.length ? `${hours.toFixed(0)} hour${hours.toFixed(0) === '1' ? '' : 's'} in the water. ${off} of your ${best.length} best had an offshore wind.` : `${hours.toFixed(0)} hour${hours.toFixed(0) === '1' ? '' : 's'} in the water.`}</Text>
      <Button wide size="lg" kind="primary" icon="plus" onPress={() => setDraft({ day: today(), spot: s?.spot ?? '', high: 1.2, secs: 10, wind: 'Off', good: 3, mins: 60 })}>Add a surf</Button>
      {draft && <Dialog title="Back on the beach" onClose={() => setDraft(null)} actions={<Button kind="primary" onPress={save}>Keep it</Button>}>
        <Row w="fill" gap={8}><Input grow placeholder="Where" value={draft.spot} onChange={spot => setDraft({ ...draft, spot })} /><Input w={150} type="date" label="Day" value={draft.day} onChange={day => day && setDraft({ ...draft, day })} /></Row>
        {slide('Height', 'high', 0.3, 4, 0.1, `${draft.high} m`)}{slide('Period', 'secs', 5, 20, 1, `${draft.secs} s`)}{slide('Time in the water', 'mins', 15, 240, 5, `${draft.mins} min`)}{slide('How good', 'good', 1, 5, 1, WORDS[draft.good])}
        <Choice wide value={draft.wind} options={[{ value: 'Off', label: 'Offshore' }, { value: 'Cross', label: 'Cross' }, { value: 'On', label: 'Onshore' }]} onChange={wind => setDraft({ ...draft, wind })} />
      </Dialog>}
    </Col>
  )
  const lines = shown.length > 0 && <Lines surfs={shown} at={at} onAt={i => setSel(shown[i].id)} w={W} h={H} />
  return small ? <Col gap={0}>{lines}{side}</Col> : <Row w="fill" align="start" gap={0} justify="end">{lines}{side}</Row>
}
