export const page = { title: 'Family gazette', icon: 'newspaper', about: 'A small newspaper for one family, with an issue whenever there is news', style: {
  dark: false, colors: { bg: '#fbe4d3', surface: '#fff3e9', raised: '#f3d3bd', line: '#1f1a17', text: '#1f1a17', muted: '#6b5548', accent: '#7c1f2d', onAccent: '#fff3e9', bad: '#9c2222' },
  fonts: { body: 'serif', title: 'didone' }, radius: { control: 0, card: 0 }, sizes: { md: 16, sm: 14 } } }
const S = (part, head, words, by, pic, issue) => ({ part, head, words, by, pic, issue })
export const samples = { './stories': [
  S('lead', 'Grandfather Mikkel crosses the lake again', 'At seven in the morning, and against advice, Mikkel Lindqvist rowed from the boathouse to the far shore. He was there in fifty minutes. “The lake has got longer,” he said, and asked for coffee.\n\nAunt Chiamaka followed in the car with a blanket, which was not wanted. He means to row back when the wind has turned. The family has been asked not to bring up the blanket.', 'Oskar, on the jetty', 'boat', 14),
  S('news', 'Ifeoma passes her driving test', 'At the third attempt, in rain. The examiner praised her patience with a tractor. She drives the cousins to the coast in April.', 'Her mother', 'none', 14), S('news', 'The kitchen is finished, nearly', 'There are now cupboards. There are not yet doors. Uncle Jens will hear no questions before Easter.', 'Jens', 'none', 14),
  S('notice', 'Wanted', 'A cot, for July. Reasons will be given at lunch on Sunday.', 'Freja and Tunde', 'none', 14), S('notice', 'For keeps', 'Grandmother’s sewing machine, to whoever will use it.', 'Aunt Birte', 'none', 14), S('notice', 'Dates', 'The 9th, Emeka turns ten.\nThe 21st, everyone to the boathouse, with cake.', 'The editor', 'none', 14),
  S('lead', 'Nine at the table, and one on the telephone', 'The first lunch at the new house went on until dark.', 'Birte', 'house', 13)] }
const PICS = {
  boat: <><Rect x={0} y={0} w={300} h={120} fill="#eec3a5" /><Circle cx={226} cy={64} r={26} fill="#7c1f2d" /><Path d="M0 78L50 52L96 74L150 44L214 78L262 62L300 78V84H0Z" fill="#a9806b" /><Rect x={0} y={82} w={300} h={38} fill="#1f1a17" /><Path d="M96 88H188Q180 104 164 104H118Q102 104 96 88Z" fill="#fff3e9" /><Path d="M140 88V72Q140 66 146 66T152 72V88Z" fill="#7c1f2d" /><Circle cx={146} cy={60} r={6} fill="#fff3e9" /><Path d="M150 76L196 100M144 76L92 100" stroke="#fbe4d3" strokeW={2} /><Path d="M20 96H64M210 108H274M36 110H86M230 94H262" stroke="#8d7468" strokeW={1.5} /></>,
  house: <><Rect x={0} y={0} w={300} h={120} fill="#eec3a5" /><Rect x={0} y={96} w={300} h={24} fill="#1f1a17" /><Path d="M84 100V52L150 18L216 52V100Z" fill="#fff3e9" /><Path d="M74 58L150 16L226 58L220 64L150 26L80 64Z" fill="#7c1f2d" />{[104, 140, 176].map(x => <Rect key={x} x={x} y={62} w={20} h={24} fill="#1f1a17" />)}<Circle cx={42} cy={70} r={22} fill="#a9806b" /><Path d="M42 70V98M258 76V98" stroke="#1f1a17" strokeW={3} /><Circle cx={258} cy={74} r={17} fill="#a9806b" /></>,
  cake: <><Rect x={0} y={0} w={300} h={120} fill="#eec3a5" /><Rect x={0} y={98} w={300} h={22} fill="#1f1a17" /><Rect x={92} y={56} w={116} h={42} fill="#fff3e9" /><Path d="M92 56H208V68Q198 78 188 68Q178 78 168 68Q158 78 150 68Q140 78 130 68Q120 78 112 68Q102 78 92 68Z" fill="#7c1f2d" />{[112, 131, 150, 169, 188].map(x => <Fragment key={x}><Rect x={x - 2} y={36} w={4} h={20} fill="#1f1a17" /><Path d={`M${x} 22Q${x + 6} 32 ${x} 34Q${x - 6} 32 ${x} 22Z`} fill="#7c1f2d" /></Fragment>)}</> }

export default function Gazette() {
  const stories = useRecords('./stories'), small = screen.narrow
  const [title, setTitle] = useSaved('title', 'The Lindqvist-Okafor Gazette')
  const [issue, setIssue] = useSaved('issue', 14)
  const [show, setShow] = useState(null)
  const [edit, setEdit] = useState(null)
  const no = show ?? issue, old = no < issue, now1 = stories.filter(s => s.issue === no), of = p => now1.filter(s => s.part === p), lead = of('lead')[0], e = stories.get(edit)
  const add = part => setEdit(stories.add(S(part, '', '', '', part === 'lead' ? 'house' : 'none', issue)))
  const words = now1.reduce((n, s) => n + s.words.split(/\s+/).filter(Boolean).length, 0)
  const M = 'January February March April May June July August September October November December'.split(' '), [y, m, d] = today().split('-').map(Number)
  const W = Math.min(1060, screen.width - (small ? 32 : 96)), col = small ? W : Math.floor((W - 64) / 3)
  const press = s => (old ? {} : { onPress: () => setEdit(s.id), label: `Change ${s.head || 'this story'}`, hover: { bg: 'surface' } })
  const text = (t, size) => t.split('\n').filter(x => x.trim()).map((p, i) => <Text key={i} size={size} leading={1.5}>{p}</Text>)
  const story = s => <Col key={s.id} w="fill" gap={5} pad={[0, 0, 14, 0]} {...press(s)}><Text font="title" size={small ? 23 : 25} weight={700} leading={1.12}>{s.head || 'No headline yet'}</Text>{text(s.words, 15.5)}{s.by && <Text size="sm" italic color="muted">{s.by}</Text>}</Col>
  const halves = lead ? lead.words.split('\n').filter(x => x.trim()) : [], cut = Math.ceil(halves.length / 2), Main = small ? Col : Row
  return (
    <Col w="fill" align="center" pad={small ? [16, 16] : [48, 28]} gap={0}>
      <Col w={W} gap={small ? 12 : 14}>
        <Entry w="fill" value={title} onChange={setTitle} label="Name of the paper" align="center" font="title" weight={700} size={small ? 28 : 68} lines={small ? 2 : 1} />
        <Row w="fill" h={small ? 46 : 36} gap={8} border="line" borders="tb"><Button kind="quiet" size="sm" icon="chevron-left" label="Issue before" off={no <= 1 || !stories.some(s => s.issue < no)} onPress={() => setShow(no - 1)} /><Text size="sm">No. {no}</Text><Button kind="quiet" size="sm" icon="chevron-right" label="Next issue" off={!old} onPress={() => setShow(no + 1 >= issue ? null : no + 1)} /><Space /><Text size="sm">{old ? 'From the archive' : `${d} ${M[m - 1]} ${y}`}</Text>{!small && <><Space /><Text size="sm">{words} words, free to family</Text></>}</Row>
        <Main w="fill" align="start" gap={small ? 18 : 32}>
          <Col w={small ? 'fill' : col * 2 + 32} gap={14}>
            {lead ? <Col w="fill" gap={12} {...press(lead)}><Text font="title" size={small ? 34 : 54} weight={700} leading={1.06} track={small ? -.4 : -1}>{lead.head || 'The big story has no headline'}</Text>
              {PICS[lead.pic] && <Draw w={small ? W : col * 2 + 32} h={(small ? W : col * 2 + 32) * .4} view={[300, 120]}>{PICS[lead.pic]}</Draw>}
              {small ? <Col w="fill" gap={8}>{text(lead.words, 16)}</Col> : <Row w="fill" align="start" gap={32}><Col w={col} gap={8}>{text(halves.slice(0, cut).join('\n'), 16)}</Col><Col w={col} gap={8}>{text(halves.slice(cut).join('\n'), 16)}{lead.by && <Text size="sm" italic color="muted">{lead.by}</Text>}</Col></Row>}</Col>
              : <Col w="fill" gap={12} pad={[0, 40]}><Text font="title" size={small ? 32 : 46} weight={700} leading={1.1}>{old ? 'Nothing on the front page' : 'What is the big story?'}</Text>{!old && <Button kind="primary" size="lg" onPress={() => add('lead')}>Write it</Button>}</Col>}
          </Col>
          <Col w={small ? 'fill' : col} gap={12} border="line" borders={small ? 't' : 'l'} pad={small ? [0, 16, 0, 0] : [0, 0, 0, 24]}>{of('news').map(story)}{!of('news').length && <Text color="muted" italic>No other news.</Text>}</Col>
        </Main>
        {of('notice').length > 0 && <Grid cols={small ? 1 : 3} gap={small ? 10 : 32}>{of('notice').map(s => <Col key={s.id} w="fill" gap={3} pad={[14, 11]} border="line" {...press(s)}><Text weight={700} color="accent">{s.head || 'Notice'}</Text>{text(s.words, 15)}<Text size="sm" italic color="muted">{s.by}</Text></Col>)}</Grid>}
        {!old && <Row w="fill" gap={8} wrap><Button icon="plus" h={small ? 44 : 36} onPress={() => add('news')}>News</Button><Button icon="plus" h={small ? 44 : 36} onPress={() => add('notice')}>Notice</Button><Space /><Button kind="primary" h={small ? 44 : 36} off={!now1.length} onPress={() => { setIssue(issue + 1); setShow(null); app.notify(`Number ${issue} is out. The next page is empty.`) }}>Close number {issue}</Button></Row>}
      </Col>
      {e && <Dialog title={{ lead: 'The big story', news: 'News', notice: 'Notice' }[e.part]} w={560} onClose={() => setEdit(null)} actions={<><Button kind="danger" onPress={() => { stories.remove(e.id); setEdit(null) }}>Take it out</Button><Button kind="primary" onPress={() => setEdit(null)}>Done</Button></>}>
        <Col w="fill" gap={12}><Input w="fill" placeholder="Headline" value={e.head} onChange={head => stories.put(e.id, { head })} /><Input w="fill" lines={7} placeholder="What happened" value={e.words} onChange={words => stories.put(e.id, { words })} /><Input w="fill" placeholder="Written by" value={e.by} onChange={by => stories.put(e.id, { by })} />
          {e.part === 'lead' && <Choice options={[{ value: 'boat', label: 'Boat' }, { value: 'house', label: 'House' }, { value: 'cake', label: 'Cake' }, { value: 'none', label: 'No picture' }]} value={e.pic} onChange={pic => stories.put(e.id, { pic })} />}</Col></Dialog>}
    </Col>)
}
