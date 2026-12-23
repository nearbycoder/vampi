export const page = { title: 'Sling angle', icon: 'alert', about: 'Flat slings pull harder: what each leg carries', style: {
  dark: true, colors: { bg: '#12395c', surface: '#0d2c48', raised: '#1c4a73', line: '#3d6a93', text: '#ffffff', muted: '#b4cbe0', accent: '#ffcf24', onAccent: '#12263a', good: '#8fd6a0', bad: '#ff8d74' },
  fonts: { body: 'grotesk', title: 'condensed' }, radius: { control: 4, card: 6 } } }
// Grade 8 chain, one leg hanging straight: tonnes, after EN 818-4.
const CHAIN = [[6, 1.12], [7, 1.5], [8, 2], [10, 3.15], [13, 5.3], [16, 8], [20, 12.5]]
// What the tag of a set allows, as many times one leg: up to 45° from upright, and from there to 60°.
const BAND = { 1: [1, 1], 2: [1.4, 1], 4: [2.1, 1.5] }
const LOADS = [['Steel beam', 1.4], ['Pack of blocks', 1.9], ['Water tank, full', 3.2], ['Site cabin', 4.5]]

export default function SlingAngle() {
  const n = screen.narrow, [t, setT] = useSaved('load', 1.9),
    [legs, setLegs] = useSaved('legs', 2),
    [b, setB] = useSaved('angle', 45),
    [chain, setChain] = useSaved('chain', 8)
  const rad = b * Math.PI / 180, bear = legs === 4 ? 3 : legs, tilt = legs === 1 ? 0 : b,
    pull = t / (bear * Math.cos(legs === 1 ? 0 : rad)),
    it = CHAIN.find(c => c[0] === chain) ?? CHAIN[2], band = BAND[legs][tilt > 45 ? 1 : 0], tag = it[1] * band, use = t / tag, flat = tilt > 60, ok = use <= 1.0001 && !flat, need = CHAIN.find(c => c[1] * band >= t)
  const W = n ? screen.width : Math.round(screen.width * .6), H = n ? 420 : screen.height,
    cx = W / 2,
    half = W * (n ? .33 : .3),
    ground = H - (n ? 34 : 60), box = n ? 74 : 120, top = ground - 40 - box, rise = Math.min(half / Math.tan(Math.max(.2, rad)), top - 60),
    wide = Math.min(half, rise * Math.tan(rad)), hy = top - rise, ink = ok ? 'accent' : 'bad', thick = Math.max(4, chain * (n ? .5 : .75))
  const drag = e => { const h = top - e.y; setB(Math.max(15, Math.min(75, Math.round(Math.atan2(half, Math.max(20, h)) * 180 / Math.PI)))) }
  const Leg = ({ x, faint }) => <><Line x1={cx} y1={hy} x2={x} y2={top} stroke={ink} strokeW={thick} opacity={faint ? .45 : 1} />
    <Line x1={cx} y1={hy} x2={x} y2={top} stroke="bg" strokeW={thick * .35} dash={[thick * .6, thick * 1.3]} opacity={faint ? .45 : 1} /></>
  return (
    <Row w="fill" minH={screen.height} wrap={n} align="stretch">
      <Draw w={W} h={H} label="The lift. Drag the hook up or down" cursor="grab" onDrag={drag} onPress={drag} bg="#2a5f8f">
        <Rect x={0} y={ground} w={W} h={H - ground} fill="surface" />
        <Line x1={cx} y1={0} x2={cx} y2={hy - 34} stroke="text" strokeW={3} /><Rect x={cx - 15} y={hy - 62} w={30} h={34} r={4} fill="accent" />
          <Path d={`M${cx} ${hy - 28}v10a14 14 0 1 1 -13 19`} stroke="text" strokeW={6} />
        {legs !== 1 && <><Path d={`M${cx} ${hy}V${top}`} stroke="text" strokeW={1.5} dash={[5, 6]} />
          <Arc cx={cx} cy={hy} r={n ? 44 : 64} from={90 - tilt} to={90} stroke="text" strokeW={2} /></>}
        {legs === 1 ? <Leg x={cx} /> : <>{legs === 4 && [-.45, .45].map(s => <Leg key={s} x={cx + s * wide} faint />)}<Leg x={cx - wide} />
          <Leg x={cx + wide} /></>}
        <Rect x={cx - half - 14} y={top} w={(half + 14) * 2} h={box} fill="#dfe6ec" />
          <Path d={Array.from({ length: 5 }, (_, i) => `M${cx - half - 14} ${top + box * (i + 1) / 6}h${(half + 14) * 2}`).join('')} stroke="#a9bac8" strokeW={2} />
          <Rect x={cx - half - 14} y={top} w={(half + 14) * 2} h={7} fill="#8197aa" />
        <Rect x={cx - (n ? 46 : 70)} y={top + box / 2 - (n ? 17 : 27)} w={n ? 92 : 140} h={n ? 34 : 54} fill="#dfe6ec" />
          <Label x={cx} y={top + box / 2 + 1} anchor="center" base="middle" font="title" weight={700} size={n ? 28 : 46} color="#12263a">{`${t.toFixed(1)} t`}</Label>
        {legs !== 1 && <Label x={cx - (n ? 14 : 20)} y={hy + (n ? 64 : 92)} anchor="end" size={n ? 22 : 32} weight={700} font="title">{`${b}°`}</Label>}
        <Label x={cx + wide * .62 + 16} y={hy + (legs === 1 ? rise * .5 : rise * .55)} size={n ? 20 : 28} weight={700} font="title" color={ink}>{`${pull.toFixed(2)} t`}</Label>
      </Draw>
      <Col grow minW={n ? screen.width : 0} pad={n ? [18, 22] : [40, 40]} gap={n ? 18 : 24}>
        <Col gap={8}><Text font="title" weight={700} size={n ? 46 : 66} leading={.95} color={ok ? 'text' : 'bad'}>{flat ? 'Too flat. Do not lift.' : ok ? 'The chain can take it' : 'The chain is too small'}</Text>
          <Text size={17} leading={1.45} color="muted">{legs === 1 ? 'One leg carries everything.' : `Each leg carries ${pull.toFixed(2)} t, ${Math.round((1 / Math.cos(rad) - 1) * 100)}% more than if it hung straight down.`}{legs === 4 ? ' Four legs never share evenly, so only three are counted.' : ''}</Text></Col>
        <Col gap={6}><Draw w="fill" h={26}>{({ w }) => <><Rect x={0} y={0} w={w} h={26} fill="surface" />
          <Rect x={0} y={0} w={w * Math.min(1, use / 1.5)} h={26} fill={ink} />
          <Line x1={w / 1.5} y1={0} x2={w / 1.5} y2={26} stroke="text" strokeW={3} /></>}</Draw>
            <Row w="fill"><Text grow color="muted">{Math.round(use * 100)}% of what the tag allows{legs === 1 ? '' : tilt > 45 ? ', 45 to 60°' : ', up to 45°'}</Text>
          <Text weight={600}>{tag.toFixed(2)} t</Text></Row></Col>
        <Row w="fill" gap={12}><Text w={54}>Load</Text><Slider label="Load in tonnes" value={t} min={.2} max={12} step={.1} onChange={setT} />
          <Text w={44} align="end" weight={600}>{t.toFixed(1)} t</Text></Row>
        <Row w="fill" gap={8} wrap>{LOADS.map(([l, v]) => <Button key={l} size="sm" kind="outline" onPress={() => setT(v)}>{l}</Button>)}</Row>
        <Row w="fill" gap={12}><Text grow>Legs</Text>
          <Choice value={legs} options={[1, 2, 4].map(v => ({ value: v, label: String(v) }))} onChange={setLegs} /></Row>
        <Row w="fill" gap={4} align="end">{CHAIN.map(([d, w]) => <Col key={d} grow align="center" gap={6} pad={[4, 8]} radius={4} bg={d === chain ? 'raised' : undefined} onPress={() => setChain(d)} label={`Chain ${d} mm`}><Col w={d * 1.5} h={d * 1.5} radius={d} border={w * band >= t ? 'accent' : 'line'} borderW={Math.max(2, d * .3)} />
          <Text weight={600} color={w * band >= t ? 'text' : 'muted'}>{d}</Text></Col>)}</Row>
        <Text color="muted" leading={1.5}>{!ok && !flat ? (need ? `Take chain of ${need[0]} mm or more. ` : 'No chain here will do. ') : 'Chain size in millimetres, grade 8. '}Best is 45° or less from upright; past 60° nobody should lift. A rule of thumb: the tag on the sling and a trained slinger decide.</Text>
      </Col>
    </Row>
  )
}
