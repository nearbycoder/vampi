export const page = { title: 'Type ladder', icon: 'ruler', about: 'One size and one ratio make every other', style: {
  dark: false, colors: { bg: '#fffefb', surface: '#fffefb', raised: '#f1eee6', line: '#ddd8cc', text: '#17150f', muted: '#716b5e', accent: '#e4572e', onAccent: '#fffefb' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 4, card: 0 } } }

const RATIOS = [[1.067, 'Minor second'], [1.125, 'Major second'], [1.2, 'Minor third'], [1.25, 'Major third'], [1.333, 'Perfect fourth'], [1.414, 'Tritone'], [1.5, 'Perfect fifth'], [1.618, 'Golden section']]
const FACES = ['serif', 'sans', 'grotesk', 'geo', 'didone', 'slab', 'condensed', 'mono', 'type']
const ROLES = { '-2': 'Note', '-1': 'Small', 0: 'Text', 1: 'Lead', 2: 'Heading 4', 3: 'Heading 3', 4: 'Heading 2', 5: 'Heading 1', 6: 'Display' }

export default function TypeLadder() {
  const [base, setBase] = useSaved('base', 17)
  const [ratio, setRatio] = useSaved('ratio', 1.333)
  const [face, setFace] = useSaved('face', 'serif')
  const [words, setWords] = useSaved('words', 'Harbour lights at dusk')
  const [grid, setGrid] = useSaved('grid', 4)
  const [mark, setMark] = useState(null)
  const slim = screen.narrow
  const steps = [6, 5, 4, 3, 2, 1, 0, -1, -2].map(n => { const px = base * Math.pow(ratio, n), lead = n > 2 ? 1.1 : n > 0 ? 1.25 : 1.5; return { n, px, line: Math.max(grid, Math.ceil(px * lead / grid) * grid) } })
  const css = steps.toReversed().map(s => `--step-${s.n}: ${(s.px / 16).toFixed(3)}rem; /* ${ROLES[s.n]}, line ${s.line}px */`).join('\n')
  const ruler = (
    <Draw w="fill" h={64} label="Ratio" onPress={e => setRatio(RATIOS[Math.max(0, Math.min(7, Math.floor(e.x / e.w * 8)))][0])} onDrag={e => setRatio(RATIOS[Math.max(0, Math.min(7, Math.floor(e.x / e.w * 8)))][0])} cursor="pointer">
      {({ w }) => <>
        <Path d={Array.from({ length: 41 }, (_, i) => `M${(i + 0.5) * w / 41} 64v${i % 5 === 2 ? -16 : -8}`).join('')} stroke="line" strokeW={1} />
        {RATIOS.map(([r], i) => <Fragment key={r}>{r === ratio && <Rect x={i * w / 8} y={8} w={w / 8} h={34} r={4} fill="accent" />}<Label x={(i + 0.5) * w / 8} y={25} anchor="center" base="middle" size={slim ? 11.5 : 14} weight={600} color={r === ratio ? 'onAccent' : 'text'}>{String(r)}</Label></Fragment>)}
      </>}
    </Draw>
  )
  return (
    <Col w="fill" minH={screen.height} gap={0} pad={slim ? [16, 16] : [44, 28]}>
      <Row w="fill" gap={slim ? 14 : 32} wrap={slim} align="end" pad={[0, 0, 14, 0]}>
        <Row gap={10} align="end"><Text size={slim ? 48 : 64} weight={600} leading={0.9} color="accent">{base}</Text><Col gap={4}><Text size="sm" color="muted">Text size</Text><Stepper value={base} min={10} max={28} onChange={setBase} /></Col></Row>
        <Col grow gap={2} minW={280}><Row w="fill"><Text size="sm" color="muted" grow>Ratio</Text><Text size="sm" weight={600}>{RATIOS.find(r => r[0] === ratio)?.[1] ?? 'Own'}</Text></Row>{ruler}</Col>
      </Row>
      <Row w="fill" gap={12} pad={[0, 8]} border="text" borders="tb" wrap={slim}>
        <Entry grow minW={slim ? 220 : 260} value={words} label="Words to set" placeholder="Words to set" onChange={setWords} />
        <Select label="Typeface" value={face} options={FACES} onChange={setFace} />
        <Row gap={8}><Text size="sm" color="muted">Line grid</Text><Choice size="sm" value={grid} options={[2, 4, 8]} onChange={setGrid} /></Row>
        <Button kind="primary" icon="copy" onPress={() => { app.copy(css); app.notify('The scale is copied as variables') }}>Copy</Button>
      </Row>
      <Col w="fill" gap={0} grow justify="between" pad={[0, slim ? 6 : 10, 0, 0]}>
        {steps.map(s => (
          <Row key={s.n} w="fill" gap={slim ? 12 : 24} align="end" pad={[0, slim ? 4 : 3]} border="line" borders="b" bg={mark === s.n ? 'raised' : undefined} label={ROLES[s.n]} onPress={() => setMark(mark === s.n ? null : s.n)}>
            <Col w={slim ? 62 : 84} gap={0} pad={[0, 0, 3, 0]}><Text size="sm" weight={600} color={s.n === 0 ? 'accent' : 'text'} lines={1}>{ROLES[s.n]}</Text><Text size="xs" color="muted" lines={1}>{mark === s.n ? `${(s.px / 16).toFixed(3)} rem` : `${s.px.toFixed(1)} / ${s.line}`}</Text></Col>
            <Text grow lines={1} font={face} size={Math.max(4, Math.round(s.px * 10) / 10)} leading={Math.max(1.05, s.line / s.px)} weight={s.n > 2 ? 600 : 400} track={s.n > 3 ? -s.px * 0.02 : 0}>{(slim && s.n > 2 ? words.split(' ')[0] : words) || 'Harbour'}</Text>
          </Row>
        ))}
      </Col>
    </Col>
  )
}
