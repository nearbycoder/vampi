export const page = { title: 'Friends awake', icon: 'globe', about: 'The hour where your friends are, in the colour of their sky', style: {
  dark: true, colors: { bg: '#0b1029', surface: '#171d3f', raised: '#232b56', line: '#39427a', text: '#ffffff', muted: '#aab2d8', accent: '#ffd27a', onAccent: '#1b1530', bad: '#ff9d8a' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 20, card: 14 }, sizes: { md: 16, sm: 14 } } }
export const samples = { './friends': [['Moana', 'Auckland', 13, 7, 22], ['Kenta', 'Osaka', 9, 6, 24], ['Anjali', 'Pune', 5.5, 7, 23], ['Wambui', 'Nairobi', 3, 6, 22], ['Elif', 'Izmir', 3, 8, 25], ['Radek', 'Brno', 1, 7, 23], ['Sigrún', 'Akureyri', 0, 9, 25], ['Thiago', 'Recife', -3, 7, 24], ['Delphine', 'Montréal', -5, 6, 22]].map(([name, town, off, up, bed]) => ({ name, town, off, up, bed })) }
const SKY = [[0, '#0b1029'], [4.5, '#1a2350'], [6, '#a9557a'], [7, '#f4a77a'], [8.5, '#bfe3f0'], [12, '#e4f4f8'], [16, '#f3e6b8'], [18, '#f2a65a'], [19.5, '#c14d5a'], [21, '#3a2a63'], [24, '#0b1029']]
const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), mod = (a, n) => ((a % n) + n) % n
const sky = h => { const i = Math.max(1, SKY.findIndex(s => s[0] >= h)), [a, c] = SKY[i - 1], [b, d] = SKY[i], t = (h - a) / (b - a), p = rgb(c), q = rgb(d), m = p.map((v, k) => Math.round(v + (q[k] - v) * t)); return { bg: '#' + m.map(v => v.toString(16).padStart(2, '0')).join(''), light: m[0] * .3 + m[1] * .59 + m[2] * .11 > 128 } }
const show = h => { const m = Math.round(mod(h, 24) * 60) % 1440; return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}` }
const awake = (f, h) => (f.bed <= 24 ? h >= f.up && h < f.bed : h >= f.up || h < f.bed - 24)

export default function Awake() {
  const rows = useRecords('./friends'), small = screen.narrow, friends = [...rows].sort((a, b) => b.off - a.off)
  const [shift, setShift] = useState(0)
  const [mine, setMine] = useSaved('mine', 1)
  const [draft, setDraft] = useState(null)
  const hold = useRef(0), t = useNow(20000), utc = (t / 36e5) % 24, at = off => mod(utc + shift + off, 24), day = off => Math.floor((utc + shift + off) / 24)
  const up = friends.filter(f => awake(f, at(f.off))).length
  // The next half hour, from now, when most of them are up.
  const best = () => { let top = -1, s = 0; for (let k = 0; k < 48; k++) { const x = k / 2, n = friends.filter(f => awake(f, mod(utc + x + f.off, 24))).length; if (n > top) { top = n; s = x } } setShift(s); app.notify(top === friends.length ? 'Then all of them are awake' : `Then ${top} of ${friends.length} are awake, more than at any other hour`) }
  const drag = e => { if (e.phase === 'start') hold.current = shift; setShift(Math.max(0, Math.min(24, Math.round((hold.current + (e.dx || 0) / screen.width * 24) * 4) / 4))) }
  const top = small ? 128 : 104, H = Math.max(small ? 60 : 56, (screen.height - top) / Math.max(1, friends.length)), size = Math.min(small ? 25 : 36, H * .5)
  const save = () => { const n = v => Number(String(v).replace(',', '.')), f = { name: draft.name.trim(), town: draft.town.trim(), off: n(draft.off), up: n(draft.up), bed: n(draft.bed) }; if (!f.name || ![f.off, f.up, f.bed].every(Number.isFinite) || Math.abs(f.off) > 14) { app.notify('A name, and hours as numbers'); return } if (f.up < 0 || f.up > 24) f.up = 7; if (f.bed <= f.up) f.bed += 24; f.bed = Math.min(f.bed, f.up + 24); if (draft.id) rows.put(draft.id, f); else rows.add(f); setDraft(null) }
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Row w="fill" h={top} wrap={small} align="center" gap={small ? 8 : 24} pad={small ? [16, 12] : [40, 0]}>
        <Col grow gap={0} minW={small ? 200 : 260}><Text size={small ? 22 : 28} weight={700} leading={1.2}>{friends.length ? (up === friends.length ? 'All of them are awake' : `${up} of ${friends.length} are awake`) : 'Where do your friends live?'}</Text><Text color="muted" size="sm">{shift ? `At ${show(utc + shift + mine)} your time` : `Now, ${show(utc + mine)} your time`}</Text></Col>
        <Button h={small ? 44 : 36} kind="outline" icon="plus" label="Add a friend" onPress={() => setDraft({ name: '', town: '', off: '0', up: '7', bed: '23' })}>{small ? undefined : 'Friend'}</Button>
        <Row w={small ? '100%' : 480} gap={12}><Col grow><Slider value={shift} min={0} max={24} step={.25} onChange={setShift} label="Hours from now" /></Col><Button h={small ? 44 : 36} kind="primary" onPress={shift ? () => setShift(0) : best}>{shift ? 'Now' : 'Best hour to call'}</Button></Row>
      </Row>
      {friends.map(f => { const h = at(f.off), s = sky(h), ink = s.light ? '#14183a' : '#ffffff', on = awake(f, h), d = day(f.off) - day(mine)
        return <Row key={f.id} w="fill" h={H} gap={14} bg={s.bg} pad={[small ? 16 : 40, 0]} onDrag={drag} onPress={() => setDraft({ ...f, off: String(f.off), up: String(f.up), bed: String(f.bed) })} label={`${f.name}, ${f.town}, ${show(h)}`}>
          <Row grow gap={small ? 8 : 14} align="center"><Text size={size} weight={700} leading={1.2} color={ink} lines={1}>{f.name}</Text>{!small && <Text size={17} color={ink} lines={1}>{f.town}</Text>}</Row>
          <Text size={small ? 13 : 16} color={ink}>{on ? (d > 0 ? 'tomorrow' : d < 0 ? 'yesterday' : '') : 'asleep'}</Text><Text w={small ? 82 : 130} align="end" size={size} weight={on ? 700 : 400} leading={1.2} color={ink}>{show(h)}</Text></Row> })}
      {draft && <Dialog title={draft.id ? draft.name : 'A friend somewhere'} w={440} onClose={() => setDraft(null)} actions={<>{draft.id && <Button kind="danger" onPress={() => { rows.remove(draft.id); setDraft(null) }}>Remove</Button>}<Button kind="primary" onPress={save}>Save</Button></>}>
        <Col w="fill" gap={12}><Input w="fill" placeholder="Name" value={draft.name} onChange={v => setDraft({ ...draft, name: v })} /><Input w="fill" placeholder="Town" value={draft.town} onChange={v => setDraft({ ...draft, town: v })} /><Row w="fill" gap={10}>{[['off', 'Hours from UTC'], ['up', 'Up at'], ['bed', 'In bed at']].map(([k, l]) => <Col key={k} grow><Field label={l}><Input value={draft[k]} onChange={v => setDraft({ ...draft, [k]: v })} /></Field></Col>)}</Row>
          <Row w="fill" gap={10}><Text grow color="muted">You are at UTC {mine < 0 ? '−' : '+'}{Math.abs(mine)}</Text><Stepper value={mine} min={-12} max={14} onChange={setMine} /></Row></Col></Dialog>}
    </Col>)
}
