export const page = { title: 'Handover', icon: 'clipboard', about: 'What the next carer should know', style: {
  dark: false, colors: { bg: '#8d918c', surface: '#fdfdfa', raised: '#efefe8', line: '#1e1e1c', text: '#1e1e1c', muted: '#5f605b', accent: '#c4261d', onAccent: '#ffffff' },
  fonts: { body: 'type', title: 'type' }, sizes: { sm: 13, md: 15 }, radius: { control: 0, card: 0 } } }

const SHIFTS = ['Morning', 'Afternoon', 'Night'], ROWS = ['Ate a meal', 'Drank enough', 'Medicines given', 'Washed and changed', 'Up and about', 'In good spirits']
const STEP = { '': 'yes', yes: 'part', part: 'no', no: '' }
const s = (day, shift, row, v) => ({ id: `${day}/${shift}/${row}`, v })
export const samples = {
  './boxes': [s(today(), 0, 0, 'yes'), s(today(), 0, 1, 'part'), s(today(), 0, 2, 'yes'), s(today(), 0, 3, 'yes'), s(today(), 0, 4, 'no'), ...[0, 1, 2].flatMap(k => [0, 1, 2, 3, 4, 5].map(r => s(today(-1), k, r, (k + r) % 5 === 3 ? 'part' : 'yes')))],
  './notes': [{ day: today(), at: '07:20', by: 'RM', text: 'Slept until six. Asked for the window open.', flag: false }, { day: today(), at: '09:05', by: 'RM', text: 'Left heel is sore. Please look before the walk.', flag: true },
    { day: today(-1), at: '15:40', by: 'TK', text: 'Daughter rang, visiting Sunday at two.', flag: false }, { day: today(-1), at: '21:10', by: 'AN', text: 'Took the evening tablets with yoghurt.', flag: false }],
}
const MON = 'January February March April May June July August September October November December'.split(' ')

function Box({ v, onPress, label }) {
  return (
    <Draw w="fill" h={screen.narrow ? 42 : 34} onPress={onPress} label={label} cursor="pointer">
      {({ w, h }) => { const x = w / 2 - 9, y = h / 2 - 9; return <>
        <Rect x={x} y={y} w={18} h={18} stroke="text" strokeW={1.3} />
        {v === 'yes' && <Path d={`M${x + 3} ${y + 9}C${x + 6} ${y + 12} ${x + 7} ${y + 16} ${x + 8} ${y + 16}C${x + 10} ${y + 8} ${x + 15} ${y} ${x + 23} ${y - 5}`} stroke="text" strokeW={2.2} />}
        {v === 'part' && <Path d={`M${x + 1} ${y + 17}L${x + 17} ${y + 1}`} stroke="text" strokeW={2.2} />}
        {v === 'no' && <Path d={`M${x + 3} ${y + 3}l12 12M${x + 15} ${y + 3}l-12 12`} stroke="accent" strokeW={2.4} />}
      </> }}
    </Draw>
  )
}

export default function Handover() {
  const boxes = useRecords('./boxes'), notes = useRecords('./notes')
  const [name, setName] = useSaved('name', 'Mrs E. Lindqvist')
  const [by, setBy] = useSaved('by', 'RM')
  const [back, setBack] = useState(0)
  const [text, setText] = useState('')
  const [flag, setFlag] = useState(false)
  const day = today(-back), list = notes.where({ day }).by('at'), t = new Date(now()), shift = t.getUTCHours() < 13 ? 0 : t.getUTCHours() < 21 ? 1 : 2
  const add = () => { if (!text.trim()) return; notes.add({ day, at: `${String(t.getUTCHours()).padStart(2, '0')}:${String(t.getUTCMinutes()).padStart(2, '0')}`, by: by || '–', text: text.trim(), flag }); setText(''); setFlag(false) }
  const wide = !screen.narrow, cols = wide ? ['fill', 120, 120, 120] : ['fill', 64, 64, 64]
  const copy = () => app.copy([`${name}, ${day}`, ...ROWS.map((r, i) => `${r}: ${SHIFTS.map((_, k) => boxes.get(`${day}/${k}/${i}`)?.v || '-').join(' / ')}`), ...list.map(n => `${n.at} ${n.by} ${n.flag ? '(!) ' : ''}${n.text}`)].join('\n'))
  return (
    <Col w="fill" minH={screen.height} align="center" pad={wide ? [40, 28] : 0} bg={{ from: '#a0a49e', to: '#7d817c', angle: 160 }}>
      <Col w={Math.min(860, screen.width)} grow bg="surface" pad={wide ? [54, 34] : [16, 22]} gap={18} shadow={{ y: 14, blur: 34, color: '#00000055' }}>
        <Row w="fill" align="start" gap={16}>
          <Col grow gap={2}><Text size={wide ? 26 : 20} weight={700}>HANDOVER SHEET</Text><Text size="sm">{+day.slice(8)} {MON[+day.slice(5, 7) - 1]} {day.slice(0, 4)}</Text></Col>
          <Row gap={2}><Button kind="quiet" icon="chevron-left" label="Day before" onPress={() => setBack(back + 1)} /><Button kind="quiet" icon="chevron-right" label="Day after" off={!back} onPress={() => setBack(back - 1)} /><Button kind="quiet" icon="copy" label="Copy the sheet" onPress={copy} /></Row>
        </Row>
        <Row w="fill" gap={10} border="line" borders="b" minH={36}><Text size="sm" color="muted">Caring for</Text><Entry grow value={name} label="Caring for" onChange={setName} /><Text size="sm" color="muted">Initials</Text><Entry w={44} value={by} label="Initials" onChange={v => setBy(v.slice(0, 3).toUpperCase())} /></Row>
        <Col w="fill" border="line" gap={0}>
          <Grid cols={cols} gap={0} bg="raised" border="line" borders="b"><Text size="sm"> </Text>{SHIFTS.map((n, i) => <Row key={n} h={32} w="fill" justify="center"><Text size={wide ? 14 : 11} weight={i === shift && !back ? 700 : 400} underline={i === shift && !back} lines={1}>{n}</Text></Row>)}</Grid>
          {ROWS.map((r, i) => (
            <Grid key={r} cols={cols} gap={0} align="center" border={i < 5 ? '#1e1e1c55' : undefined} borders="b">
              <Row pad={[12, 0]}><Text size={wide ? 15 : 13}>{r}</Text></Row>
              {SHIFTS.map((n, k) => { const id = `${day}/${k}/${i}`, v = boxes.get(id)?.v ?? ''; return <Box key={n} v={v} label={`${r}, ${n}: ${v || 'empty'}`} onPress={() => boxes.put(id, { v: STEP[v] })} /> })}
            </Grid>))}
        </Col>
        <Text size="sm" color="muted">Press a box again for part (/), then for no (x), then to empty it.</Text>
        <Col w="fill" gap={0}>
          {list.map(n => (
            <Row key={n.id} w="fill" gap={12} minH={40} border="#1e1e1c55" borders="b" align="center">
              <Text w={48} size="sm" color="muted">{n.at}</Text><Text grow color={n.flag ? 'accent' : 'text'} weight={n.flag ? 700 : 400}>{n.text}</Text><Text size="sm">{n.by}</Text><Button kind="quiet" size="sm" icon="close" label="Remove note" onPress={() => notes.remove(n.id)} />
            </Row>))}
          {!list.length && <Text color="muted">No notes this day.</Text>}
          <Row w="fill" gap={8} minH={48}><Entry grow placeholder="Write a note" label="Write a note" value={text} onChange={setText} onEnter={add} color={flag ? 'accent' : 'text'} /><Button kind={flag ? 'primary' : 'outline'} icon="flag" label="Mark in red" onPress={() => setFlag(!flag)} /><Button kind="outline" onPress={add}>Sign</Button></Row>
        </Col>
      </Col>
    </Col>
  )
}
