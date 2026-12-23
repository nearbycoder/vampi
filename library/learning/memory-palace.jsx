export const page = { title: 'Memory palace', icon: 'house', about: 'Leave ten things around a house and walk back to them', style: {
  dark: false, colors: { bg: '#dcd8d0', surface: '#f2efe9', raised: '#cbc6bb', line: '#aaa497', text: '#1d1b18', muted: '#6a655b', accent: '#e8540c', onAccent: '#ffffff', good: '#2f6f46', bad: '#b3261e' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 4, card: 6 }, sizes: { md: 15 } } }

const STOPS = [['Front door', 118, 372], ['Coat stand', 62, 300], ['Cooker', 60, 60], ['Kitchen table', 142, 112], ['Fridge', 214, 42], ['Sofa', 330, 60], ['Bookcase', 468, 122], ['Desk', 456, 214], ['Bed', 398, 330], ['Bath', 238, 330]]
const WALLS = 'M20 20H500V380H150M88 380H20V20M20 232H92M138 232H186M250 20V92M250 140V232H296M344 232H500M186 232H250M186 232V290M186 336V380M300 232V270M300 318V380M400 160H440M476 160H500M400 20V20'
const THINGS = 'M34 40h52v44H34ZM42 50h12v10H42ZM64 50h12v10H64ZM112 88h60v46h-60ZM196 30h36v28h-36ZM286 36h90v34h-90ZM286 48h90M484 90v62h-14v-62ZM428 196h60v32h-60ZM350 296h96v70h-96ZM350 296h26v70M210 300h34v64h-34ZM214 306h26v52h-26ZM52 290h20v20h-20Z'
export const samples = { './lists': [
  { name: 'Talk on honey bees', things: ['A hive the size of a town', 'The waggle dance', 'Six-sided cells', 'Flowers by the million', 'Winter in a ball', 'One queen', 'Smoke calms them', 'A spoon of honey, twelve lives', 'Mites', 'What you can plant'] },
  { name: 'Shopping for Friday', things: ['Lemons', 'Candles', 'Two loaves', 'Olive oil', 'Stamps', 'Coffee', 'Salmon', 'Dill', 'Batteries', 'Ice'] }] }

export default function MemoryPalace() {
  const lists = useRecords('./lists')
  const [id, setId] = useSaved('list', null)
  const [at, setAt] = useState(0)
  const [walk, setWalk] = useState(false)
  const [got, setGot] = useState({})
  const [open, setOpen] = useState(false)
  const [best, setBest] = useSaved('best', {})
  const l = lists.get(id) ?? lists[0], things = l?.things ?? [], W = screen.narrow ? screen.width - 16 : Math.min(740, screen.width - 420), H = W * 400 / 520
  const put = t => l && lists.put(l.id, { things: STOPS.map((_, i) => i === at ? t : things[i] ?? '') })
  const go = i => { setAt(Math.max(0, Math.min(9, i))); setOpen(false) }
  const judge = ok => { const g = { ...got, [at]: ok }; setGot(g); setOpen(false); if (at < 9) setAt(at + 1); else { const n = Object.values(g).filter(Boolean).length; setBest({ ...best, [l.id]: Math.max(best[l.id] ?? 0, n) }) } }
  const end = walk && Object.keys(got).length === 10, hits = Object.values(got).filter(Boolean).length
  const start = () => { setWalk(!walk); setGot({}); setAt(0); setOpen(false) }
  useKey('right', () => go(at + 1)); useKey('left', () => go(at - 1))
  const Box = screen.narrow ? Col : Row, trail = STOPS.map(([, x, y]) => [x, y])
  return (
    <Box w="fill" minH={screen.height} align={screen.narrow ? 'center' : 'stretch'} gap={0}>
      <Col w={screen.narrow ? 'fill' : undefined} grow={!screen.narrow} align="center" justify="center" pad={screen.narrow ? [8, 12] : 30} gap={14}>
        <Draw w={W} h={H} view={[520, 400]} label="Plan of the house">
          <Path d="M20 20H500V380H20Z" fill="surface" /><Path d={THINGS} stroke="line" strokeW={1.6} />
          <Path d="M88 380a62 62 0 0 1 62 -62" stroke="line" strokeW={1} dash={[3, 3]} />
          <Path d={WALLS} stroke="text" strokeW={9} cap="butt" />
          {[['Hall', 104, 262], ['Kitchen', 122, 176], ['Living room', 336, 142], ['Study', 372, 212], ['Bedroom', 366, 262], ['Bath', 216, 252]].map(([n, x, y]) => <Label key={n} x={x} y={y} anchor="center" size={11} color="muted">{n}</Label>)}
          <Poly points={trail} stroke="accent" strokeW={1.6} dash={[1, 6]} />{at > 0 && <Poly points={trail.slice(0, at + 1)} stroke="accent" strokeW={2.6} />}
          {STOPS.map(([n, x, y], i) => { const on = i === at, g = got[i]; return <Fragment key={n}><Circle cx={x} cy={y} r={on ? 15 : 11} fill={on ? 'accent' : walk && g === true ? 'good' : walk && g === false ? 'bad' : things[i] ? 'text' : 'surface'} stroke={things[i] || on ? 'surface' : 'text'} strokeW={2} motion="spring" onPress={() => !walk && go(i)} /><Label x={x} y={y} anchor="center" base="middle" size={on ? 14 : 11} weight={700} color={things[i] || on ? '#ffffff' : 'text'}>{i + 1}</Label></Fragment> })}
        </Draw>
        <Row gap={8} wrap justify="center">
          {lists.map(x => <Button key={x.id} size="sm" kind={x.id === l?.id ? 'primary' : 'plain'} onPress={() => { setId(x.id); setWalk(false); setGot({}); go(0) }}>{x.name}</Button>)}
          {lists.length < 8 && <Button size="sm" kind="quiet" icon="plus" label="New list" onPress={() => { setId(lists.add({ name: `List ${lists.length + 1}`, things: [] })); setWalk(false); go(0) }} />}
        </Row>
      </Col>
      <Col w={screen.narrow ? 'fill' : 380} bg="surface" gap={18} pad={screen.narrow ? [16, 22] : [34, 40]} justify="between" grow={screen.narrow}>
        {l ? <>
          <Row w="fill" gap={8}><Entry grow value={l.name} onChange={name => lists.put(l.id, { name })} weight={600} size="lg" label="Name of the list" /><Button size="sm" kind="quiet" icon="trash" label="Remove this list" onPress={() => { lists.remove(l.id); setWalk(false) }} /></Row>
          {end ? <Col gap={8}><Text size={64} weight={600} leading={1}>{hits} of 10</Text><Text color="muted">{hits === 10 ? 'Everything was where you left it.' : `Make a stranger picture for ${STOPS.filter((_, i) => !got[i]).map(s => s[0].toLowerCase()).join(', ')}.`}</Text></Col>
            : <Col w="fill" gap={14}>
              <Text size={72} weight={600} leading={0.9} color="accent">{at + 1}</Text>
              <Text size={screen.narrow ? 26 : 32} weight={600} leading={1.1}>{STOPS[at][0]}</Text>
              {!walk ? <><Entry w="fill" lines={2} value={things[at] ?? ''} onChange={put} size="xl" placeholder="What stands here?" label="Thing at this stop" /><Text size="sm" color="muted">Picture it large, odd and moving, right at the {STOPS[at][0].toLowerCase()}.</Text></>
                : open ? <><Text size="xl" weight={500}>{things[at] || 'Nothing was left here'}</Text><Row gap={8}><Button kind="primary" onPress={() => judge(true)}>I saw it</Button><Button onPress={() => judge(false)}>It was gone</Button></Row></>
                  : <Button onPress={() => setOpen(true)} size="lg">What was here?</Button>}
            </Col>}
          <Col w="fill" gap={12}>
            {!walk && <Row w="fill" gap={8}><Button icon="arrow-left" label="Stop before" off={at === 0} onPress={() => go(at - 1)} /><Button icon="arrow-right" label="Next stop" off={at === 9} onPress={() => go(at + 1)} /><Space /><Text size="sm" color="muted">{things.filter(Boolean).length} of 10 filled</Text></Row>}
            <Button wide kind={walk ? 'plain' : 'primary'} size="lg" icon={walk ? undefined : 'walk'} onPress={start}>{walk ? 'Back to the plan' : 'Walk it from memory'}</Button>
            <Text size="sm" color="muted">{best[l.id] ? `Best walk so far: ${best[l.id]} of 10` : 'Not walked yet'}</Text>
          </Col>
        </> : <Text>Make a list to begin.</Text>}
      </Col>
    </Box>
  )
}
