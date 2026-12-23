export const page = { title: 'Our stairwell', icon: 'building', about: 'The house from the street: who lives where, who is away and who has the key', style: {
  dark: false, colors: { bg: '#cfe4ea', surface: '#f3fafb', raised: '#b9d5dd', line: '#8fb3bd', text: '#16323a', muted: '#456670', accent: '#1e5a52', onAccent: '#ffffff', bad: '#a5321f' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 8, card: 10 }, sizes: { md: 16, sm: 14 } } }
const F = (names, away, key, note, parcel) => ({ names, away: away ? today(away) : '', key, note, parcel: parcel ?? 0 })
export const samples = { './flats': [F('Okonjo and Reuter', 0, 'Vilma, 3', 'Twins. No drilling before three.'), F('Matsuda', 9, 'Reuter, 1', 'Water the fern on Sundays', 2), F('Vilma Saarinen', 0, '', 'Has the ladder and the drill'), F('Família Teixeira', 0, 'Matsuda, 2', ''), F('Dr Banerjee', 0, '', 'Sleeps by day after night duty'), F('Anouk and Pim', 23, 'Teixeira, 4', 'Post into the blue box', 1), F('Hassan Mirza', 0, 'Banerjee, 5', 'Chair of the house meeting'), F('Lotte Brandt', 0, 'Mirza, 7', 'Ninety-one. Ring twice.'), F('', 0, '', 'Empty since autumn'), F('Kowalczyk', 0, '', ''), F('Ferreira-Smith', 4, 'Kowalczyk, 10', 'Cat Otis eats at eight'), F('Yusuf and Mara', 0, '', 'Sings. Good.')].map((x, at) => ({ ...x, at })) }
const DOWN = '#1e5a52', WALL = '#e58d6c', TRIM = '#fbead9', long = d => { const [, m, k] = d.split('-').map(Number); return `${k} ${'January February March April May June July August September October November December'.split(' ')[m - 1] ?? ''}` }

export default function Stairwell() {
  const flats = useRecords('./flats', { sort: 'at' }), small = screen.narrow
  const [on, setOn] = useState('s2')
  const [q, setQ] = useState('')
  const f = flats.get(on) ?? flats[0], gone = x => /^\d{4}-\d\d-\d\d$/.test(x.away) && x.away > today(), lived = flats.filter(x => x.names), out = lived.filter(gone), hit = x => q.trim() && Object.values(x).join(' ').toLowerCase().includes(q.trim().toLowerCase())
  const W = small ? screen.width - 24 : Math.min(620, screen.width - 470), rows = Math.max(1, Math.ceil(flats.length / 3)), H = small ? 560 : screen.height - 50, roof = small ? 30 : 46, ground = small ? 92 : 118, fh = (H - roof - ground) / rows, cw = (W - 24) / 3, ww = cw * .23, wh = fh * .56
  const put = (k, v) => flats.put(f.id, { [k]: v })
  const pane = (x, y, flat, i, n) => { const shut = !flat.names || gone(flat), s = ww * .34, warm = (i * 7 + n * 3) % 5; return <Fragment key={`${i} ${n}`}>
    <Rect x={x - 3} y={y - 3} w={ww + 6} h={wh + 6} fill={TRIM} /><Rect x={x} y={y} w={ww} h={wh} fill={shut ? '#8d5a47' : warm < 2 ? '#f9d98b' : '#24434c'} />
    {shut ? <>{flat.names ? <><Rect x={x} y={y} w={ww / 2 - .7} h={wh} fill={DOWN} /><Rect x={x + ww / 2 + .7} y={y} w={ww / 2 - .7} h={wh} fill={DOWN} />{[.2, .4, .6, .8].map(k => <Line key={k} x1={x + 3} y1={y + wh * k} x2={x + ww - 3} y2={y + wh * k} stroke="#164740" strokeW={1.5} />)}</> : <Path d={`M${x} ${y}L${x + ww} ${y + wh}M${x + ww} ${y}L${x} ${y + wh}`} stroke={TRIM} strokeW={2} opacity={.6} />}</>
      : <><Path d={`M${x} ${y}H${x + ww}Q${x + ww * .8} ${y + wh * .5} ${x + ww * .94} ${y + wh}H${x + ww}V${y}M${x} ${y}Q${x + ww * .2} ${y + wh * .5} ${x + ww * .06} ${y + wh}H${x}Z`} fill={['#ffffff', '#f4cfc0', '#dcebe6'][i % 3]} /><Line x1={x + ww / 2} y1={y} x2={x + ww / 2} y2={y + wh} stroke={TRIM} strokeW={2} /><Line x1={x} y1={y + wh * .38} x2={x + ww} y2={y + wh * .38} stroke={TRIM} strokeW={2} />
        <Rect x={x - s - 3} y={y - 2} w={s} h={wh + 4} fill={DOWN} /><Rect x={x + ww + 3} y={y - 2} w={s} h={wh + 4} fill={DOWN} />
        {(i + n) % 4 === 0 && <><Rect x={x + 2} y={y + wh - 1} w={ww - 4} h={7} fill="#7c3f2c" />{[.2, .42, .62, .82].map((k, j) => <Circle key={k} cx={x + ww * k} cy={y + wh - 4} r={4} fill={j % 2 ? '#d7263d' : '#ffffff'} />)}</>}</>}
    <Rect x={x - 5} y={y + wh + 3} w={ww + 10} h={4} fill={TRIM} /></Fragment> }
  const house = (
    <Stack w={W} h={H}>
      <Draw w={W} h={H}><Rect x={10} y={roof - 4} w={W - 20} h={H - roof + 4} fill={WALL} /><Path d={`M0 ${roof}L22 6H${W - 22}L${W} ${roof}Z`} fill="#5b3a34" /><Rect x={W * .2} y={0} w={18} h={20} fill="#7c3f2c" /><Rect x={W * .74} y={0} w={18} h={20} fill="#7c3f2c" />
        {flats.map((x, i) => { const cx = 12 + (i % 3) * cw, y = H - ground - (Math.floor(i / 3) + 1) * fh; return <Fragment key={x.id}>{(x === f || hit(x)) && <Rect x={cx + 2} y={y + 3} w={cw - 4} h={fh - 5} r={6} fill={hit(x) ? '#ffe08a' : '#f7c3a8'} />}{pane(cx + cw * .185, y + fh * .15, x, i, 0)}{pane(cx + cw * .585, y + fh * .15, x, i, 1)}</Fragment> })}
        <Rect x={10} y={H - ground} w={W - 20} h={ground} fill="#c96f50" /><Rect x={10} y={H - ground} w={W - 20} h={5} fill={TRIM} />
        <Path d={`M${W / 2 - 32} ${H}V${H - ground + 38}Q${W / 2} ${H - ground + 8} ${W / 2 + 32} ${H - ground + 38}V${H}Z`} fill={TRIM} /><Path d={`M${W / 2 - 26} ${H}V${H - ground + 41}Q${W / 2} ${H - ground + 15} ${W / 2 + 26} ${H - ground + 41}V${H}Z`} fill={DOWN} /><Circle cx={W / 2 + 17} cy={H - 30} r={2.6} fill="#f9d98b" />
        <Rect x={W * .1} y={H - ground + 26} w={W * .24} h={ground - 46} fill={TRIM} /><Rect x={W * .1 + 4} y={H - ground + 30} w={W * .24 - 8} h={ground - 54} fill="#24434c" /><Rect x={W * .66} y={H - ground + 26} w={W * .24} h={ground - 46} fill={TRIM} /><Rect x={W * .66 + 4} y={H - ground + 30} w={W * .24 - 8} h={ground - 54} fill="#f9d98b" />
      </Draw>
      {flats.map((x, i) => <Row key={x.id} x={12 + (i % 3) * cw} y={H - ground - (Math.floor(i / 3) + 1) * fh} w={cw} h={fh} align="end" justify="center" gap={5} pad={[4, 3]} onPress={() => setOn(x.id)} label={`Flat ${i + 1}, ${x.names || 'empty'}`}><Text size={small ? 12 : 14} weight={x === f ? 700 : 600} color="#3a170c" lines={1}>{i + 1}{small ? '' : ` ${x.names.split(' ').at(-1)}`}</Text>{x.parcel > 0 && <Row gap={2}><Icon name="package" size={14} color="#3a170c" /><Text size={12} weight={700} color="#3a170c">{x.parcel}</Text></Row>}</Row>)}
    </Stack>)
  const Frame = small ? Col : Row
  return (
    <Frame w="fill" minH={screen.height} justify="center" align="end" gap={small ? 18 : 56} pad={small ? [12, 14] : [40, 0]}>
      {small && <Text w="fill" size={27} weight={700}>{out.length ? `${out.length} of ${lived.length} are away` : 'Everybody is at home'}</Text>}
      {house}
      <Col w={small ? 'fill' : 350} gap={18} pad={small ? 0 : [0, 0, 44, 0]}>
        {!small && <Text size={38} weight={700} leading={1.1}>{out.length ? `${out.length} of ${lived.length} are away` : 'Everybody is at home'}</Text>}
        <Input w="fill" icon="search" placeholder="A name, a key, a ladder" value={q} onChange={setQ} />
        {f && <Col w="fill" gap={12} pad={18} bg="surface" radius="card">
          <Row w="fill" gap={12}><Text size={38} weight={700} leading={1} color="accent">{flats.indexOf(f) + 1}</Text><Entry grow value={f.names} onChange={v => put('names', v)} label="Names on the bell" placeholder="Nobody lives here" size={20} weight={600} /></Row>
          <Entry w="fill" lines={2} value={f.note} onChange={v => put('note', v)} label="Good to know" placeholder="Good to know" />
          <Field label="Has their key"><Input value={f.key} placeholder="Nobody" onChange={v => put('key', v)} /></Field>
          {gone(f) ? <Row w="fill" gap={8}><Text grow>Away until {long(f.away)}</Text><Button h={small ? 44 : 36} onPress={() => put('away', '')}>Is back</Button></Row> : <Field label="Away until"><Input type="date" value={f.away} onChange={v => put('away', v)} /></Field>}
          <Row w="fill" gap={8}><Text grow>Parcels kept for them</Text><Stepper value={f.parcel} min={0} max={9} onChange={v => put('parcel', v)} /></Row></Col>}
      </Col>
    </Frame>)
}
