export const page = { title: 'Subnet slicer', icon: 'layers', about: 'Cuts a block of addresses until every network fits', style: {
  dark: false, colors: { bg: '#ffffff', surface: '#ffffff', raised: '#f0f0f0', line: '#c9c9c9', text: '#0b0b0b', muted: '#5f5f5f', accent: '#0b0b0b', onAccent: '#ffffff', bad: '#c4006a' },
  fonts: { body: 'grotesk', title: 'black' }, sizes: { xs: 11, sm: 13, md: 15, lg: 18, xl: 24, title: 32, hero: 56 }, radius: { control: 0, card: 0 }, line: 2 } }
const INK = ['#00b7eb', '#ffe600', '#ff5fae', '#9be15d', '#ff9d3c', '#b9a5ff'], num = s => { const p = s.split('.'); return p.length === 4 && p.every(x => /^\d{1,3}$/.test(x) && +x < 256) ? p.reduce((a, x) => a * 256 + +x, 0) : null }, ip = v => [16777216, 65536, 256, 1].map(k => Math.floor(v / k) % 256).join('.')
const read = t => { const m = t.trim().match(/^([\d.]+)\s*\/\s*(\d{1,2})$/), v = m && num(m[1]); return m && v !== null && +m[2] <= 30 && +m[2] >= 4 ? { at: v - v % 2 ** (32 - +m[2]), len: +m[2], moved: v % 2 ** (32 - +m[2]) !== 0 } : null }, room = l => 2 ** (32 - l), hosts = l => l > 30 ? room(l) : room(l) - 2, big = v => v.toLocaleString('en-US')
const cut = s => [{ at: s.at, len: s.len + 1, name: s.name }, { at: s.at + room(s.len + 1), len: s.len + 1, name: '' }], order = l => [...l].sort((a, b) => a.at - b.at)
const FIRST = [{ at: 0, len: 24, name: 'Offices' }, { at: 256, len: 25, name: 'Shop servers' }, { at: 384, len: 26, name: 'Databases' }, { at: 448, len: 27, name: 'Printers' }, { at: 480, len: 27, name: '' }, { at: 512, len: 23, name: '' }]

export default function SubnetSlicer() {
  const n = screen.narrow
  const [text, setText] = useSaved('block', '10.20.0.0/22')
  const [parts, setParts] = useSaved('parts', FIRST) // each counts from the start of the block
  const [at, setAt] = useState(256)
  const [seek, setSeek] = useState('')
  const [name, setName] = useState('')
  const [need, setNeed] = useState('')
  const b = read(text), good = b ?? { at: num('10.20.0.0'), len: parts[0].len }, find = num(seek.trim()), hit = find === null ? null : parts.find(p => find >= good.at + p.at && find < good.at + p.at + room(p.len)), me = hit ?? parts.find(p => p.at === at) ?? parts[0], whole = parts.reduce((a, p) => a + room(p.len), 0)
  const block = v => { setText(v); const x = read(v); if (x && room(x.len) !== whole) { setParts([{ at: 0, len: x.len, name: '' }]); setAt(0) } }
  const split = p => { setParts(order([...parts.filter(x => x !== p), ...cut(p)])); setAt(p.at) }, mate = p => { const r = room(p.len), o = Math.floor(p.at / r) % 2 ? p.at - r : p.at + r; return parts.find(x => x.at === o && x.len === p.len) }
  const join = p => { const m = mate(p), a = Math.min(p.at, m.at); setParts(order([...parts.filter(x => x !== p && x !== m), { at: a, len: p.len - 1, name: p.name || m.name }])); setAt(a) }, put = (p, f) => setParts(parts.map(x => x === p ? { ...x, ...f } : x))
  // The smallest free slice that is large enough is halved until it just fits.
  const len = +need > 0 ? 32 - Math.max(2, Math.ceil(Math.log2(+need + 2))) : 0, free = len ? parts.filter(p => !p.name && p.len <= len).sort((x, y) => y.len - x.len)[0] : null
  const place = () => { if (!free) return; let l = parts.filter(x => x !== free), p = free; while (p.len < len) { const [x, y] = cut(p); l.push(y); p = x } setParts(order([...l, { ...p, name: name.trim() || 'New network' }])); setAt(p.at); setName(''); setNeed('') }
  const ink = p => p.name ? INK[parts.filter(x => x.name).indexOf(p) % 6] : '#ffffff', from = good.at + me.at, used = parts.filter(p => p.name).reduce((a, p) => a + room(p.len), 0), H = n ? 130 : 190, small = parts.some(p => p.len > 28)
  const cidr = p => `${ip(good.at + p.at)}/${p.len}`
  return (
    <Col w="fill" minH={screen.height} pad={n ? [0, 16] : [0, 34]} gap={n ? 20 : 26}>
      <Row w="fill" pad={[n ? 16 : 44, 0]} gap={n ? 8 : 32} align="end" wrap={n}><Entry w={n ? '100%' : 560} label="The whole block" font="black" size={n ? 38 : 62} value={text} onChange={block} color={b ? 'text' : 'bad'} pad={0} /><Col grow gap={2} minW={n ? 340 : 0}><Text weight={600}>{b ? `${big(room(b.len))} addresses, ${Math.round(used / whole * 100)} % given out` : 'Write it like 10.20.0.0/22, from /4 to /30'}</Text><Text color="muted">{b?.moved ? `The block really starts at ${ip(b.at)}.` : 'Press a slice, then cut it or join it with its neighbour.'}</Text></Col></Row>
      <Draw w="fill" h={H} label="Slices of the block" onPress={e => { const v = e.x / e.w * whole; setSeek(''); setAt((parts.find(p => v >= p.at && v < p.at + room(p.len)) ?? parts[0]).at) }}>{({ w, h }) => <>{parts.map(p => { const x = p.at / whole * w, W = room(p.len) / whole * w, on = p === me; return <Fragment key={p.at}><Rect x={x} y={on ? 0 : 16} w={W} h={on ? h : h - 32} fill={ink(p)} />{!p.name && Array.from({ length: Math.min(60, Math.floor(W / 12)) }, (_, i) => <Line key={i} x1={x + i * 12 + 6} x2={x + i * 12 + 6} y1={on ? 0 : 16} y2={on ? h : h - 16} stroke="#dedede" strokeW={1.5} />)}<Rect x={x} y={on ? 0 : 16} w={W} h={on ? h : h - 32} stroke="text" strokeW={on ? 4 : 1.5} />
        {W > 54 && <Label x={x + 12} y={40} size={n ? 13 : 17} weight={700}>{`/${p.len}`}</Label>}{!!p.name && W > p.name.length * (n ? 8 : 9.5) + 20 && <Label x={x + 12} y={h - 40} size={n ? 12 : 15} weight={600}>{p.name}</Label>}</Fragment> })}</>}</Draw>
      <Row w="fill" pad={[n ? 16 : 44, 0]} gap={n ? 24 : 52} align="start" wrap={n}>
        <Col w={n ? '100%' : undefined} grow={!n} gap={0}>{parts.map(p => <Row key={p.at} w="fill" minH={n ? 44 : 38} gap={12} border="line" borders="b" bg={p === me ? 'raised' : undefined} label={cidr(p)} onPress={() => { setSeek(''); setAt(p.at) }}><Col w={14} h={14} bg={ink(p)} border="text" borderW={1.5} /><Text w={n ? 132 : 170} mono size={n ? 13 : 15} weight={600}>{cidr(p)}</Text><Text grow lines={1} color={p.name ? 'text' : 'muted'}>{p.name || 'free'}</Text><Text color="muted">{big(hosts(p.len))}</Text></Row>)}
          <Row w="fill" pad={[0, 14]} gap={8} wrap><Col grow minW={n ? 340 : 150}><Input value={name} onChange={setName} placeholder="A new network" /></Col><Input w={n ? 170 : 130} value={need} onChange={v => setNeed(v.replace(/\D/g, '').slice(0, 9))} onEnter={place} placeholder="machines" /><Button kind="primary" off={!free} onPress={place}>{len ? `Take a /${len}` : 'Take'}</Button></Row>{!!len && !free && <Text color="bad">No free slice is large enough for {big(+need)} machines.</Text>}</Col>
        <Col w={n ? '100%' : 430} gap={16}>
          <Entry w="fill" label="Name of this slice" placeholder="Free. Name it to give it out" size="xl" weight={700} value={me.name} onChange={v => put(me, { name: v })} pad={0} />
          <Col w="fill" gap={6}>{[0, 1].map(r => <Row key={r} w="fill" gap={2}>{Array.from({ length: 16 }, (_, i) => { const k = r * 16 + i, one = Math.floor(from / 2 ** (31 - k)) % 2; return <Col key={k} grow h={26} bg={k < good.len ? '#0b0b0b' : k < me.len ? (me.name ? ink(me) : '#bdbdbd') : 'raised'} align="center" justify="center"><Text size={12} mono weight={700} color={k < good.len ? '#ffffff' : k < me.len ? 'text' : 'muted'}>{one}</Text></Col> })}</Row>)}<Text size="sm" color="muted">Black: the block. Colour: this slice. Grey: its machines.</Text></Col>
          <Col w="fill" gap={4}>{[['First machine', ip(from + (me.len > 30 ? 0 : 1))], ['Last machine', ip(from + room(me.len) - (me.len > 30 ? 1 : 2))], ['Broadcast', me.len > 30 ? 'none' : ip(from + room(me.len) - 1)], ['Mask', ip(2 ** 32 - room(me.len))]].map(([k, v]) => <Row key={k} w="fill" gap={12}><Text w={120} color="muted">{k}</Text><Text mono weight={600}>{v}</Text></Row>)}</Col>
          <Row w="fill" gap={8} wrap><Button kind="primary" off={me.len > 31} onPress={() => split(me)}>Cut in half</Button><Button off={!mate(me)} onPress={() => join(me)}>Join</Button><Button kind="outline" off={!me.name} onPress={() => put(me, { name: '' })}>Free it</Button><Button kind="quiet" icon="copy" label="Copy the list" onPress={() => app.copy(parts.map(p => `${cidr(p)}\t${p.name || 'free'}`).join('\n'))} /></Row>
          <Input value={seek} onChange={setSeek} icon="search" placeholder="Where is 10.20.1.200?" />{!!seek && <Text color={hit ? 'text' : 'muted'}>{hit ? `In ${hit.name || 'a free slice'}, ${cidr(hit)}.` : find === null ? 'Write a whole address.' : 'It is outside this block.'}</Text>}
        </Col>
      </Row>
    </Col>
  )
}
