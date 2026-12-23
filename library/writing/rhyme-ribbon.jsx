export const page = { title: 'Rhyme ribbons', icon: 'flag', about: 'A poem with its rhymes tied together', style: {
  dark: false, colors: { bg: '#f6d9d5', surface: '#fbeae6', raised: '#efc6c0', line: '#dba69f', text: '#26203a', muted: '#6d5566', accent: '#26203a', onAccent: '#fbeae6' },
  fonts: { body: 'didone', title: 'didone' }, radius: { control: 22, card: 0 } } }
export const samples = { './poems': [
  { title: 'Moving day', lines: ['We carried out the kitchen chairs', 'and stood them in the falling rain,', 'then went and sat upon the stairs', 'to hear the empty rooms again.', 'The van was late. The street was slow.', 'You found a coin behind the door', 'and said that it was time to go,', 'and stayed a quarter hour more.'].map(text => ({ text, as: '' })) },
  { title: 'Gull', lines: ['A gull walked in the baker’s shop', 'and nobody told it to leave,'].map(text => ({ text, as: '' })) } ] }
const INKS = ['#d23a2e', '#1f6f8b', '#a8660a', '#5b3b8c', '#2f7d4f', '#c2447e', '#26203a']
const WORDS = 'day way say grey stay away weigh rain again train pain plain lane sea free tree me key be night light write white sight bite sky by high why fly go slow know snow below so door more floor shore war four chairs stairs airs shares hour flower power tower heart part start art stone alone bone home known hand land stand sand leave eve sleeve grieve sing thing ring bring string old cold gold hold told moon soon tune June spoon true blue you new through town down brown crown sound ground round found found year hear near fear clear head bread said red dead love above glove shop stop drop top time rhyme climb lime'.split(' ')
const FIX = [[/ough$/, 'oo'], [/(eigh|ey|ay|ei)$/, 'A'], [/(ain|ane|eign|gain)$/, 'An'], [/(oor|ore|our|or|ar)s?$/, m => m === 'our' || m[0] === 'o' ? 'Or' : m], [/ower$/, 'our'], [/(airs?|ares?|ears?|eres?)$/, m => m[0] === 'e' ? 'Er' : 'Air'], [/(ight|ite|yte)$/, 'It'], [/(igh|ie|y|uy|ye)$/, 'I'], [/(oe|ow|o)$/, 'O'], [/(ee|ea|ey|e)$/, 'E'], [/(ime|yme|imb)$/, 'Im'], [/(eave|eeve|ieve|eve)$/, 'Ev'], [/(aid|ead|ed)$/, 'ed'], [/(ue|ew|ou|oo)$/, 'U'], [/(oon|une)$/, 'Un'], [/(one|own|oan)$/, 'On']]
const soundOf = text => {
  const w = text.toLowerCase().replace(/[^a-z\s]/g, '').trim().split(/\s+/).at(-1) ?? ''
  for (const [re, to] of FIX) { const m = w.match(re); if (m) return typeof to === 'string' ? to : to(m[0]) }
  return w.match(/[aeiouy]+[^aeiouy]*$/)?.[0] ?? w
}
export default function RhymeRibbons() {
  const poems = useRecords('./poems')
  const [open, setOpen] = useSaved('open', null)
  const [at, setAt] = useState(0)
  const poem = poems.get(open) ?? poems[0], lines = poem?.lines ?? [], ROW = screen.narrow ? 46 : 54, gutter = screen.narrow ? 46 : 230
  const set = l => poems.put(poem.id, { lines: l }), sounds = [], keys = lines.map(l => l.text.trim() ? l.as || soundOf(l.text) : null)
  for (const k of keys) if (k && !sounds.includes(k)) sounds.push(k)
  const letter = i => keys[i] === null ? '' : String.fromCharCode(65 + sounds.indexOf(keys[i])), ink = i => INKS[sounds.indexOf(keys[i]) % INKS.length]
  const pairs = keys.flatMap((k, i) => { const j = k === null ? -1 : keys.indexOf(k, i + 1); return j < 0 ? [] : [[i, j]] })
  const here = Math.min(at, lines.length - 1), last = lines[here]?.text.trim().split(/\s+/).at(-1)?.toLowerCase().replace(/[^a-z]/g, ''), offers = last ? WORDS.filter(w => soundOf(w) === keys[here] && w !== last) : []
  // A letter pressed by hand ties this line to the next sound along.
  const tie = i => { const n = sounds.indexOf(keys[i]) + 1; set(lines.with(i, { ...lines[i], as: lines[i].as && n >= sounds.length ? '' : sounds[n % sounds.length] })) }
  const Side = screen.narrow ? Col : Row
  return (
    <Col w="fill" minH={screen.height} pad={screen.narrow ? [18, 22] : [72, 48]} gap={screen.narrow ? 20 : 30}>
      <Side w="fill" gap={screen.narrow ? 6 : 18}>
        <Entry w={screen.narrow ? 'fill' : 460} size={screen.narrow ? 34 : 52} weight={700} value={poem?.title ?? ''} onChange={title => poem && poems.put(poem.id, { title })} label="Title" placeholder="Untitled" />
        <Row grow={!screen.narrow} w="fill" gap={16} wrap justify={screen.narrow ? 'start' : 'end'}>{poems.map(p => p.id !== poem?.id && <Text key={p.id} size={17} italic color="muted" onPress={() => { setOpen(p.id); setAt(0) }}>{p.title || 'Untitled'}</Text>)}
          <Button kind="outline" icon="plus" onPress={() => { setOpen(poems.add({ title: '', lines: [{ text: '', as: '' }] })); setAt(0) }}>New poem</Button>{poem && <Button kind="quiet" icon="trash" label="Remove poem" onPress={() => { poems.remove(poem.id); setOpen(null) }} />}</Row>
      </Side>
      {poem && <Row w="fill" maxW={900} align="start" gap={screen.narrow ? 2 : 16}>
        <Col grow gap={0}>{lines.map((l, i) => (
          <Row key={i} w="fill" h={ROW} gap={8}>
            <Entry grow size={screen.narrow ? 15 : 25} value={l.text} onChange={text => { setAt(i); set(lines.with(i, { ...l, text })) }} onEnter={() => { set(lines.toSpliced(i + 1, 0, { text: '', as: '' })); setAt(i + 1) }} focus={i === here} label={`Line ${i + 1}`} placeholder="A line" />
            {!l.text && lines.length > 1 && <Icon name="close" size={16} color="muted" label="Remove line" onPress={() => set(lines.toSpliced(i, 1))} />}
            {keys[i] && <Col w={36} h={36} radius={18} align="center" justify="center" bg={ink(i)} onPress={() => { setAt(i); tie(i) }} label={`Rhyme ${letter(i)}`} motion="smooth"><Text size={17} weight={700} color="#ffffff">{letter(i)}</Text></Col>}
          </Row>))}
          <Row h={52}><Button kind="quiet" icon="plus" onPress={() => { set([...lines, { text: '', as: '' }]); setAt(lines.length) }}>A line</Button></Row>
        </Col>
        <Draw w={gutter} h={Math.max(1, lines.length) * ROW} label="Which lines rhyme">
          {pairs.map(([i, j]) => { const y1 = (i + 0.5) * ROW, y2 = (j + 0.5) * ROW, x = Math.min(gutter - 8, (j - i) * (screen.narrow ? 10 : 56) + 8) * 1.3; return <Path key={i} d={`M2 ${y1}C${x} ${y1} ${x} ${y2} 2 ${y2}`} stroke={ink(i)} strokeW={screen.narrow ? 5 : 11} opacity={0.88} motion="smooth" /> })}
        </Draw>
      </Row>}
      {!poem && <Text size={24} italic color="muted">No poem here. Start one and end a line on a word that has friends.</Text>}
      {offers.length > 0 && <Col gap={8}><Text size={16} italic color="muted">Ties with “{last}”</Text><Row w="fill" wrap gap={18}>{offers.slice(0, 12).map((w, i) => <Text key={w + i} size={screen.narrow ? 21 : 26} color={ink(here)} onPress={() => { set([...lines, { text: '… ' + w, as: '' }]); setAt(lines.length) }}>{w}</Text>)}</Row></Col>}
    </Col>
  )
}
