export const page = { title: 'Bar book', icon: 'wine', about: 'Every drink drawn to its measure', style: {
  dark: true, colors: { bg: '#072a23', surface: '#0b362d', raised: '#114438', line: '#2b6253', text: '#f3ead2', muted: '#a3bfae', accent: '#d9ab52', onAccent: '#072a23' },
  fonts: { body: 'geo', title: 'display' }, radius: { control: 0, card: 0 }, sizes: { md: 15, sm: 13 } } }
export const samples = { './drinks': [
  { id: 'negroni', name: 'Negroni', glass: 'rocks', how: 'Stir over ice for twenty seconds. Strain over one large cube.', finish: 'Orange peel', parts: '30 ml gin 43%\n30 ml Campari 25%\n30 ml sweet vermouth 16%' },
  { id: 'daiquiri', name: 'Daiquiri', glass: 'coupe', how: 'Shake hard with plenty of ice. Fine strain into a cold coupe.', finish: 'Nothing', parts: '60 ml white rum 40%\n25 ml lime juice\n15 ml sugar syrup' },
  { id: 'paloma', name: 'Paloma', glass: 'high', how: 'Build over ice in a salted glass. Top up and lift once with a spoon.', finish: 'Grapefruit wedge', parts: '50 ml tequila 40%\n15 ml lime juice\n10 ml agave syrup\n110 ml grapefruit soda' },
  { id: 'manhattan', name: 'Manhattan', glass: 'coupe', how: 'Stir until the glass hurts to hold. Strain up.', finish: 'Cherry', parts: '60 ml rye 45%\n30 ml sweet vermouth 16%\n2 ml bitters 44%' },
  { id: 'bramble', name: 'Bramble', glass: 'rocks', how: 'Shake the first three, strain over crushed ice, lace with the liqueur.', finish: 'Blackberry', parts: '50 ml gin 43%\n25 ml lemon juice\n10 ml sugar syrup\n15 ml crème de mûre 16%' }] }

const INK = [['campari', '#d3202c'], ['vermouth', '#8c2a22'], ['mûre', '#5a1846'], ['rye|whisk|bourbon|rum d', '#b5651f'], ['bitters', '#5c2410'], ['lime', '#b7cf6a'], ['lemon', '#efd960'], ['grapefruit', '#f3a48c'], ['orange', '#f29a38'], ['syrup|agave|honey', '#e2c27e'], ['cream|milk', '#f6efdf'], ['coffee', '#3a2116'], ['gin|vodka|rum|tequila', '#dbe8e2']]
const inkOf = n => INK.find(([w]) => new RegExp(w, 'i').test(n))?.[1] ?? '#9fc2b4'
const read = l => { const m = l.trim().match(/^([\d.]+)\s*(?:ml)?\s+(.+?)(?:\s+([\d.]+)\s*%)?$/); return m && { ml: +m[1], name: m[2], abv: +(m[3] ?? 0) } }
// Where the liquid may be, as half widths at the brim and the foot, on a field of 300 by 420.
const GLASS = { rocks: { top: 118, foot: 350, a: 100, b: 88, holds: 230 }, coupe: { top: 90, foot: 196, a: 122, b: 26, holds: 170 }, high: { top: 40, foot: 370, a: 66, b: 58, holds: 330 } }

function Glass({ kind, parts, h }) {
  const g = GLASS[kind] ?? GLASS.rocks, sum = parts.reduce((a, p) => a + p.ml, 0) || 1, high = (g.foot - g.top) * Math.min(0.94, Math.max(0.62, sum / g.holds)), half = y => g.b + (g.a - g.b) * Math.pow((g.foot - y) / (g.foot - g.top), kind === 'coupe' ? 0.5 : 1)
  let y = g.foot
  const wall = (from, to) => { const n = kind === 'coupe' ? 10 : 1, ys = Array.from({ length: n + 1 }, (_, i) => from + (to - from) * i / n); return [...ys.map(v => [150 - half(v), v]), ...ys.reverse().map(v => [150 + half(v), v])] }
  return (
    <Draw w="fill" h={h} view={[300, 420]} label="The drink in its glass">
      {parts.map((p, i) => { const to = y - high * p.ml / sum, d = <Fragment key={i}><Poly closed points={wall(y, to)} fill={inkOf(p.name)} motion="smooth" />{y - to > 13 && <Label x={150} y={(y + to) / 2} anchor="center" base="middle" size={13} weight={600} color={'#8c2a22 #5a1846 #5c2410 #3a2116 #d3202c'.includes(inkOf(p.name)) ? '#ffffff' : '#0a1f1a'}>{p.name}</Label>}</Fragment>; y = to; return d })}
      <Poly points={wall(g.top, g.foot)} closed stroke="text" strokeW={3} />
      {kind === 'coupe' ? <><Line x1={150} y1={g.foot} x2={150} y2={384} stroke="text" strokeW={5} /><Line x1={92} y1={386} x2={208} y2={386} stroke="text" strokeW={5} /></> : <Line x1={150 - g.b} y1={g.foot + 9} x2={150 + g.b} y2={g.foot + 9} stroke="text" strokeW={9} />}
    </Draw>
  )
}
function Write({ d, onSave, onClose, onRemove }) {
  const [x, setX] = useState(d), set = k => v => setX({ ...x, [k]: v }), good = x.name.trim() && x.parts.split('\n').some(read)
  return (
    <Dialog title={d.id ? 'Change the spec' : 'A new drink'} onClose={onClose} w={460} actions={<>{d.id && <Button kind="danger" onPress={onRemove}>Remove</Button>}<Button kind="primary" off={!good} onPress={() => onSave(x)}>Save</Button></>}>
      <Input placeholder="Name" value={x.name} onChange={set('name')} /><Choice value={x.glass} wide onChange={set('glass')} options={[{ value: 'rocks', label: 'Tumbler' }, { value: 'coupe', label: 'Coupe' }, { value: 'high', label: 'Highball' }]} />
      <Input lines={5} placeholder={'45 ml gin 43%\n20 ml lemon juice'} label="Measures" value={x.parts} onChange={set('parts')} /><Input lines={2} placeholder="Method" value={x.how} onChange={set('how')} /><Input placeholder="Garnish" value={x.finish} onChange={set('finish')} />
    </Dialog>
  )
}
export default function Bar() {
  const drinks = useRecords('./drinks'), small = screen.narrow
  const [at, setAt] = useSaved('at', 'negroni')
  const [n, setN] = useState(1)
  const [edit, setEdit] = useState(null)
  const d = drinks.get(at) ?? drinks[0], parts = d ? d.parts.split('\n').map(read).filter(Boolean) : []
  const ml = parts.reduce((a, p) => a + p.ml, 0), pure = parts.reduce((a, p) => a + p.ml * p.abv / 100, 0), melt = d?.glass === 'high' ? 1.1 : 1.25
  const list = <Row w="fill" gap={small ? 18 : 28} wrap>{drinks.map(x => <Row key={x.id} minH={36} onPress={() => setAt(x.id)}><Text size={17} weight={x.id === d?.id ? 600 : 400} color={x.id === d?.id ? 'accent' : 'muted'}>{x.name}</Text></Row>)}<Button size="sm" kind="quiet" icon="plus" label="A new drink" onPress={() => setEdit({ name: '', glass: 'coupe', parts: '', how: '', finish: '' })} /></Row>
  return (
    <Col w="fill" minH={screen.height} pad={small ? [20, 20] : [64, 36]} gap={small ? 16 : 20}>
      {edit && <Write d={edit} onClose={() => setEdit(null)} onRemove={() => { drinks.remove(edit.id); setEdit(null) }} onSave={x => { if (x.id) drinks.put(x.id, x); else setAt(drinks.add(x)); setEdit(null) }} />}
      {list}
      <Divider />
      {!d ? <Empty icon="wine" title="No drinks written down" /> : (
        <Grid cols={small ? 1 : ['fill', 420]} gap={small ? 12 : 60} grow={!small}>
          <Col justify="center">{!small && <Text size={d.name.length > 9 ? 118 : 148} font="title" upper leading={0.95} color="accent">{d.name}</Text>}
            <Col gap={0} pad={small ? 0 : [26, 0, 0, 0]}>
              {small && <Text size={66} font="title" upper leading={1} color="accent">{d.name}</Text>}
              {small && <Glass kind={d.glass} parts={parts} h={330} />}
              {parts.map((p, i) => <Row key={i} w="fill" gap={18} pad={[0, 9]} border="line" borders="b"><Text size={26} weight={500} w={104}>{Math.round(p.ml * n * 10) / 10} ml</Text><Text size={18} grow lines={1}>{p.name}</Text>{p.abv > 0 && <Text color="muted">{p.abv}%</Text>}</Row>)}
              <Text size={17} leading={1.5} color="muted">{`\n${d.how} ${d.finish && d.finish !== 'Nothing' ? `Garnish: ${d.finish.toLowerCase()}.` : 'No garnish.'}`}</Text>
            </Col>
            <Space h={22} />
            <Row w="fill" gap={16}><Stepper value={n} min={1} max={24} onChange={setN} /><Text>{n === 1 ? 'glass' : `glasses, ${Math.round(ml * n)} ml before ice`}</Text><Space /><Button kind="quiet" icon="edit" label="Change the spec" onPress={() => setEdit(d)} /></Row>
          </Col>
          <Col gap={10} align="center" justify="center">{!small && <Glass kind={d.glass} parts={parts} h={540} />}<Text color="muted" size={15}>{Math.round(ml * melt)} ml once chilled, {ml ? (pure / (ml * melt) * 100).toFixed(0) : 0}% alcohol</Text></Col>
        </Grid>)}
    </Col>
  )
}
