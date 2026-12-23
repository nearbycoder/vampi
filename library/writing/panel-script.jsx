export const page = { title: 'Panel script', icon: 'layout', about: 'A comic, page by page, before anybody draws it', style: {
  dark: false, colors: { bg: '#5fc9ea', surface: '#ffffff', raised: '#ffe34d', line: '#0a0a0a', text: '#0a0a0a', muted: '#3b4a50', accent: '#e8175d', onAccent: '#ffffff' },
  fonts: { body: 'condensed', title: 'display' }, sizes: { sm: 15, md: 17 }, radius: { control: 0, card: 0 }, line: 2 } }
// Rows of a page: each number is how wide a panel is within its row.
const GRIDS = [[[1], [1, 1], [1, 1, 1]], [[2, 1], [1, 2], [1]], [[1, 1], [1, 1], [1, 1]], [[1], [1]], [[1, 1, 1], [1, 1, 1], [1, 1, 1]], [[1]], [[1, 1], [1]]]
const HIGH = [[1.2, 1, 1], [1, 1, 0.8], [1, 1, 1], [1.6, 1], [1, 1, 1], [1], [1, 1.7]]
const size = g => GRIDS[g].flat().length
const P = (see, who, say, cap) => ({ see, who: who ?? '', say: say ?? '', cap: cap ?? '' })
export const samples = { './pages': [
  { no: 1, grid: 0, panels: [P('Wide. A lighthouse in fog, seen from the water. No light in it.', '', '', 'The third night.'), P('Inside. RUE on the stairs with a dead torch.', 'Rue', 'Not again.'), P('Her hand on the rail. The rail is wet.'), P('Close: the lamp room door, ajar.'), P('Rue, from behind. Something is lit beyond the door.', 'Rue', 'Hello?'), P('Black.', '', '', 'Click.')] },
  { no: 2, grid: 6, panels: [P('The lamp room. A boy sits on the lens, eating an apple.', 'Boy', 'You’re late.'), P('Rue in the doorway.', 'Rue', 'There’s no boat.'), P('Full width. Through the glass: a hundred small lights on the sea, all moving in.', 'Boy', 'There’s never just one boat.')] } ] }
const count = s => s.split(/\s+/).filter(Boolean).length

export default function PanelScript() {
  const pages = useRecords('./pages').by('no')
  const [open, setOpen] = useState(null)
  const [at, setAt] = useState(0)
  const p = pages.get(open) ?? pages[0], n = p ? size(p.grid) : 0, k = Math.min(at, n - 1), panels = Array.from({ length: n }, (_, i) => p.panels[i] ?? P('')), it = panels[k]
  const set = f => pages.put(p.id, { panels: panels.with(k, { ...it, ...f }) }), words = panels.reduce((s, x) => s + count(x.say) + count(x.cap), 0), over = count(it?.say ?? '') > 25
  const add = () => { const blank = pages.find(x => x.panels.every(y => !y.see)); setAt(0); setOpen(blank ? blank.id : pages.add({ no: (pages.at(-1)?.no ?? 0) + 1, grid: pages.length % GRIDS.length, panels: [] })) }
  const step = by => { if (k + by >= 0 && k + by < n) return setAt(k + by); const q = pages[pages.findIndex(x => x.id === p?.id) + by]; if (q) { setOpen(q.id); setAt(by > 0 ? 0 : size(q.grid) - 1) } }
  useKey('left', () => p && step(-1)); useKey('right', () => p && step(1))
  const H = screen.narrow ? 540 : screen.height - 72, W = screen.narrow ? screen.width - 24 : Math.min(H * 0.72, 560), Side = screen.narrow ? Col : Row, tall = p ? HIGH[p.grid].reduce((a, b) => a + b, 0) : 1
  const script = () => pages.flatMap(q => [`PAGE ${q.no}`, ...q.panels.slice(0, size(q.grid)).flatMap((x, i) => [`Panel ${i + 1}. ${x.see}`, x.cap && `  CAPTION: ${x.cap}`, x.say && `  ${(x.who || 'VOICE').toUpperCase()}: ${x.say}`].filter(Boolean)), '']).join('\n')
  let i = -1
  return (
    <Side w="fill" minH={screen.height} align="start" justify="center" pad={screen.narrow ? [14, 12, 40, 12] : [36, 40]} gap={screen.narrow ? 18 : 40}>
      {p && <Col w={W} h={H} bg="surface" border="line" borderW={3} pad={screen.narrow ? 9 : 14} gap={screen.narrow ? 7 : 10} shadow={{ x: 8, y: 8, blur: 0, color: '#0a0a0a' }}>
        {GRIDS[p.grid].map((row, r) => (
          <Row key={r} w="fill" h={(H - 34 - (GRIDS[p.grid].length - 1) * 10) * HIGH[p.grid][r] / tall} gap={screen.narrow ? 7 : 10} align="stretch">
            {row.map(w => { i++; const me = i, x = panels[me], mine = me === k; return (
              <Col key={me} grow={w} h="fill" clip bg={mine ? 'raised' : '#eef7fa'} border="line" borderW={mine ? 4 : 2} pad={screen.narrow ? 6 : 9} gap={5} justify="between" onPress={() => setAt(me)} label={`Panel ${me + 1}`} motion="smooth">
                <Col w="fill" gap={5}>{!!x.cap && <Col bg="text" pad={[7, 3]} w="hug"><Text size={13} color="surface" weight={600} lines={2}>{x.cap}</Text></Col>}
                  <Text size={screen.narrow ? 13 : 15} leading={1.2} lines={n > 6 ? 4 : 5} color="muted" weight={500}>{x.see || `Panel ${me + 1}`}</Text></Col>
                {!!x.say && <Col bg="surface" border="line" borderW={2} radius={16} pad={[10, 5]} w="hug"><Text size={screen.narrow ? 14 : 16} weight={700} leading={1.1} lines={3} align="center">{x.say}</Text></Col>}
              </Col>) })}
          </Row>))}
      </Col>}
      <Col grow={!screen.narrow} w={screen.narrow ? 'fill' : undefined} maxW={480} gap={16}>
        <Row w="fill" gap={8}><Text grow font="display" size={screen.narrow ? 34 : 56} leading={1} upper>{p ? `Page ${p.no}` : 'No pages'}</Text><Button icon="copy" bg="surface" label="Copy the whole script" onPress={() => app.copy(script())} /><Button kind="primary" icon="plus" onPress={add}>Page</Button></Row>
        <Row w="fill" gap={6} wrap>{pages.map(q => <Col key={q.id} w={38} h={50} bg={q.id === p?.id ? 'raised' : 'surface'} border="line" borderW={2} pad={4} gap={3} onPress={() => { setOpen(q.id); setAt(0) }} label={`Page ${q.no}`}>{GRIDS[q.grid].map((row, r) => <Row key={r} w="fill" h={Math.floor(36 / GRIDS[q.grid].length)} gap={2} align="stretch">{row.map((w, j) => <Col key={j} grow={w} bg="line" h="fill" />)}</Row>)}</Col>)}</Row>
        {it && <Col w="fill" bg="surface" border="line" borderW={3} pad={16} gap={12}>
          <Row w="fill" gap={8}><Text grow size={22} weight={700}>Panel {k + 1} of {n}</Text><Button kind="quiet" icon="arrow-left" label="Panel before" onPress={() => step(-1)} /><Button kind="quiet" icon="arrow-right" label="Next panel" onPress={() => step(1)} /></Row>
          <Input lines={3} label="What we see" placeholder="What we see" value={it.see} onChange={see => set({ see })} />
          <Row w="fill" gap={8} align="start"><Input w={110} label="Who speaks" placeholder="Who" value={it.who} onChange={who => set({ who })} /><Input grow lines={2} label="Balloon" placeholder="Balloon" value={it.say} onChange={say => set({ say })} /></Row>
          <Input label="Caption" placeholder="Caption" value={it.cap} onChange={cap => set({ cap })} />
          <Text size={16} weight={600} color={over ? 'accent' : 'muted'}>{over ? `${count(it.say)} words in the balloon. It will cover the drawing.` : `${words} words on this page${words > 180 ? ', which is too many' : ''}`}</Text>
          <Row w="fill" gap={8} wrap><Button onPress={() => pages.put(p.id, { grid: (p.grid + 1) % GRIDS.length })} icon="layout">Another layout</Button><Space /><Button kind="quiet" icon="trash" onPress={() => { pages.filter(q => q.no > p.no).forEach(q => pages.put(q.id, { no: q.no - 1 })); pages.remove(p.id); setOpen(null) }}>Remove page</Button></Row>
        </Col>}
      </Col>
    </Side>
  )
}
