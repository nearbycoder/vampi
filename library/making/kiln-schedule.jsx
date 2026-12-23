export const page = { title: 'Kiln schedule', icon: 'flame', about: 'A firing as a curve, in the colour of its heat', style: {
  dark: true, colors: { bg: '#170d0a', surface: '#241511', raised: '#33201a', line: '#5a3a2d', text: '#fff1e2', muted: '#cfa990', accent: '#ff9a3d', onAccent: '#2a0f00', bad: '#ff8c78' },
  fonts: { body: 'mono', title: 'grotesk' }, radius: { control: 4, card: 6 } } }
const seg = (up, to, hold) => ({ up, to, hold })
export const samples = { './firings': [
  { name: 'Bisque, cone 04', legs: [seg(60, 110, 60), seg(100, 600, 0), seg(150, 960, 0), seg(60, 1063, 10)] },
  { name: 'Stoneware, cone 6', legs: [seg(100, 120, 20), seg(150, 600, 0), seg(180, 1120, 0), seg(60, 1222, 10)] },
  { name: 'Lustre, cone 018', legs: [seg(80, 400, 0), seg(120, 715, 10)] }] }
// Orton cones, large, on a rise of 60 °C an hour.
const CONES = [['022', 586], ['018', 715], ['06', 998], ['05', 1031], ['04', 1063], ['03', 1086], ['02', 1102], ['1', 1137], ['3', 1152], ['4', 1162], ['5', 1186], ['6', 1222], ['7', 1239], ['8', 1249], ['9', 1260], ['10', 1285]]
const HEAT = [[20, [30, 18, 15]], [480, [48, 16, 12]], [650, [104, 20, 12]], [800, [165, 38, 14]], [950, [214, 74, 20]], [1100, [243, 128, 38]], [1230, [252, 184, 84]], [1320, [255, 226, 160]]]
const glow = t => { const i = Math.max(1, HEAT.findIndex(h => h[0] >= t)), k = i < 1 ? HEAT.length - 1 : i, [a, p] = HEAT[k - 1], [b, q] = HEAT[k], f = Math.max(0, Math.min(1, (t - a) / (b - a))); return '#' + p.map((v, j) => Math.round(v + (q[j] - v) * f).toString(16).padStart(2, '0')).join('') }
const hm = h => `${Math.floor(h)} h ${String(Math.round(h % 1 * 60) % 60).padStart(2, '0')}`

export default function KilnSchedule() {
  const n = screen.narrow, firings = useRecords('./firings'),
    [on, setOn] = useSaved('firing', 's2'),
    [at, setAt] = useState(null),
    [start, setStart] = useSaved('start', 20), f = firings.get(on) ?? firings[0]
  if (!f) return <Col w="fill" minH={screen.height} justify="center"><Empty icon="flame" title="No firings" action={<Button kind="primary" onPress={() => setOn(firings.add({ name: 'New firing', legs: [seg(100, 600, 0), seg(120, 1063, 10)] }))}>Write one</Button>}>A firing is a few rises, each with a speed, a top and a soak.</Empty></Col>
  const pts = [[0, 20]]; f.legs.forEach(l => { const [h, t] = pts.at(-1), a = h + Math.abs(l.to - t) / Math.max(10, l.up); pts.push([a, l.to]); if (l.hold) pts.push([a + l.hold / 60, l.to]) })
  // Left alone, a brick kiln falls quickly at first and then ever more slowly.
  const off = pts.at(-1)[0], top = Math.max(...f.legs.map(l => l.to)), end = pts.at(-1)[1],
    cool = 7 * Math.log(Math.max(1.01, (end - 20) / 80)),
    all = off + cool,
    read = h => { if (h > off) return 20 + (end - 20) * Math.exp(-(h - off) / 7); const i = Math.max(1, pts.findIndex(p => p[0] >= h)), [a, s] = pts[i - 1], [b, t] = pts[i]; return s + (t - s) * (b > a ? (h - a) / (b - a) : 1) }
  const when = Math.min(all, at ?? off), now_ = read(when), last = f.legs.at(-1),
    cone = [...CONES].reverse().find(c => c[1] <= top + 4),
    light = now_ > 1040, put = (i, x) => firings.put(f.id, { legs: f.legs.map((l, j) => (j === i ? { ...l, ...x } : l)) }), H = n ? 300 : 400
  const clock = h => { const t = (start + h) % 24, d = Math.floor((start + h) / 24); return `${String(Math.floor(t)).padStart(2, '0')}:${String(Math.floor(t % 1 * 60)).padStart(2, '0')}${d ? `, ${d === 1 ? 'next day' : `day ${d + 1}`}` : ''}` }
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Stack w="fill" h={H}>
        <Draw x={0} y={0} w={screen.width} h={H} bg={glow(now_)} label="The firing. Drag along it" cursor="grab" onDrag={e => setAt(Math.max(0, Math.min(all, e.x / e.w * all)))} onPress={e => setAt(Math.max(0, Math.min(all, e.x / e.w * all)))}>
          {({ w, h }) => { const X = v => v / all * w, Y = t => h - 16 - t / 1340 * (h - (n ? 100 : 60)), ink = light ? '#2a0f00' : '#fff1e2', tail = Array.from({ length: 24 }, (_, i) => { const v = off + cool * i / 23; return [X(v), Y(read(v))] }); return <>
            {[[573, 'quartz turns'], [100, 'water leaves']].map(([t, l]) => <Fragment key={t}><Line x1={0} y1={Y(t)} x2={w} y2={Y(t)} stroke={ink} strokeW={1} dash={[2, 6]} opacity={.6} />
              <Label x={t > 300 ? w - 12 : w * .6} y={Y(t) - (t > 300 ? 6 : 5)} anchor="end" size={12} color={ink}>{`${t}° ${l}`}</Label></Fragment>)}
            <Poly points={[...pts.map(([a, t]) => [X(a), Y(t)]), ...tail]} stroke={ink} strokeW={4} /><Line x1={X(when)} y1={0} x2={X(when)} y2={h} stroke={ink} strokeW={1} />
              <Circle cx={X(when)} cy={Y(now_)} r={11} fill={ink} /></> }}
        </Draw>
        <Col x={n ? screen.width * .48 : screen.width * .52} y={n ? 14 : 34} gap={0} w={n ? 190 : 520}><Text font="grotesk" weight={700} size={n ? 64 : 116} leading={.92} track={-4} color={light ? '#2a0f00' : '#fff1e2'}>{Math.round(now_)}°</Text>
          <Text size={n ? 14 : 17} color={light ? '#2a0f00' : '#fff1e2'}>at {clock(when)}</Text></Col>
      </Stack>
      <Row w="fill" wrap={n} align="start" gap={n ? 24 : 56} pad={n ? [16, 22] : [48, 32]}>
        <Col w={n ? 'fill' : 290} minW={260} gap={0}>{firings.map(x => <Row key={x.id} w="fill" minH={44} gap={8} border="line" borders="b" onPress={() => { setOn(x.id); setAt(null) }} label={x.name}><Col w={8} h={8} radius={4} bg={x.id === f.id ? 'accent' : 'line'} />
          <Text grow lines={1} color={x.id === f.id ? 'text' : 'muted'}>{x.name}</Text></Row>)}
          <Row pad={[0, 12]} gap={8}><Button icon="copy" onPress={() => setOn(firings.add({ name: `${f.name}, again`, legs: f.legs }))}>Copy it</Button>
            <Button kind="quiet" icon="trash" label="Remove this firing" onPress={() => firings.remove(f.id)} /></Row></Col>
        <Col grow minW={280} gap={0}>
          <Entry label="Name of the firing" value={f.name} onChange={name => firings.put(f.id, { name })} size={20} font="grotesk" weight={700} h={40} />
          <Row w="fill" pad={[0, 6]} border="line" borders="b">{['Rise, °/h', 'To, °C', 'Soak, min', ''].map((l, i) => <Text key={i} size={12} color="muted" w={i === 3 ? 28 : undefined} grow={i < 3}>{l}</Text>)}</Row>
          {f.legs.map((l, i) => <Row key={i} w="fill" h={n ? 50 : 46} border="line" borders="b">{[['up', 10, 400, 10], ['to', 40, 1320, n ? 10 : 1], ['hold', 0, 240, 5]].map(([k, a, b, s]) => <Row key={k} grow gap={n ? 0 : 6}>{!n && <Icon name="minus" size={16} color="muted" label={`${k} less`} onPress={() => put(i, { [k]: Math.max(a, l[k] - s) })} />}<Entry label={`Step ${i + 1}, ${k}`} w={64} h={38} align={n ? 'start' : 'center'} size={17} value={String(l[k])} onChange={v => put(i, { [k]: Math.max(0, Math.min(b, Number(v) || 0)) })} />{!n && <Icon name="plus" size={16} color="muted" label={`${k} more`} onPress={() => put(i, { [k]: Math.min(b, l[k] + s) })} />}</Row>)}
            <Icon name="close" size={15} color="muted" label={`Remove step ${i + 1}`} onPress={() => f.legs.length > 1 && firings.put(f.id, { legs: f.legs.filter((_, j) => j !== i) })} /></Row>)}
          <Row pad={[0, 12]}><Button icon="plus" onPress={() => firings.put(f.id, { legs: [...f.legs, seg(60, Math.min(1300, last.to + 60), 0)] })}>Another step</Button></Row>
        </Col>
        <Col w={n ? 'fill' : 270} minW={260} gap={12}>
          {[['Switch on', <Stepper key="s" value={start} max={23} onChange={setStart} />], ['Kiln off', `${clock(off)}`], ['Firing', hm(off)], ['Safe to open, about', clock(all)], ['Reaches cone', cone ? cone[0] : 'none']].map(([a, b]) => <Row key={a} w="fill" minH={28} gap={10}><Text grow color="muted">{a}</Text>{typeof b === 'string' ? <Text weight={700} align="end">{b}</Text> : b}</Row>)}
          <Text size={13} color={last.up > 80 && top > 900 ? 'bad' : 'muted'} leading={1.55}>{last.up > 80 && top > 900 ? 'Cones are read on a rise of 60° an hour at the end. Yours is faster, so the cone bends later.' : 'Cone read at 60° an hour. Trust a witness cone, not the dial, and open below 100°.'}</Text>
        </Col>
      </Row>
    </Col>
  )
}
