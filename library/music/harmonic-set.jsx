export const page = { title: 'Harmonic set', icon: 'layers', about: 'Order a night of records by key, speed and lift', style: {
  dark: true, colors: { bg: '#101010', surface: '#1b1b1b', raised: '#272727', line: '#3a3a3a', text: '#f3f3ef', muted: '#9c9c96', accent: '#d4ff3a', onAccent: '#101010', bad: '#ff7a5c' },
  fonts: { body: 'grotesk', title: 'grotesk' }, sizes: { md: 15, sm: 13, lg: 18 }, radius: { control: 4, card: 6 } } }
export const samples = { './tracks': [['Night Ferry', 'Halden', 8, 'A', 118, 3, 0], ['Paper Sun', 'Mira Voss', 8, 'B', 119, 4, 1], ['Undertow', 'Kelp', 9, 'B', 121, 5, 2], ['Second Skin', 'Ansel K', 9, 'A', 122, 6, 3], ['Glass Animal Dance', 'Ortolan', 4, 'A', 124, 7, 4], ['Ravine', 'Halden', 10, 'A', 124, 8, -1], ['Tin Roof', 'Kelp', 10, 'B', 123, 7, -1], ['Low Orbit', 'Sable', 9, 'A', 126, 9, -1], ['Copper', 'Mira Voss', 5, 'A', 125, 8, -1], ['Last Bus', 'Ansel K', 11, 'A', 120, 5, -1]].map(([name, by, no, side, bpm, lift, at]) => ({ name, by, no, side, bpm, lift, at })) }
const KEYS = { A: ['Ab m', 'Eb m', 'Bb m', 'F m', 'C m', 'G m', 'D m', 'A m', 'E m', 'B m', 'F# m', 'Db m'], B: ['B', 'F#', 'Db', 'Ab', 'Eb', 'Bb', 'F', 'C', 'G', 'D', 'A', 'E'] }, hue = no => ['#5fd3bc', '#6fdc7c', '#b3e05a', '#f0dc4e', '#f7b64a', '#f78d5a', '#f56f78', '#ee79b4', '#c98af0', '#9a93f7', '#77b2f7', '#62cfe6'][no - 1]
// How two records meet: the key first, then how far the pitch fader has to go.
function meet(a, b) {
  const ring = Math.min((a.no - b.no + 12) % 12, (b.no - a.no + 12) % 12), pull = Math.abs(b.bpm / a.bpm - 1) * 100
  const key = !ring ? a.side === b.side ? ['Same key', 0] : ['Major and minor swap', 1] : ring === 1 && a.side === b.side ? ['Next door', 1] : ring === 1 ? ['Diagonal, take care', 3] : ring === 2 && a.side === b.side ? ['Jump of two', 4] : ['Keys clash', 9]
  return { say: key[0], cost: key[1] + (pull > 6 ? 8 : pull / 2) + Math.max(0, a.lift - b.lift) * 0.5, bad: key[1] > 4 || pull > 6, pull: (b.bpm / a.bpm - 1) * 100 }
}
export default function HarmonicSet() {
  const tracks = useRecords('./tracks', { sort: 'at' }), n = screen.narrow, Box = n ? Col : Row
  const [open, setOpen] = useState(null)
  const set = tracks.filter(t => t.at >= 0), last = set.at(-1), one = tracks.get(open)
  const bag = tracks.filter(t => t.at < 0).map(t => ({ t, m: last && meet(last, t) })).sort((a, b) => (a.m?.cost ?? a.t.bpm) - (b.m?.cost ?? b.t.bpm)), clashes = set.filter((t, i) => i && meet(set[i - 1], t).bad).length
  const put = (id, f) => tracks.put(id, f), move = (i, d) => { const a = set[i], b = set[i + d]; if (b) { put(a.id, { at: b.at }); put(b.id, { at: a.at }) } }
  const Tag = ({ t }) => <Col w={n ? 48 : 58} h={n ? 34 : 38} radius="control" bg={hue(t.no)} align="center" justify="center"><Text weight={700} size={n ? 16 : 19} color="#101010">{t.no}{t.side}</Text></Col>
  return (
    <Box w="fill" minH={screen.height} gap={n ? 24 : 48} pad={n ? [14, 18] : [44, 36]} align="start">
      <Col grow={!n} w={n ? 'fill' : undefined} gap={0}>
        <Row w="fill" align="end" pad={[0, 0, n ? 10 : 18, 0]}><Text grow size={n ? 32 : 52} weight={700} leading={1}>{set.length ? `${set.length} in the set` : 'Empty set'}</Text><Text color={clashes ? 'bad' : 'accent'}>{clashes ? `${clashes} rough ${clashes === 1 ? 'mix' : 'mixes'}` : set.length > 1 ? 'Every mix holds' : ''}</Text></Row>
        {set.length > 1 && <Draw w="fill" h={n ? 76 : 130} label="Lift through the night">{({ w, h }) => { const at = (t, i) => [i * w / (set.length - 1), h - 6 - (t.lift - 1) / 9 * (h - 14)], p = set.map(at); return <><Poly points={[[0, h], ...p, [w, h]]} closed fill="accent/14" /><Poly points={p} stroke="accent" strokeW={2.5} />{p.map(([x, y], i) => <Circle key={i} cx={Math.max(5, Math.min(w - 5, x))} cy={y} r={5} fill={hue(set[i].no)} />)}</> }}</Draw>}{!!set.length && <Col h={n ? 12 : 20} />}
        {!set.length && <Empty icon="music" title="Pick an opener">Press a record in the bag to put it on.</Empty>}
        {set.map((t, i) => { const m = i && meet(set[i - 1], t); return <Fragment key={t.id}>
          {!!i && <Row w="fill" gap={10} h={n ? 28 : 36} pad={[n ? 22 : 27, 0]}><Col w={2} h="fill" bg={m.bad ? 'bad' : 'line'} /><Text size="sm" color={m.bad ? 'bad' : 'muted'}>{m.say}{Math.abs(m.pull) >= 0.1 ? `, fader ${m.pull > 0 ? '+' : ''}${m.pull.toFixed(1)}%` : ''}</Text></Row>}
          <Row w="fill" gap={n ? 10 : 16} motion="smooth"><Tag t={t} /><Col grow gap={0} onPress={() => setOpen(t.id)} label={`Change ${t.name}`}><Text size={n ? 'lg' : 22} weight={600} lines={1} leading={1.2}>{t.name}</Text><Text size="sm" color="muted" lines={1}>{t.by}</Text></Col><Text mono size={n ? 15 : 18}>{t.bpm}</Text>
            <Row gap={0}><Button kind="quiet" size="sm" icon="chevron-up" label={`${t.name} earlier`} onPress={() => move(i, -1)} />{!n && <Button kind="quiet" size="sm" icon="chevron-down" label={`${t.name} later`} onPress={() => move(i, 1)} />}<Button kind="quiet" size="sm" icon="minus" label={`Take ${t.name} out`} onPress={() => put(t.id, { at: -1 })} /></Row></Row></Fragment> })}
      </Col>
      <Col w={n ? 'fill' : 380} gap={14} pad={n ? 14 : 22} bg="surface" radius="card">
        <Row w="fill"><Text grow size="lg" weight={600}>{last ? `After ${last.name}` : 'In the bag'}</Text><Button size="sm" icon="plus" label="New record" onPress={() => setOpen(tracks.add({ name: 'New record', by: 'Unknown', no: last?.no ?? 8, side: last?.side ?? 'A', bpm: last?.bpm ?? 120, lift: 5, at: -1 }))} /></Row>
        {!bag.length && <Text color="muted">The bag is empty.</Text>}
        {bag.map(({ t, m }) => <Row key={t.id} w="fill" gap={12} opacity={m?.bad ? 0.66 : 1}><Tag t={t} /><Col grow gap={0} onPress={() => setOpen(t.id)} label={`Change ${t.name}`}><Text weight={600} lines={1}>{t.name}</Text><Text size="sm" color="muted" lines={1}>{m ? m.say : t.by}, {t.bpm}</Text></Col><Button size="sm" kind={m && !m.bad ? 'primary' : 'plain'} icon="plus" label={`Play ${t.name} next`} onPress={() => put(t.id, { at: last ? last.at + 1 : 0 })} /></Row>)}
      </Col>
      {one && <Dialog title={`${one.no}${one.side}, ${KEYS[one.side][one.no - 1]}`} onClose={() => setOpen(null)} actions={<><Button kind="danger" icon="trash" onPress={() => { tracks.remove(one.id); setOpen(null) }}>Remove</Button><Button kind="primary" onPress={() => setOpen(null)}>Done</Button></>}>
        <Input w="fill" label="Title" value={one.name} onChange={name => put(one.id, { name })} /><Input w="fill" label="By" value={one.by} onChange={by => put(one.id, { by })} />
        {['A', 'B'].map(side => <Grid key={side} cols={6} gap={4}>{KEYS[side].map((k, i) => { const on = one.no === i + 1 && one.side === side; return <Col key={k} h={38} align="center" justify="center" radius="control" bg={on ? hue(i + 1) : 'raised'} onPress={() => put(one.id, { no: i + 1, side })} label={k}><Text size="sm" weight={600} color={on ? '#101010' : 'text'}>{i + 1}{side}</Text></Col> })}</Grid>)}
        <Row w="fill"><Text grow color="muted">Beats a minute</Text><Stepper value={one.bpm} min={60} max={200} onChange={bpm => put(one.id, { bpm })} /></Row><Row w="fill"><Text grow color="muted">Lift, one to ten</Text><Stepper value={one.lift} min={1} max={10} onChange={lift => put(one.id, { lift })} /></Row></Dialog>}
    </Box>
  )
}
