export const page = { title: 'Regex margin', icon: 'quote', about: 'A pattern, the text it reads, and notes in the margin', style: {
  colors: { bg: '#fbfaf5', surface: '#fbfaf5', raised: '#efece1', line: '#d9d4c5', text: '#1d1b17', muted: '#6f6a5e', accent: '#c8321a', onAccent: '#ffffff' },
  fonts: { body: 'serif', title: 'serif' }, sizes: { xs: 12, sm: 14, md: 16 }, radius: { control: 0, card: 0 } } }
export const samples = { './patterns': [
  { name: 'Dates, taken apart', p: '(?<year>\\d{4})-(?<month>\\d{2})-(?<day>\\d{2})', f: 'g' }, { name: 'Mail addresses', p: '[\\w.+-]+@[\\w-]+\\.[\\w.]+', f: 'gi' },
  { name: 'Version numbers', p: '\\bv?(\\d+)\\.(\\d+)\\.(\\d+)\\b', f: 'g' } ] }
const TEXT = 'Release 4.2.0 went out on 2026-11-30.\nThe rollback to v4.1.7 took until 2026-12-01, and Ilse (ilse.brandt@harbour.example) wrote the report.\nTwo invoices are open, both due 2027-01-15.\nQuestions go to billing@harbour.example.'
const INKS = ['#ffd9a8', '#cfe3b4', '#bfdcea', '#f3c6cf'], FLAGS = { g: 'all of them', i: 'any case', m: 'lines apart', s: 'dot takes line ends' }
const ESC = { d: 'a digit', D: 'anything but a digit', w: 'a letter, digit or underscore', W: 'anything else than those', s: 'a space, tab or line end', S: 'anything but a space', b: 'the edge of a word', n: 'a line end', t: 'a tab' }
const OPEN = { '(?:': 'a group that is not kept', '(?=': 'only if this follows', '(?!': 'only if this does not follow', '(?<=': 'only if this stands before', '(?<!': 'only if this does not stand before' }
const times = q => { const lazy = q.length > 1 && q.endsWith('?') ? ', as few as it can' : '', m = q.match(/^\{(\d+)(,?)(\d*)\}/); return (q[0] === '*' ? 'none or more of it' : q[0] === '+' ? 'one or more of it' : q[0] === '?' ? 'once or not at all' : m[3] ? `${m[1]} to ${m[3]} times` : m[2] ? `${m[1]} times or more` : `exactly ${m[1]} times`) + lazy }
// Cuts a pattern into parts, each with its meaning and depth.
function read(p) {
  const out = []; let i = 0, deep = 0, kept = 0
  while (i < p.length) {
    const s = p.slice(i); let m, says, at = deep
    if ((m = s.match(/^\\k<(\w+)>/))) says = `the same as ${m[1]} found`
    else if ((m = s.match(/^\\(u[\da-f]{4}|x[\da-f]{2}|.)/i))) says = m[1].length > 1 ? `the character ${m[1].slice(1).toUpperCase()}` : ESC[m[1]] ?? (/\d/.test(m[1]) ? `the same as group ${m[1]} found` : `the sign ${m[1]} itself`)
    else if ((m = s.match(/^\[(\^?)((?:\\.|[^\]\\])*)\]/))) says = `${m[1] ? 'any one character except' : 'one of'} ${m[2].replace(/\\([dws])/g, (_, k) => ` ${ESC[k]} `).replace(/(\w)-(\w)/g, '$1 to $2 ').trim() || 'nothing'}`
    else if ((m = s.match(/^\(\?<([a-z_]\w*)>/i))) { says = `keep as ${m[1]}, group ${++kept}`; deep++ }
    else if ((m = s.match(/^\(\?(<?[=!]|:)/))) { says = OPEN[m[0]]; deep++ }
    else if ((m = s.match(/^\(/))) { says = `keep as group ${++kept}`; deep++ }
    else if ((m = s.match(/^\)/))) { deep = Math.max(0, deep - 1); at = deep; says = 'the group ends' }
    else if ((m = s.match(/^([*+?]|\{\d+,?\d*\})\??/))) says = times(m[0])
    else if ((m = s.match(/^[\^$.|]/))) says = { '^': 'the start', $: 'the end', '.': 'any character' }[m[0]] ?? 'or else'
    else { m = s.match(/^[^\\[({*+?^$.|)]+(?![*+?{])|^[^]/); says = `the ${m[0].length > 1 ? 'words' : 'sign'} “${m[0]}”` }
    out.push({ t: m[0], says, at }); i += m[0].length
  }
  return out
}
function find(p, f, text) {
  try { const re = new RegExp(p, f.includes('g') ? f : f + 'g'), out = []; if (!p) return { out }
    for (const m of text.matchAll(re)) { out.push({ at: m.index, t: m[0], kept: m.slice(1), names: Object.keys(m.groups ?? {}) }); if (!f.includes('g') || out.length > 99) break }
    return { out } } catch (e) { return { out: [], error: e.message.replace(/^Invalid regular expression:\s*/, '') } }
}
const Head = ({ n, children }) => <Row w="fill" gap={12} pad={[6, 0, 0, 0]} border="text" borders="t"><Text size="sm" color="accent" italic>{n}</Text><Text size="sm" italic grow>{children[0]}</Text>{children[1]}</Row>

export default function RegexMargin() {
  const n = screen.narrow, kept = useRecords('./patterns')
  const [p, setP] = useSaved('pattern', '(?<year>\\d{4})-(?<month>\\d{2})-(?<day>\\d{2})')
  const [f, setF] = useSaved('flags', 'g')
  const [text, setText] = useSaved('text', TEXT)
  const [to, setTo] = useSaved('to', '$<day>.$<month>.$<year>')
  const [edit, setEdit] = useState(false)
  const [name, setName] = useState('')
  const { out, error } = useMemo(() => find(p, f, text), [p, f, text]), parts = useMemo(() => read(p), [p])
  let at = 0; const runs = []
  out.forEach((m, i) => { if (m.at > at) runs.push(text.slice(at, m.at)); if (m.t) runs.push(<Text key={i} bg={INKS[i % 4]}>{m.t}</Text>); at = m.at + m.t.length }); runs.push(text.slice(at))
  const line = m => text.slice(0, m.at).split('\n').length, made = () => { try { return text.replace(new RegExp(p, f), to) } catch { return text } }
  const keep = () => { if (p) kept.add({ name: name.trim() || p.slice(0, 24), p, f }); setName('') }
  return (
    <Col w="fill" minH={screen.height} pad={n ? [18, 20] : [56, 40]} gap={n ? 24 : 32}>
      <Col w="fill" gap={12}>
        <Row w="fill" gap={n ? 4 : 12}>
          <Text font="mono" size={n ? 24 : 42} color="accent">/</Text>
          <Entry grow label="Pattern" placeholder="a pattern" font="mono" size={n ? 17 : p.length > 44 ? 22 : 30} value={p} onChange={setP} />
          <Text font="mono" size={n ? 24 : 42} color="accent">/{f}</Text>
        </Row>
        <Row w="fill" gap={n ? 14 : 24} wrap>
          {Object.keys(FLAGS).map(k => <Row key={k} gap={6} minH={n ? 40 : 28} label={FLAGS[k]} onPress={() => setF(f.includes(k) ? f.replace(k, '') : f + k)}><Text font="mono" size="sm" weight={700} color={f.includes(k) ? 'accent' : 'muted'}>{k}</Text><Text size="sm" color={f.includes(k) ? 'text' : 'muted'}>{FLAGS[k]}</Text></Row>)}
          <Text size="sm" italic color={error ? 'accent' : 'muted'}>{error ? error : `${out.length} ${out.length === 1 ? 'match' : 'matches'}`}</Text>
        </Row>
      </Col>
      <Row w="fill" gap={n ? 24 : 44} align="start" wrap={n}>
        <Col w={n ? '100%' : undefined} grow={!n} gap={12}>
          <Head n="1">Text{<Text size="sm" color="accent" label={edit ? 'Show the matches' : 'Change the text'} onPress={() => setEdit(!edit)}>{edit ? 'Show the matches' : 'Change the text'}</Text>}</Head>
          {edit ? <Entry w="fill" lines={9} label="Text" size={n ? 16 : 19} value={text} onChange={setText} bg="raised" pad={12} /> : <Text w="fill" size={n ? 17 : 20} leading={1.75}>{runs}</Text>}
          <Row w="fill" gap={10} pad={[12, 0, 0, 0]}><Text size="sm" italic color="muted">Replace with</Text><Entry grow label="Replace with" font="mono" size="sm" value={to} onChange={setTo} placeholder="nothing" border="line" pad={[8, 6]} /></Row>
          <Text w="fill" size="sm" color="muted" leading={1.6} lines={6}>{made()}</Text>
        </Col>
        <Col w={n ? '100%' : 250} gap={14}>
          <Head n="2">In the margin{null}</Head>
          {out.slice(0, 8).map((m, i) => (
            <Col key={i} w="fill" gap={3} pad={[8, 0, 0, 0]}><Row w="fill" gap={8}><Col w={10} h={10} bg={INKS[i % 4]} /><Text grow font="mono" size="sm" lines={1}>{m.t || 'an empty match'}</Text><Text size="xs" color="muted">line {line(m)}, {m.at}</Text></Row>
              {m.kept.length > 0 && <Text size="xs" color="muted" leading={1.5}>{m.kept.map((g, k) => `${m.names.length === m.kept.length ? m.names[k] : k + 1} ${g ?? 'nothing'}`).join(',  ')}</Text>}</Col>))}
          {out.length > 8 && <Text size="sm" italic color="muted">{out.length - 8} more</Text>}
          {!out.length && <Text size="sm" italic color="muted">{error ? 'The pattern is unfinished.' : 'Nothing in the text fits the pattern.'}</Text>}
        </Col>
        <Col w={n ? '100%' : 330} gap={0}>
          <Head n="3">How it reads{null}</Head>
          {parts.slice(0, 26).map((q, i) => <Row key={i} w="fill" gap={12} align="start" pad={[4, 0]}><Text w={n ? 110 : 104} font="mono" size="sm" color="accent" lines={1}>{' '.repeat(q.at)}{q.t}</Text><Text grow size="sm">{q.says}</Text></Row>)}
        </Col>
      </Row>
      <Col w="fill" gap={8}>
        <Head n="4">Kept patterns{null}</Head>
        <Grid minCol={n ? 300 : 250} gap={[28, 4]}>
          {kept.map(k => <Row key={k.id} w="fill" minH={42} gap={8}><Col grow label={k.name} onPress={() => { setP(k.p); setF(k.f) }}><Text size="sm" lines={1}>{k.name}</Text><Text font="mono" size="xs" color="muted" lines={1}>{k.p}</Text></Col><Icon name="close" size={14} color="muted" label={`Remove ${k.name}`} onPress={() => kept.remove(k.id)} /></Row>)}
          <Row w="fill" minH={42} gap={8} border="line" borders="b"><Entry grow size="sm" label="Name" placeholder="Name this pattern" value={name} onChange={setName} onEnter={keep} /><Icon name="plus" size={16} color="accent" label="Keep this pattern" onPress={keep} /></Row>
        </Grid>
      </Col>
    </Col>
  )
}
