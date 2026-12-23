export const page = { title: 'Blue pencil', icon: 'edit', about: 'Mark up a page the way editors do, then read the fair copy', style: {
  dark: false, colors: { bg: '#2a5bd7', surface: '#ffffff', raised: '#e6edff', line: '#c3d1f5', text: '#15171c', muted: '#5f6678', accent: '#2a5bd7', onAccent: '#ffffff', bad: '#a8321f' },
  fonts: { body: 'sans', title: 'type' }, radius: { control: 8, card: 0 } } }
const TOOLS = { cut: ['Cut', 'Take the word out'], add: ['Insert', 'Put words after it'], swap: ['Swap', 'Change places with the next word'], cap: ['Capital', 'Turn the first letter round'], join: ['Close up', 'Join it to the next word'], para: ['New line', 'Begin a paragraph here'] }
const PAGE = 'the harbour master was was a careful man, and he kept careful records of of everything that came in to the harbour. He did not like Surprises. On the morning of the storm he had already wrote the date in the book when window the broke. It is said that he finished the line before he looked up, which everybody agreed was very typical of him, and of the harbour.'
export const samples = { './pages': [{ title: 'Harbour, page 1', text: PAGE, marks: { 0: { k: 'cap' }, 3: { k: 'cut' }, 14: { k: 'cut' }, 18: { k: 'join' }, 26: { k: 'cap' }, 35: { k: 'add', t: 'written' }, 36: { k: 'cut' }, 43: { k: 'swap' }, 46: { k: 'para' }, 62: { k: 'cut' } } }] }
const flip = w => { const i = [...w].findIndex(c => /[A-Za-zÀ-ž]/.test(c)); return i < 0 ? w : w.slice(0, i) + (w[i] === w[i].toUpperCase() ? w[i].toLowerCase() : w[i].toUpperCase()) + w.slice(i + 1) }
const fair = (words, marks) => {
  const l = words.map((w, i) => ({ w, i, m: marks[i] }))
  for (let i = 0; i < l.length - 1; i++) if (l[i].m?.k === 'swap') { [l[i], l[i + 1]] = [l[i + 1], l[i]]; i++ }
  let out = ''
  for (const { w, m } of l) { if (m?.k === 'cut') continue; if (m?.k === 'para') out = out.trimEnd() + '\n\n'; out += (m?.k === 'cap' ? flip(w) : w) + (m?.k === 'add' && m.t.trim() ? ' ' + m.t.trim() : '') + (m?.k === 'join' ? '' : ' ') }
  return out.trim()
}
export default function BluePencil() {
  const pages = useRecords('./pages')
  const [open, setOpen] = useState(null)
  const [tool, setTool] = useState('cut')
  const [clean, setClean] = useState(false)
  const [adding, setAdding] = useState(null)
  const [text, setText] = useState('')
  const [paste, setPaste] = useState(null)
  const p = pages.get(open) ?? pages[0], words = p ? p.text.split(/\s+/).filter(Boolean) : [], marks = p?.marks ?? {}, count = Object.keys(marks).length, copy = fair(words, marks), size = screen.narrow ? 17 : 21
  const set = (i, m) => { const next = { ...marks }; if (m) next[i] = m; else delete next[i]; pages.put(p.id, { marks: next }) }
  const press = i => { if (marks[i]?.k === tool) return set(i, null); if (tool === 'add') { setAdding(i); return setText('') } if ((tool === 'swap' || tool === 'join') && i === words.length - 1) return; set(i, { k: tool }) }
  const insert = () => { if (text.trim()) set(adding, { k: 'add', t: text.trim() }); setAdding(null) }
  // What the pencil leaves around a word.
  const show = (w, i) => {
    const k = marks[i]?.k, was = marks[i - 1]?.k === 'swap', on = () => press(i), Mark = p => <Text color="accent" weight={700} onPress={on} {...p} />
    return (
      <Fragment key={i}>
        {k === 'para' && <Mark>¶ </Mark>}{k === 'swap' && <Mark>(</Mark>}
        <Text onPress={on} strike={k === 'cut'} underline={k === 'cap'} color={k === 'cut' || k === 'cap' ? 'accent' : undefined} weight={k === 'cap' ? 700 : undefined} bg={k === 'swap' || was ? 'raised' : undefined}>{w}</Text>
        {was && <Mark>)</Mark>}{k === 'swap' && <Mark> ⇄</Mark>}{k === 'join' && <Mark>‿</Mark>}{k === 'add' && <Mark font="hand" size={size + 8}> ‸{marks[i].t}</Mark>}{' '}
      </Fragment>)
  }
  const Side = screen.narrow ? Col : Row
  return (
    <Side w="fill" minH={screen.height} align="start" justify="center" pad={screen.narrow ? [10, 14, 40, 10] : [44, 40, 60, 40]} gap={screen.narrow ? 14 : 34}>
      <Col w={screen.narrow ? 'fill' : 236} gap={screen.narrow ? 10 : 22}>
        <Text size={screen.narrow ? 30 : 58} weight={700} leading={1} color="#ffffff">{clean ? 'Fair copy' : `${count} ${count === 1 ? 'mark' : 'marks'}`}</Text>
        <Grid cols={screen.narrow ? 3 : 1} gap={screen.narrow ? 6 : 2}>
          {Object.entries(TOOLS).map(([k, [name, about]]) => <Col key={k} pad={screen.narrow ? [12, 9] : [16, 10]} radius={8} bg={tool === k ? '#ffffff' : '#ffffff1c'} onPress={() => { setTool(k); setClean(false) }} label={about} motion="smooth"><Text size={16} weight={700} color={tool === k ? 'accent' : '#ffffff'}>{name}</Text>{!screen.narrow && <Text size={14} color={tool === k ? 'muted' : '#e2eaff'}>{about}</Text>}</Col>)}
        </Grid>
        <Row gap={8} wrap><Button bg="#ffffff" border="#ffffff" color="accent" icon={clean ? 'edit' : 'eye'} onPress={() => setClean(!clean)}>{clean ? 'Back to the marks' : 'Read it clean'}</Button><Button bg="accent" border="#ffffff" color="#ffffff" icon="copy" label="Copy the fair copy" onPress={() => app.copy(copy)} /></Row>
      </Col>
      <Col grow={!screen.narrow} maxW={760} w={screen.narrow ? 'fill' : undefined} minH={screen.narrow ? 460 : 712} bg="surface" pad={screen.narrow ? [20, 22] : [70, 56]} gap={24} shadow={{ y: 18, blur: 44, color: '#0b1c5277' }}>
        <Row w="fill" gap={10}>{p ? <Entry grow font="type" size={17} color="muted" value={p.title} onChange={title => pages.put(p.id, { title })} label="Name of the page" placeholder="Name of the page" /> : <Text grow>No page</Text>}
          <Menu items={[...pages.filter(x => x.id !== p?.id).map(x => ({ label: x.title || 'Untitled', icon: 'file', onPress: () => setOpen(x.id) })), { label: 'A new page', icon: 'plus', onPress: () => setPaste('') }, count > 0 && { label: 'Accept every mark', icon: 'check', onPress: () => pages.put(p.id, { text: copy, marks: {} }) }, p && { label: 'Throw this page away', icon: 'trash', danger: true, onPress: () => { pages.remove(p.id); setOpen(null) } }]} /></Row>
        {clean ? copy.split('\n\n').map((t, i) => <Text key={i} font="type" size={size} leading={1.7}>{t}</Text>) : <Text font="type" size={size} leading={2.05}>{words.map(show)}</Text>}
        {!p && <Button kind="primary" onPress={() => setPaste('')}>Paste a page to work on</Button>}
      </Col>
      {adding !== null && <Dialog title={`After “${words[adding]}”`} onClose={() => setAdding(null)} actions={<Button kind="primary" off={!text.trim()} onPress={insert}>Insert</Button>}><Input focus placeholder="The missing words" value={text} onChange={setText} onEnter={insert} /></Dialog>}
      {paste !== null && <Dialog title="A page to mark" onClose={() => setPaste(null)} actions={<Button kind="primary" off={!paste.trim()} onPress={() => { setOpen(pages.add({ title: 'Untitled', text: paste.trim(), marks: {} })); setPaste(null) }}>Take up the pencil</Button>}><Input focus lines={8} placeholder="Up to a page of text" value={paste} onChange={v => setPaste(v.slice(0, 4000))} /></Dialog>}
    </Side>
  )
}
