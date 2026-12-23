export const page = { title: 'Seed packets', icon: 'sprout', about: 'What to sow this month', style: {
  dark: false, colors: { bg: '#e6dcc3', surface: '#fbf5e4', raised: '#f1e8d0', line: '#c9bb97', text: '#26301f', muted: '#66694f', accent: '#b23a24', onAccent: '#fff6e6', bad: '#a8321f', good: '#3f6b35', warn: '#96610f' },
  fonts: { body: 'serif', title: 'didone' }, radius: { control: 2, card: 2 }, sizes: { sm: 14, md: 15 } } }
const year = +today().slice(0, 4), month = +today().slice(5, 7)
export const samples = { './seeds': [
  { name: 'Nantes', crop: 'Carrot', left: 320, from: 3, to: 7, use: year + 1, note: 'Thin to 5 cm, rows 30 cm.' }, { name: 'Gardener’s Delight', crop: 'Tomato', left: 14, from: 2, to: 4, use: year + 2, note: 'Sow under glass, out after the last frost.' },
  { name: 'Aquadulce', crop: 'Broad bean', left: 28, from: 10, to: 12, use: year, note: 'Autumn sowing, 5 cm deep, 20 cm apart.' }, { name: 'Russian Giant', crop: 'Sunflower', left: 11, from: 4, to: 5, use: year + 3, note: 'Stake at knee height.' },
  { name: 'Boltardy', crop: 'Beetroot', left: 90, from: 3, to: 7, use: year + 1, note: 'Soak for an hour, then thin early.' }, { name: 'Winter Gem', crop: 'Lettuce', left: 240, from: 9, to: 12, use: year + 1, note: 'Under a cloche or on a cold sill.' }] }
const MON = 'JFMAMJJASOND'.split(''), LONG = 'January February March April May June July August September October November December'.split(' ')
const TINT = { Carrot: '#e9a13b', Tomato: '#c8d3b0', 'Broad bean': '#a9c4b5', Sunflower: '#7fa3b8', Beetroot: '#e6c1b4', Lettuce: '#ecd98f' }
const inSeason = (s, m) => s.from <= s.to ? m >= s.from && m <= s.to : m >= s.from || m <= s.to
const leaf = (x, y, len, deg, fat = 0.32) => { const a = deg * Math.PI / 180, ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len, nx = -Math.sin(a) * len * fat, ny = Math.cos(a) * len * fat, mx = (x + ex) / 2, my = (y + ey) / 2
  return `M${x} ${y}Q${mx + nx} ${my + ny} ${ex} ${ey}Q${mx - nx} ${my - ny} ${x} ${y}Z` }

function Plant({ crop }) {
  const g = '#3f6b35', d = '#26301f'
  if (crop === 'Carrot') return <>{[-125, -108, -90, -72, -55].map(a => <Path key={a} d={leaf(80, 62, 56, a, 0.13)} fill={g} />)}<Path d="M62 62Q80 52 98 62Q98 106 80 158Q62 106 62 62Z" fill="#cf4f1d" /><Path d="M66 80H78M81 96H90M71 112H82" stroke="#8f3210" strokeW={1.4} /></>
  if (crop === 'Tomato') return <><Path d="M80 6V60M80 22Q52 26 50 74M80 38Q112 40 112 88" stroke={g} strokeW={3} /><Path d={leaf(80, 14, 44, 20)} fill={g} /><Path d={leaf(80, 20, 44, 165)} fill={g} />{[[80, 84, 25], [48, 98, 22], [112, 112, 23], [76, 134, 20]].map(([x, y, r]) => <Fragment key={x}><Circle cx={x} cy={y} r={r} fill="#c5321f" /><Path d={leaf(x, y - r + 3, 14, 30) + leaf(x, y - r + 3, 14, 150)} fill={d} /></Fragment>)}</>
  if (crop === 'Broad bean') return <><Path d="M84 160Q70 90 84 10" stroke={g} strokeW={3} />{[[82, 40, 190], [80, 58, -14], [77, 118, 175], [79, 136, 8]].map(([x, y, a]) => <Path key={y} d={leaf(x, y, 50, a, 0.4)} fill={g} />)}<Path d="M78 72Q34 66 22 104Q28 112 38 104Q52 84 78 84Z" fill="#86a85a" /><Path d="M80 84Q128 78 142 118Q134 126 124 116Q110 98 80 96Z" fill="#9dbd6c" /><Path d="M96 92h.1M110 98h.1M123 107h.1" stroke="#d9e3a8" strokeW={10} /></>
  if (crop === 'Sunflower') return <><Path d="M80 80V160" stroke={g} strokeW={4} /><Path d={leaf(80, 140, 48, -28, 0.4)} fill={g} /><Path d={leaf(80, 150, 48, 205, 0.4)} fill={g} />{Array.from({ length: 18 }, (_, i) => <Path key={i} d={leaf(80 + Math.cos(i * 0.349) * 20, 62 + Math.sin(i * 0.349) * 20, 36, i * 20, 0.2)} fill={i % 2 ? '#e8a91c' : '#f3c33d'} />)}<Circle cx={80} cy={62} r={18} fill="#6d4524" stroke="#4a2c17" strokeW={11} /></>
  if (crop === 'Beetroot') return <>{[[-122, '#54723a'], [-100, g], [-80, g], [-58, '#54723a']].map(([a, c]) => <Fragment key={a}><Path d={leaf(80, 78, 74, a, 0.2)} fill={c} /><Line x1={80} y1={78} x2={80 + Math.cos(a / 57.3) * 58} y2={78 + Math.sin(a / 57.3) * 58} stroke="#a3224a" strokeW={2.4} /></Fragment>)}<Path d="M80 74C124 74 122 126 84 132Q81 148 80 160Q79 148 76 132C38 126 36 74 80 74Z" fill="#7d1838" /><Path d="M54 94Q58 82 72 80" stroke="#c0597d" strokeW={3} /></>
  return <>{[[-160, 62, '#54803c'], [-20, 62, '#54803c'], [-135, 66, '#6c9a4b'], [-45, 66, '#6c9a4b'], [-112, 64, '#88b45e'], [-68, 64, '#88b45e'], [-90, 58, '#b4d182']].map(([a, l, c]) => <Path key={a} d={leaf(80, 130, l * 1.4, a, 0.46)} fill={c} />)}<Path d="M64 134Q80 146 96 134" stroke={g} strokeW={3} /></>
}

function Packet({ s, open, onOpen, onSow, onRemove }) {
  const ripe = inSeason(s, month), old = s.use < year || (s.use === year && month === 12)
  return (
    <Col w="fill" h={352} bg="surface" radius={2} shadow={{ y: 3, blur: 10, color: '#4a3b1a33' }} onPress={onOpen} label={s.name} clip>
      <Row w="fill" h={30} pad={[14, 0]} bg="text"><Text color="surface" grow lines={1}>{s.crop}</Text><Text size="sm" color="surface">{s.left} seeds</Text></Row>
      {open ? (
        <Col w="fill" grow gap={12} pad={16}>
          <Text size={24} font="title" leading={1.05}>{s.name}</Text><Text>{s.note || 'No notes.'}</Text>
          <Text size="sm" color={old ? 'bad' : 'muted'}>{old ? `Use up by the end of ${s.use}.` : `Good until ${s.use}`}</Text><Space />
          <Button wide kind="primary" off={s.left < 1} onPress={onSow}>{s.left ? `Sow ${Math.min(10, s.left)}` : 'Empty'}</Button><Button wide kind="quiet" onPress={onRemove}>Remove packet</Button>
        </Col>
      ) : <>
        <Stack w="fill" h={196} bg={TINT[s.crop] ?? '#d6cba8'} align="center" justify="center"><Draw w={186} h={186} view={[160, 160]}><Plant crop={s.crop} /></Draw></Stack>
        <Col w="fill" grow pad={[14, 10]} gap={8}>
          <Text size={23} font="title" weight={700} lines={1} leading={1.1}>{s.name}</Text>
          <Text size="sm" color={ripe ? 'accent' : 'muted'} italic>{ripe ? `Sow now, until ${LONG[s.to - 1]}` : `Sow from ${LONG[s.from - 1]}`}</Text>
          <Row w="fill" gap={2}>{MON.map((m, i) => <Stack key={i} grow h={17} align="center" justify="center" bg={inSeason(s, i + 1) ? 'good' : 'raised'}><Text size={11} color={inSeason(s, i + 1) ? 'surface' : 'muted'}>{m}</Text></Stack>)}</Row>
        </Col>
      </>}
    </Col>
  )
}

export default function SeedPackets() {
  const seeds = useRecords('./seeds')
  const [only, setOnly] = useState(false)
  const [open, setOpen] = useState(null)
  const [draft, setDraft] = useState(null)
  const shown = seeds.filter(s => !only || inSeason(s, month)), ready = seeds.filter(s => inSeason(s, month) && s.left > 0)
  const set = (k, v) => setDraft({ ...draft, [k]: v })
  const save = () => { if (draft.name.trim()) { seeds.add({ ...draft, name: draft.name.trim(), left: Math.max(0, +draft.left || 0) }); setDraft(null) } }
  return (
    <Col w="fill" align="center" pad={screen.narrow ? [18, 24] : [44, 40]}>
      <Col w="fill" maxW={1120} gap={screen.narrow ? 22 : 34}>
        <Row w="fill" gap={20} align="end" wrap={screen.narrow}>
          <Col grow gap={6} minW={260}>
            <Text size={screen.narrow ? 38 : 58} font="title" weight={700} leading={1}>{LONG[month - 1]} sowing</Text>
            <Text size="lg" color="muted">{ready.length ? `Ready to go in: ${ready.map(s => s.crop.toLowerCase()).join(', ')}.` : 'Nothing to sow this month.'}</Text>
          </Col>
          <Choice value={only} options={[{ value: false, label: 'Whole tin' }, { value: true, label: 'Sow now' }]} onChange={setOnly} />
          <Button kind="primary" icon="plus" onPress={() => setDraft({ name: '', crop: 'Carrot', left: '50', from: 3, to: 5, use: year + 2, note: '' })}>Packet</Button>
        </Row>
        <Grid minCol={screen.narrow ? 170 : 210} gap={screen.narrow ? 14 : 24}>
          {shown.length > 120 && <Text color="muted">The first 120 of {shown.length}</Text>}{shown.slice(0, 120).map(s => <Packet key={s.id} s={s} open={open === s.id} onOpen={() => setOpen(open === s.id ? null : s.id)} onSow={() => seeds.put(s.id, { left: Math.max(0, s.left - 10) })} onRemove={() => seeds.remove(s.id)} />)}
        </Grid>
        {!shown.length && <Empty icon="sprout" title={only ? 'Nothing in the tin is for this month' : 'The tin is empty'} />}
      </Col>
      {draft && (
        <Dialog title="Packet" onClose={() => setDraft(null)} actions={<Button kind="primary" onPress={save}>Put in the tin</Button>}>
          <Row gap={10} w="fill" align="end"><Field grow label="Variety" value={draft.name} onChange={v => set('name', v)} /><Select label="Crop" value={draft.crop} options={Object.keys(TINT)} onChange={v => set('crop', v)} /></Row>
          <Row gap={10} w="fill" align="end">{[['from', 'Sow from'], ['to', 'until']].map(([k, l]) => <Field key={k} w="hug" label={l}><Select value={draft[k]} options={LONG.map((m, i) => ({ value: i + 1, label: m }))} onChange={v => set(k, v)} /></Field>)}<Field grow label="Seeds" type="number" value={draft.left} onChange={v => set('left', v)} /></Row>
          <Field label="Notes" value={draft.note} onChange={v => set('note', v)} />
        </Dialog>
      )}
    </Col>
  )
}
