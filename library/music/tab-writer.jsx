export const page = { title: 'Tab writer', icon: 'grid', about: 'Write guitar tablature on striped printer paper', style: {
  dark: false, colors: { bg: '#8fa39a', surface: '#fcfcf6', raised: '#dfeee0', line: '#b9cfbd', text: '#17211c', muted: '#4f6157', accent: '#17211c', onAccent: '#f4f8f0' },
  fonts: { body: 'type', title: 'type' }, sizes: { md: 16, sm: 14 }, radius: { control: 2, card: 2 } } }
const BAR = 16, TOP = 38, TUNES = { Standard: 'EADGBE', 'Drop D': 'DADGBE', 'Open G': 'DGDGBD', DADGAD: 'DADGAD', 'Half down': 'Eb Ab Db Gb Bb Eb' }, strings = t => { const s = TUNES[t] ?? TUNES.Standard; return (s.includes(' ') ? s.split(' ') : [...s]).reverse() }
// A cell is kept as "column:string", counted from the thin string down.
const roll = (from, shape) => Object.fromEntries([shape[0], 3, 2, 1, 2, 3, 1, 3].map((s, i) => [`${from + i * 2}:${s}`, String(shape[1][s] ?? 0)]))
export const samples = { './tabs': [
  { name: 'Slow arpeggio', tune: 'Standard', bars: 4, cells: { ...roll(0, [4, { 4: 0, 3: 2, 2: 2, 1: 1 }]), ...roll(16, [5, { 5: 3, 3: 0, 2: 0, 1: 0 }]), ...roll(32, [4, { 4: 3, 3: 2, 2: 0, 1: 1 }]), ...roll(48, [5, { 5: 0, 3: 2, 2: 1, 1: 0 }]) } },
  { name: 'Turnaround in E', tune: 'Standard', bars: 2, cells: { '0:5': '0', '2:3': '4', '2:0': '4', '4:3': '3', '4:0': '3', '6:3': '2', '6:0': '2', '8:3': '1', '8:0': '1', '10:5': '0', '14:4': '1', '16:4': '2', '18:3': '1h', '19:3': '2', '22:0': '0', '24:0': '0' } } ] }

export default function TabWriter() {
  const tabs = useRecords('./tabs'), n = screen.narrow
  const [open, setOpen] = useSaved('open', 's1')
  const [cur, setCur] = useState([8, 1])
  const t = tabs.get(open) ?? tabs[0], cells = t?.cells ?? {}, cols = (t?.bars ?? 1) * BAR, names = strings(t?.tune), key = cur.join(':'), across = n ? 1 : 2
  const put = (k, v) => { if (!t) return; const c = { ...cells }; if (v) c[k] = v; else delete c[k]; tabs.put(t.id, { cells: c }) }
  const move = (a, b) => setCur([Math.max(0, Math.min(cols - 1, cur[0] + a)), Math.max(0, Math.min(5, cur[1] + b))])
  // A second digit joins the first while the fret stays on the neck.
  const digit = d => { const was = (cells[key] ?? '').replace(/\D/g, ''), two = was + d; put(key, was && Number(two) <= 24 && was !== '0' ? two : d) }
  const mark = m => { const was = cells[key] ?? '', num = was.replace(/\D/g, ''); put(key, m === 'x' ? 'x' : num ? was.endsWith(m) ? num : num + m : '') }
  useKey('left', () => move(-1, 0)); useKey('right', () => move(1, 0)); useKey('up', () => move(0, -1)); useKey('down', () => move(0, 1))
  useKey('*', e => { const k = typeof e === 'string' ? e : e?.key; if (/^\d$/.test(k)) digit(k); else if (['h', 'p', 'b', '/', '~', 'x'].includes(k)) mark(k); else if (k === 'Backspace' || k === 'backspace') put(key) })
  const pitch = n ? 20 : 30, left = n ? 30 : 46, gap = n ? 21 : 25, W = left + across * BAR * pitch + 12, lines = Math.ceil(cols / (across * BAR)), sys = gap * 5 + (n ? 48 : 62)
  const spot = (c, s) => [left + (c % (across * BAR)) * pitch + pitch / 2, Math.floor(c / across / BAR) * sys + TOP + s * gap]
  const press = e => { const l = Math.min(lines - 1, Math.max(0, Math.floor((e.y - TOP + gap) / sys))), c = l * across * BAR + Math.max(0, Math.min(across * BAR - 1, Math.floor((e.x - left) / pitch))), s = Math.max(0, Math.min(5, Math.round((e.y - TOP - l * sys) / gap))); if (c < cols) setCur([c, s]) }
  const text = () => Array.from({ length: Math.ceil(cols / BAR / 2) }, (_, l) => names.map((nm, s) => `${nm.padEnd(2)}|` + [0, 1].filter(b => l * 2 + b < t.bars).map(b => Array.from({ length: BAR }, (_, c) => (cells[`${(l * 2 + b) * BAR + c}:${s}`] ?? '').padEnd(3, '-')).join('')).join('|') + '|').join('\n')).join('\n\n')
  const Pad = ({ k, children, onPress, label }) => <Col grow={n} w={n ? undefined : 44} h={44} align="center" justify="center" bg="surface" radius="control" border="line" press={{ bg: 'raised' }} onPress={onPress} label={label}><Text weight={700} size={18}>{children}</Text></Col>
  const MARKS = [['h', 'Hammer on'], ['p', 'Pull off'], ['/', 'Slide'], ['b', 'Bend'], ['~', 'Shake'], ['x', 'Muted']]
  return (
    <Col w="fill" minH={screen.height} gap={n ? 12 : 18} pad={n ? [10, 14] : [40, 26]} align="center">
      <Row w="fill" gap={8} wrap>{tabs.map(x => <Button key={x.id} kind={x.id === t?.id ? 'primary' : 'plain'} onPress={() => { setOpen(x.id); setCur([0, 0]) }}>{x.name || 'Untitled'}</Button>)}<Button icon="plus" label="New tab" onPress={() => { setOpen(tabs.add({ name: 'New tab', tune: 'Standard', bars: 4, cells: {} })); setCur([0, 0]) }} />{!n && <Space />}{t && <><Button icon="copy" onPress={() => { app.copy(`${t.name}\n${t.tune}\n\n${text()}`); app.notify('Tab copied as text') }}>Copy as text</Button><Button icon="trash" label="Remove tab" onPress={() => tabs.remove(t.id)} /></>}</Row>
      {t ? <Row w="fill" gap={0} bg="surface" align="stretch" shadow={{ y: 6, blur: 18, color: '#23302940' }}>
        {!n && <Draw w={34} h="fill" minH={300}>{({ w, h }) => <>{Array.from({ length: Math.floor(h / 26) }, (_, i) => <Circle key={i} cx={17} cy={i * 26 + 16} r={5.5} fill="bg" />)}<Line x1={w - 1} x2={w - 1} y1={0} y2={h} stroke="line" strokeW={1} dash={[3, 4]} /></>}</Draw>}
        <Col grow gap={n ? 8 : 14} pad={n ? [4, 12] : [24, 20]} align="center">
          <Row w="fill" gap={10} pad={n ? [6, 0] : 0}><Entry grow label="Title" value={t.name} onChange={name => tabs.put(t.id, { name })} size={n ? 22 : 32} weight={700} /><Select w={n ? 140 : 150} value={t.tune} options={Object.keys(TUNES)} onChange={tune => tabs.put(t.id, { tune })} /></Row>
          <Draw w={W} h={lines * sys + 6} onPress={press} cursor="pointer" label="Tablature">
            {Array.from({ length: lines }, (_, l) => { const count = Math.min(across * BAR, cols - l * across * BAR), y = l * sys + TOP, x2 = left + count * pitch; return <Fragment key={l}>
              <Rect x={0} y={y - gap * 0.7} w={W} h={gap * 6.4} fill="raised" />
              {names.map((nm, s) => <Fragment key={s}><Line x1={left} x2={x2} y1={y + s * gap} y2={y + s * gap} stroke="#7d9484" strokeW={1} /><Label x={left - 8} y={y + s * gap} anchor="end" base="middle" size={n ? 13 : 16} weight={700} color="muted">{nm}</Label></Fragment>)}
              {Array.from({ length: count / BAR + 1 }, (_, b) => <Line key={b} x1={left + b * BAR * pitch} x2={left + b * BAR * pitch} y1={y} y2={y + 5 * gap} stroke="text" strokeW={b ? 1.4 : 2.4} />)}
              {Array.from({ length: count / 4 }, (_, b) => <Label key={b} x={left + b * 4 * pitch + pitch / 2} y={y - gap * 0.95} anchor="center" size={n ? 11 : 13} color="muted">{String(b % 4 + 1)}</Label>)}</Fragment> })}
            <Rect x={spot(...cur)[0] - pitch / 2} y={spot(...cur)[1] - gap / 2} w={pitch} h={gap} r={3} fill="text" />
            {Object.entries(cells).map(([k, v]) => { const [c, s] = k.split(':').map(Number); if (c >= cols) return null; const [x, y] = spot(c, s), on = k === key, wide = v.length * (n ? 8.6 : 11); return <Fragment key={k}>{!on && <Rect x={x - wide / 2 - 1} y={y - gap * 0.38} w={wide + 2} h={gap * 0.76} fill="raised" />}<Label x={x} y={y + 1} anchor="center" base="middle" size={n ? 14 : 18} weight={700} color={on ? 'surface' : 'text'}>{v}</Label></Fragment> })}
          </Draw>
        </Col>
      </Row> : <Empty icon="music" title="No tabs yet">Start one with the plus above.</Empty>}
      {t && <><Row w="fill" gap={n ? 4 : 6} wrap={!n} justify="center">{[...'0123456789'].map(d => <Pad key={d} onPress={() => digit(d)} label={`Fret ${d}`}>{d}</Pad>)}{!n && MARKS.map(([m, l]) => <Pad key={m} onPress={() => mark(m)} label={l}>{m}</Pad>)}</Row>
        {n && <Row w="fill" gap={4}>{MARKS.map(([m, l]) => <Pad key={m} onPress={() => mark(m)} label={l}>{m}</Pad>)}</Row>}
        <Row w="fill" gap={6} justify="center" wrap>{[['chevron-left', -1, 0, 'Left'], ['chevron-up', 0, -1, 'Up'], ['chevron-down', 0, 1, 'Down'], ['chevron-right', 1, 0, 'Right']].map(([i, a, b, l]) => <Button key={l} icon={i} label={l} onPress={() => move(a, b)} />)}<Button onPress={() => put(key)}>Rub out</Button><Button onPress={() => t.bars < 12 && tabs.put(t.id, { bars: t.bars + 1 })}>Add a bar</Button><Button onPress={() => { if (t.bars > 1) { tabs.put(t.id, { bars: t.bars - 1 }); setCur([0, 0]) } }}>Drop a bar</Button></Row></>}
    </Col>
  )
}
