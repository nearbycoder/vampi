export const page = { title: 'Snippet shelf', icon: 'code', about: 'Code worth keeping, found by its tags' }
export const samples = { './snippets': [
  { name: 'Wait until it is quiet', lang: 'js', tags: 'timing, browser', used: 14, code: 'export function debounce(run, ms = {{wait}}) {\n  let timer\n  return (...args) => {\n    clearTimeout(timer)\n    timer = setTimeout(() => run(...args), ms)\n  }\n}', note: 'For search fields and window sizes. Use a throttle for scrolling.' },
  { name: 'Newest row of each group', lang: 'sql', tags: 'postgres, report', used: 9, code: 'select distinct on ({{group}}) *\nfrom {{table}}\norder by {{group}}, created_at desc;', note: 'Needs an index on the group and the date.' },
  { name: 'Find what fills the disk', lang: 'sh', tags: 'server, disk', used: 21, code: 'du -xh {{folder}} --max-depth=2 2>/dev/null \\\n  | sort -rh | head -20', note: '' },
  { name: 'Retry with longer and longer waits', lang: 'py', tags: 'timing, network', used: 5, code: 'import random, time\n\ndef retry(call, tries={{tries}}, first=0.2):\n    for n in range(tries):\n        try:\n            return call()\n        except OSError:\n            if n == tries - 1:\n                raise\n            time.sleep(first * 2 ** n * random.random())', note: 'The random part keeps clients from coming back together.' },
  { name: 'Undo the last commit, keep the work', lang: 'sh', tags: 'git', used: 33, code: 'git reset --soft HEAD~1', note: '' },
  { name: 'Centre in both directions', lang: 'css', tags: 'layout, browser', used: 17, code: '.{{name}} {\n  display: grid;\n  place-items: center;\n}', note: '' } ] }
const WORDS = 'export|function|return|let|const|var|if|else|for|while|import|from|as|def|try|except|raise|class|new|await|async|in|range|select|distinct|on|order|by|desc|asc|where|join|group|limit|insert|into|update|set|and|or|not|null|true|false|None|True|False|do|done|then|fi|pub|fn|use|match|struct|impl|type|interface'
// Cuts code into comments, strings, blanks, numbers and words, to give each its own colour.
const RE = new RegExp(`(\\{\\{\\s*\\w+\\s*\\}\\})|(\\/\\/[^\\n]*|(?:^|\\s)#[^\\n]*|--\\s[^\\n]*|\\/\\*[^]*?\\*\\/)|("(?:[^"\\\\\\n]|\\\\.)*"|'(?:[^'\\\\\\n]|\\\\.)*')|\\b(${WORDS})\\b|\\b(\\d[\\d.]*)\\b`, 'g')
const INK = [null, 'accent', 'muted', 'good', null, 'warn']
const tagsOf = s => (s.tags ?? '').split(',').map(t => t.trim().toLowerCase()).filter(Boolean)

export default function SnippetShelf() {
  const n = screen.narrow, all = useRecords('./snippets')
  const [at, setAt] = useSaved('at', 's1')
  const [q, setQ] = useState('')
  const [tag, setTag] = useState(null)
  const [edit, setEdit] = useState(false)
  const [fills, setFills] = useSaved('blanks', { wait: '250', tries: '5' })
  const words = q.toLowerCase().split(/\s+/).filter(Boolean), list = all.filter(s => (!tag || tagsOf(s).includes(tag)) && words.every(w => `${s.name} ${s.tags} ${s.code} ${s.lang}`.toLowerCase().includes(w))).sort((a, b) => b.used - a.used), s = list.find(x => x.id === at) ?? (edit ? all.get(at) : null) ?? list[0]
  const tags = Object.entries(all.flatMap(tagsOf).reduce((o, t) => ({ ...o, [t]: (o[t] ?? 0) + 1 }), {})).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])), set = f => all.put(s.id, f)
  const blanks = s ? [...new Set([...s.code.matchAll(/\{\{\s*(\w+)\s*\}\}/g)].map(m => m[1]))] : [], full = s ? s.code.replace(/\{\{\s*(\w+)\s*\}\}/g, (m, k) => fills[k] || m) : ''
  const runs = text => { const out = []; let i = 0; for (const m of text.matchAll(RE)) { if (m.index > i) out.push(text.slice(i, m.index)); const k = m.findIndex((v, j) => j && v !== undefined), v = k === 1 ? fills[m[0].replace(/[{}\s]/g, '')] || m[0] : m[0]; out.push(<Text key={m.index} color={INK[k] ?? 'text'} weight={k === 4 || k === 1 ? 700 : 400} mono size={n ? 13 : 15}>{v}</Text>); i = m.index + m[0].length } out.push(text.slice(i)); return out }
  const make = () => { setAt(all.add({ name: 'New snippet', lang: 'js', tags: tag ?? '', used: 0, code: '', note: '' })); setEdit(true); setQ('') }, copy = () => { app.copy(full); set({ used: (s.used ?? 0) + 1 }) }
  useKey('down', () => { const i = list.indexOf(s); if (list[i + 1]) setAt(list[i + 1].id) }); useKey('up', () => { const i = list.indexOf(s); if (list[i - 1]) setAt(list[i - 1].id) })
  return (
    <Row w="fill" h={n ? undefined : screen.height} minH={screen.height} align="stretch" gap={0} wrap={n}>
      <Col w={n ? '100%' : 330} border="line" borders={n ? 'b' : 'r'} gap={0}>
        <Row w="fill" gap={8} pad={n ? 14 : [20, 18]}><Input icon="search" placeholder="Name, tag or code" value={q} onChange={setQ} /><Button kind="primary" icon="plus" label="New snippet" onPress={make} /></Row>
        <Row w="fill" gap={[14, 4]} wrap pad={n ? [14, 0, 10, 14] : [0, 20, 14, 20]}>{tags.map(([t, c]) => <Row key={t} gap={4} minH={n ? 40 : 24} label={t} onPress={() => setTag(tag === t ? null : t)}><Text size="sm" weight={tag === t ? 700 : 400} color={tag === t ? 'accent' : 'muted'}>{t}</Text><Text size="xs" color="muted">{c}</Text></Row>)}</Row>
        <Scroll w="fill" h={n ? undefined : 'fill'} maxH={n ? 300 : undefined} gap={0}>{list.map(x => <Row key={x.id} w="fill" gap={12} pad={[20, 11]} border="line" borders="t" bg={x.id === s?.id ? 'raised' : undefined} label={x.name} onPress={() => { setAt(x.id); setEdit(false) }}><Text w={30} mono size="xs" color={x.id === s?.id ? 'accent' : 'muted'}>{x.lang}</Text><Text grow lines={1} weight={500}>{x.name}</Text><Text size="xs" color="muted">{x.used}</Text></Row>)}{!list.length && <Empty icon="code" title="Nothing on this shelf">{tag ? `No snippet has the tag ${tag} and these words.` : 'Keep the first piece of code.'}</Empty>}</Scroll>
      </Col>
      {s && <Scroll w={n ? '100%' : undefined} grow={!n} h={n ? undefined : 'fill'} pad={n ? 16 : [52, 44]} gap={n ? 18 : 26}>
        <Row w="fill" gap={12} align="start" wrap={n}>{edit ? <Entry grow label="Name" size={n ? 24 : 34} weight={600} value={s.name} onChange={v => set({ name: v })} pad={0} minW={n ? 300 : 0} /> : <Text grow minW={n ? 340 : 0} size={n ? 24 : 34} weight={600} leading={1.15} track={-0.4}>{s.name}</Text>}<Row gap={8}><Button icon={edit ? 'check' : 'edit'} onPress={() => setEdit(!edit)}>{edit ? 'Done' : 'Edit'}</Button><Button kind="primary" icon="copy" onPress={copy}>Copy</Button></Row></Row>
        {edit && <Row w="fill" gap={10}><Input w={80} label="Language" placeholder="js" value={s.lang} onChange={v => set({ lang: v })} /><Input label="Tags" placeholder="tags, with commas" value={s.tags} onChange={v => set({ tags: v })} /></Row>}
        {edit ? <Input lines={14} label="Code" font="mono" size={14} placeholder="Write {{name}} where something has to be filled in" value={s.code} onChange={v => set({ code: v })} /> : <Row w="fill" gap={n ? 12 : 22} align="start"><Text w={24} mono size={n ? 13 : 15} leading={1.75} color="muted" align="end">{s.code.split('\n').map((_, i) => i + 1).join('\n')}</Text><Scroll dir="x" grow><Text mono size={n ? 13 : 15} leading={1.75}>{runs(s.code)}</Text></Scroll></Row>}
        {blanks.length > 0 && <Col w="fill" gap={10} border="line" borders="t" pad={[0, 18]}><Text size="sm" color="muted">Fill in before you copy</Text><Row w="fill" gap={12} wrap>{blanks.map(b => <Input key={b} w={n ? 160 : 190} label={b} placeholder={b} value={fills[b] ?? ''} onChange={v => setFills({ ...fills, [b]: v })} end={<Text size="xs" color="muted">{b}</Text>} />)}</Row></Col>}
        {edit ? <Input label="Note" lines={2} placeholder="When to use it, and when not" value={s.note} onChange={v => set({ note: v })} /> : s.note && <Text size="lg" color="muted" leading={1.55} maxW={620}>{s.note}</Text>}
        {edit && <Button kind="danger" icon="trash" onPress={() => { all.remove(s.id); setEdit(false) }}>Remove this snippet</Button>}
      </Scroll>}
    </Row>
  )
}
