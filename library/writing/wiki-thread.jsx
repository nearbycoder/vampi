export const page = { title: 'Linked notes', icon: 'share', about: 'Notes that point at each other, and the map they make', style: {
  dark: true, colors: { bg: '#0d1a1f', surface: '#12242a', raised: '#1a3138', line: '#2b4a53', text: '#e9f1ee', muted: '#8fa9ab', accent: '#ff8f6b', onAccent: '#0d1a1f' },
  fonts: { body: 'sans', title: 'serif' }, radius: { control: 6, card: 6 } } }
export const samples = { './notes': [
  ['Lighthouses', 'A light says where the danger is, not where the harbour is. See [[Fresnel lens]] for how so small a flame carried so far, and [[Keepers]] for who carried the oil.'],
  ['Fresnel lens', 'A lens with the middle taken out: only the edges bend light, so only the edges are kept. The same idea as a good [[Summary]].'],
  ['Keepers', 'Three to a rock station, after the winter of 1801 at Smalls, when one of two died and the other was not believed. [[Solitude]] was the job; [[Logbooks]] were the proof of it.'],
  ['Logbooks', 'Weather, oil, ships. What a log leaves out is often the interesting part. Compare [[Summary]] and [[Diaries]].'],
  ['Summary', 'What is left when only the parts that do the work are kept.'], ['Solitude', 'Different from being alone. The [[Keepers]] had each other and still wrote about it.'],
  ['Diaries', 'A [[Logbooks|logbook]] kept by someone who suspects they will be read.'], ['Shipping forecast', 'Thirty-one sea areas read aloud, in the same order, clockwise. A [[Logbooks|log]] of what has not happened yet.'],
].map(([title, text]) => ({ title, text })) }
const LINK = /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g
const linksOf = text => [...text.matchAll(LINK)].map(m => m[1].trim())

// The map draws the first notes of a large collection; every note can still be read by its links.
const SHOWN = 120

// A few hundred small pushes and pulls: linked notes come close, the rest keep away.
const settle = (notes, links) => {
  const p = notes.slice(0, SHOWN).map((_, i) => ({ x: 0.5 + 0.34 * Math.cos(i * 2.4), y: 0.5 + 0.34 * Math.sin(i * 2.4) }))
  for (let t = 0; t < 90; t++) {
    const heat = 0.02 * (1 - t / 90)
    for (let i = 0; i < p.length; i++) {
      let fx = (0.5 - p[i].x) * 0.6, fy = (0.5 - p[i].y) * 0.6
      for (let j = 0; j < p.length; j++) if (i !== j) { const dx = p[i].x - p[j].x, dy = p[i].y - p[j].y, d = Math.max(0.02, Math.hypot(dx, dy)); fx += dx / d * 0.03 / d; fy += dy / d * 0.03 / d }
      for (const [a, b] of links) if ((a === i || b === i) && a < SHOWN && b < SHOWN) { const o = p[a === i ? b : a]; fx += (o.x - p[i].x) * 1.5; fy += (o.y - p[i].y) * 1.5 }
      const f = Math.max(0.001, Math.hypot(fx, fy))
      p[i].x = Math.max(0.1, Math.min(0.9, p[i].x + fx / f * Math.min(f, 1) * heat)); p[i].y = Math.max(0.08, Math.min(0.9, p[i].y + fy / f * Math.min(f, 1) * heat))
    }
  }
  return p
}
export default function LinkedNotes() {
  const notes = useRecords('./notes')
  const [open, setOpen] = useSaved('open', null)
  const [edit, setEdit] = useState(false)
  const note = notes.get(open) ?? notes[0], place = new Map(notes.map((n, i) => [n.title.toLowerCase(), i]).reverse()), at = t => place.get(t.toLowerCase()) ?? -1
  const links = notes.flatMap((n, i) => linksOf(n.text).map(t => [i, at(t)])).filter(([a, b]) => b >= 0 && a !== b), shape = notes.length + ':' + links.join(';')
  const spots = useMemo(() => settle(notes, links), [shape])
  const here = notes.findIndex(n => n.id === note?.id), near = new Set(links.filter(l => l.includes(here)).flat())
  const go = t => { const i = at(t); setOpen(i >= 0 ? notes[i].id : notes.add({ title: t, text: '' })); setEdit(i < 0) }
  const back = note ? notes.filter(n => n.id !== note.id && linksOf(n.text).some(t => t.toLowerCase() === note.title.toLowerCase())) : []
  const rename = title => { for (const n of back) notes.put(n.id, { text: n.text.replace(LINK, (all, t, as) => t.toLowerCase() === note.title.toLowerCase() && title ? `[[${title}${as ? '|' + as : ''}]]` : all) }); notes.put(note.id, { title }) }
  const bits = [], text = note?.text ?? ''
  let from = 0
  for (const m of text.matchAll(LINK)) { bits.push(text.slice(from, m.index), m); from = m.index + m[0].length }
  bits.push(text.slice(from))
  const high = screen.narrow ? 330 : screen.height, Side = screen.narrow ? Col : Row
  return (
    <Side w="fill" minH={screen.height} align="stretch">
      <Draw w={screen.narrow ? 'fill' : screen.width - 470} h={high} label="Map of notes">{({ w }) => (
        <>
          {links.filter(([a, b]) => a < SHOWN && b < SHOWN).map(([a, b], i) => { const lit = a === here || b === here; return <Line key={i} x1={spots[a].x * w} y1={spots[a].y * high} x2={spots[b].x * w} y2={spots[b].y * high} stroke={lit ? 'accent' : 'line'} strokeW={lit ? 2 : 1.2} /> })}
          {notes.slice(0, SHOWN).map((n, i) => { const p = spots[i] ?? { x: 0.5, y: 0.5 }, deg = links.filter(l => l.includes(i)).length, r = 6 + deg * (screen.narrow ? 2 : 3.4); return (
            <Fragment key={n.id}>
              <Circle cx={p.x * w} cy={p.y * high} r={r + 14} fill="bg/1" onPress={() => { setOpen(n.id); setEdit(false) }} />
              <Circle cx={p.x * w} cy={p.y * high} r={r} fill={i === here ? 'accent' : near.has(i) ? 'text' : 'raised'} stroke={i === here ? 'accent' : 'muted'} strokeW={1.5} motion="spring" onPress={() => { setOpen(n.id); setEdit(false) }} />
              <Label x={p.x * w} y={p.y * high + r + 17} anchor="center" size={screen.narrow ? 12 : 14} weight={i === here ? 700 : 400} color={i === here ? 'accent' : near.has(i) ? 'text' : 'muted'}>{n.title}</Label>
            </Fragment>) })}
          {notes.length > SHOWN && <Label x={14} y={high - 12} size={13} color="muted">{`${SHOWN} of ${notes.length} notes drawn`}</Label>}
        </>)}</Draw>
      <Col w={screen.narrow ? 'fill' : 470} bg="surface" pad={screen.narrow ? [22, 24] : [44, 52]} gap={20}>
        {note ? <>
          <Entry font="serif" size={screen.narrow ? 32 : 42} weight={600} value={note.title} onChange={rename} label="Title" placeholder="Untitled" />
          {edit ? <Entry focus lines={10} size={17} value={note.text} onChange={t => notes.put(note.id, { text: t })} label="Note" placeholder="Write, and put [[double brackets]] round anything that deserves its own note." />
            : <Text size={18} leading={1.6} onPress={text ? undefined : () => setEdit(true)}>{text ? bits.map((b, i) => typeof b === 'string' ? <Text key={i}>{b}</Text> : <Text key={i} color="accent" underline={at(b[1]) < 0} onPress={() => go(b[1].trim())}>{b[2] ?? b[1]}</Text>) : 'Nothing written yet. Press to begin.'}</Text>}
          <Row gap={8} wrap><Button kind="plain" icon={edit ? 'check' : 'edit'} onPress={() => setEdit(!edit)}>{edit ? 'Done' : 'Edit'}</Button><Button kind="quiet" icon="plus" onPress={() => { const i = at('New note'); if (i >= 0) setOpen(notes[i].id); else setOpen(notes.add({ title: 'New note', text: '' })); setEdit(true) }}>New note</Button><Button kind="quiet" icon="trash" label="Remove note" onPress={() => { notes.remove(note.id); setOpen(null); setEdit(false) }} /></Row>
          <Col w="fill" gap={0}><Text size={14} color="muted">{back.length ? `${back.length} ${back.length === 1 ? 'note points' : 'notes point'} here` : 'Nothing points here yet'}</Text><Space h={6} />
            {back.map(n => <Col key={n.id} w="fill" pad={[0, 11]} border="line" borders="t" gap={2} onPress={() => { setOpen(n.id); setEdit(false) }}><Text size={16} weight={600}>{n.title}</Text><Text size={14} color="muted" lines={2}>{n.text.replace(LINK, (_, t, as) => as ?? t)}</Text></Col>)}</Col>
        </> : <Button kind="primary" icon="plus" onPress={() => { setOpen(notes.add({ title: 'First note', text: '' })); setEdit(true) }}>Write the first note</Button>}
      </Col>
    </Side>
  )
}
