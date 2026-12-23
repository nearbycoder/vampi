export const page = { title: 'Case binding', icon: 'book',
  about: 'Boards, spine and cloth for a hardback, laid flat', style: {
  dark: false, colors: { bg: '#f1ece4', surface: '#fbf8f3', raised: '#e2dace', line: '#c4b8a6',
    text: '#231c17', muted: '#6e6256', accent: '#b0472f', onAccent: '#fff8f1' },
  fonts: { body: 'serif', title: 'didone' }, radius: { control: 2, card: 2 }, sizes: { sm: 14, md: 16, lg: 18 } } }
const CLOTHS = [['Petrol', '#1f4c55', '#f2e3c2'], ['Madder', '#93302a', '#f6dfb8'], ['Moss', '#4c5a34', '#f3e8c8'], ['Slate', '#3c4350', '#eadfc8'], ['Straw', '#cba65b', '#2c2114']]
const FORMS = [['A6', 105, 148], ['A5', 148, 210], ['Octavo', 152, 229], ['Square', 200, 200], ['A4', 210, 297]]

export default function CaseBinding() {
  const n = screen.narrow, [title, setTitle] = useSaved('title', 'Notes from the Orchard'),
    [form, setForm] = useSaved('form', 'A5'),
    [pages, setPages] = useSaved('pages', 192), [gsm, setGsm] = useSaved('paper', 100), [board, setBoard] = useSaved('board', 2.5),
    [ink, setInk] = useSaved('cloth', 'Petrol')
  const [, w, h] = FORMS.find(f => f[0] === form) ?? FORMS[1],
    [, cloth, gold] = CLOTHS.find(c => c[0] === ink) ?? CLOTHS[0]
  // Paper of 100 g is about 0.12 mm thick; sewing thread swells the back by a tenth.
  const block = pages / 2 * gsm * .0012 * 1.1, sections = Math.ceil(pages / 16),
    B = { w: w - 4, h: h + 6 },
    spine = Math.max(4, block + board * 2),
    groove = 8, turn = 16, W = 2 * B.w + 2 * groove + spine + 2 * turn, H = B.h + 2 * turn
  const u = Math.min((n ? screen.width - 24 : screen.width - 96) / W, (n ? 330 : screen.height - 250) / H),
    dw = W * u,
    dh = H * u, X = v => v * u,
    back = turn, sp = turn + B.w + groove, front = sp + spine + groove
  const cuts = [['Two boards', `${B.w} × ${B.h}`], ['Spine strip', `${spine.toFixed(1)} × ${B.h}`], ['Cloth', `${Math.round(W)} × ${H}`], ['Endpapers, folded, two', `${w * 2} × ${h}`], ['Mull', `${Math.round(block + 60)} × ${h - 30}`]]
  const list = <Col w="fill" gap={0}>{cuts.map(([a, b]) => <Row key={a} w="fill" minH={n ? 40 : 36} border={n ? 'line' : gold + '/40'} borders="b"><Text grow size={n ? 16 : 15} color={n ? 'text' : gold}>{a}</Text>
    <Text weight={600} size={n ? 17 : 16} color={n ? 'text' : gold}>{b}</Text></Row>)}</Col>
  return (
    <Col w="fill" minH={screen.height} align="center" justify="center" gap={n ? 20 : 30} pad={n ? [12, 18] : [48, 28]}>
      <Stack w={dw} h={dh}>
        <Draw x={0} y={0} w={dw} h={dh} label="The case from outside: back, spine and front">
          <Poly closed points={[[X(turn + 6), 0], [dw - X(turn + 6), 0], [dw, X(turn + 6)], [dw, dh - X(turn + 6)], [dw - X(turn + 6), dh], [X(turn + 6), dh], [0, dh - X(turn + 6)], [0, X(turn + 6)]]} fill={cloth} />
          <Path d={Array.from({ length: Math.floor(dw / 5) }, (_, i) => `M${i * 5 + 3} 0V${dh}`).join('') + Array.from({ length: Math.floor(dh / 5) }, (_, i) => `M0 ${i * 5 + 3}H${dw}`).join('')} stroke="#000000" strokeW={.6} opacity={.13} />
          <Path d={[[0, 0, 1, 1], [dw, 0, -1, 1], [0, dh, 1, -1], [dw, dh, -1, -1]].map(([x, y, a, b]) => `M${x} ${y}h${a * X(turn + 6)}L${x} ${y + b * X(turn + 6)}Z`).join('')} fill="bg" stroke="bg" />
          {[[back, B.w], [sp, spine], [front, B.w]].map(([x, q]) => <Fragment key={x}><Rect x={X(x)} y={X(turn)} w={X(q)} h={X(B.h)} fill="#ffffff" opacity={.06} />
            <Rect x={X(x)} y={X(turn)} w={X(q)} h={X(B.h)} stroke={gold} strokeW={1.2} dash={[5, 5]} opacity={.7} /></Fragment>)}
          {n ? null : <><Rect x={X(front) + 16} y={X(turn) + 16} w={X(B.w) - 32} h={X(B.h) - 32} stroke={gold} strokeW={2} />
            <Rect x={X(front) + 22} y={X(turn) + 22} w={X(B.w) - 44} h={X(B.h) - 44} stroke={gold} strokeW={.8} /></>}
          <Path d={[.16, .3, .7, .84].map(k => `M${X(sp) + 2} ${X(turn + B.h * k)}h${Math.max(1, X(spine) - 4)}`).join('')} stroke={gold} strokeW={2} />
          {n && <><Label x={X(back + B.w / 2)} y={dh / 2} anchor="center" size={15} color={gold}>{`${B.w} × ${B.h}`}</Label></>}
        </Draw>
        {!n && <Col x={X(back) + 26} y={X(turn) + 26} w={X(B.w) - 52} h={X(B.h) - 52} justify="between"><Text italic color={gold} size={17}>To cut, in millimetres</Text>{list}<Text color={gold} size={14} leading={1.45}>Grain runs head to tail in everything. Leave {groove} mm either side of the spine for the hinge.</Text></Col>}
        <Col x={X(front) + (n ? 8 : 34)} y={X(turn) + (n ? 8 : 40)} w={X(B.w) - (n ? 16 : 68)} h={X(B.h) - (n ? 16 : 80)} align="center" justify="center"><Text font="didone" weight={700} size={Math.max(16, X(B.w) / Math.max(6.4, Math.max(...title.split(' ').map(s => s.length)) * .82))} align="center" leading={1.1} color={gold}>{title || 'Untitled'}</Text></Col>
      </Stack>
      {n && <Col w="fill" gap={6}>{list}<Text color="muted" size={14}>All in millimetres. Grain runs head to tail; leave {groove} mm each side of the spine for the hinge.</Text></Col>}
      <Row w="fill" wrap={n} gap={n ? 18 : 40} align="start">
        <Col grow minW={280} gap={12}><Input label="Title" value={title} onChange={t => setTitle(t.slice(0, 40))} />
          <Row w="fill" gap={8}>{CLOTHS.map(([k, c]) => <Col key={k} grow h={34} bg={c} border={k === ink ? 'text' : c} borderW={3} onPress={() => setInk(k)} label={`${k} cloth`} />)}</Row></Col>
        <Col grow minW={280} gap={12}><Choice wide value={form} options={FORMS.map(f => f[0])} onChange={setForm} />
          <Row w="fill" gap={10}><Text w={104}>{pages} pages</Text>
          <Slider label="Pages" value={pages} min={32} max={640} step={16} onChange={setPages} /></Row></Col>
        <Col w={n ? 'fill' : 300} minW={280} gap={12}><Row w="fill"><Text grow>Paper, g/m²</Text>
          <Stepper value={gsm} min={60} max={170} step={10} onChange={setGsm} /></Row>
          <Row w="fill"><Text grow>Board, mm</Text>
            <Stepper value={board} min={1.5} max={3.5} step={.5} onChange={setBoard} /></Row>
          <Text color="muted" size={14}>{sections} sections of 16 pages, a back {block.toFixed(1)} mm thick.</Text></Col>
      </Row>
    </Col>
  )
}
