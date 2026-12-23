export const page = { title: 'Release gazette', icon: 'newspaper', about: 'Commit lines in, release notes out', style: {
  dark: false, colors: { bg: '#fbe9dd', surface: '#fbe9dd', raised: '#f3d8c7', line: '#d9b7a3', text: '#23150f', muted: '#7a5a4c', accent: '#8c1c3a', onAccent: '#ffffff' },
  fonts: { body: 'serif', title: 'didone' }, sizes: { xs: 12, sm: 14, md: 16, lg: 19, xl: 25, title: 34, hero: 76 }, radius: { control: 0, card: 0 } } }
const FIRST = `feat(reports): export any table as CSV (#812)
feat(login): sign in with a passkey (#799)
fix(invoices): totals no longer round each line (#820)
fix: sessions end when the password changes (#815)
perf(search): results come from the new index, four times as fast (#806)
feat(api)!: pages follow a cursor instead of a number (#790)
chore: bump the test runner
docs(api): explain the cursor
fix(mobile): the menu closes after a choice (#823)
refactor(orders): one place for prices`
const SECTIONS = [['break', 'Before you update'], ['feat', 'New'], ['perf', 'Faster'], ['fix', 'Repaired'], ['docs', 'Handbook']], HIDE = ['chore', 'refactor', 'test', 'ci', 'build', 'style']
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s
// Reads `type(scope)!: words (#12)`. Anything else is kept as unsorted.
const read = l => { const m = l.trim().replace(/^[-*]?\s*([\da-f]{7,40}\s+)?/, '').match(/^(\w+)(?:\(([^)]+)\))?(!)?:\s*(.+?)(?:\s*\(#(\d+)\))?$/); return m ? { type: m[1].toLowerCase(), scope: m[2], hard: !!m[3] || /BREAKING/.test(l), say: cap(m[4]), pr: m[5] } : { type: '?', say: cap(l.trim()) } }
const bump = (v, l) => { const p = v.replace(/^v/, '').split('.').map(x => parseInt(x) || 0), [a = 0, b = 0, c = 0] = p; return l.some(x => x.hard) ? [`${a + 1}.0.0`, 'a change breaks older clients'] : l.some(x => x.type === 'feat') ? [`${a}.${b + 1}.0`, 'something is new'] : [`${a}.${b}.${c + 1}`, 'only repairs'] }

export default function ReleaseGazette() {
  const n = screen.narrow
  const [text, setText] = useSaved('commits', FIRST)
  const [last, setLast] = useSaved('last', '4.1.7')
  const [own, setOwn] = useSaved('words', {})
  const [out, setOut] = useSaved('out', [])
  const [lead, setLead] = useSaved('lead', 'Passkeys arrive, tables can leave as CSV, and search has a new engine.')
  const [edit, setEdit] = useState(null)
  const all = text.split('\n').map((l, i) => l.trim() && { key: l.trim(), ...read(l) }).filter(Boolean), [next, why] = bump(last, all), kept = all.filter(c => !out.includes(c.key)), inside = kept.filter(c => HIDE.includes(c.type) && !c.hard)
  const of = k => kept.filter(c => k === 'break' ? c.hard : !c.hard && (c.type === k || (k === 'feat' && c.type === '?'))), say = c => own[c.key] ?? c.say
  const day = new Date(today()), date = `${day.getUTCDate()} ${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][day.getUTCMonth()]} ${day.getUTCFullYear()}`
  const md = `## ${next} (${today()})\n\n${lead ? lead + '\n\n' : ''}${SECTIONS.filter(([k]) => of(k).length).map(([k, t]) => `### ${t}\n\n${of(k).map(c => `- ${say(c)}${c.pr ? ` (#${c.pr})` : ''}`).join('\n')}`).join('\n\n')}\n`
  const Item = ({ c }) => edit === c.key ? <Entry w="fill" lines={2} focus label="Words" value={say(c)} onChange={v => setOwn({ ...own, [c.key]: v })} onEnter={() => setEdit(null)} bg="raised" pad={8} /> : (
    <Row w="fill" gap={8} align="start"><Text grow leading={1.5} label={`Change ${c.say}`} onPress={() => setEdit(c.key)}>{c.scope && <Text weight={600}>{cap(c.scope)}. </Text>}{say(c)}{c.pr && <Text size="xs" color="muted">{`  ${c.pr}`}</Text>}</Text><Icon name="close" size={13} color="line" label={`Leave out ${c.say}`} onPress={() => { setOut([...out, c.key]); setEdit(null) }} /></Row>)
  const Part = ({ k, title, big }) => of(k).length > 0 && <Col w="fill" gap={10}><Text font="title" size={big ? 'xl' : 'lg'} weight={700} color={k === 'break' ? 'accent' : 'text'}>{title}</Text>{of(k).map(c => <Item key={c.key} c={c} />)}</Col>
  const breaks = of('break').length > 0
  return (
    <Row w="fill" minH={screen.height} gap={0} align="stretch" wrap={n}>
      <Col w={n ? '100%' : undefined} grow={!n} pad={n ? [18, 22] : [52, 34]} gap={n ? 18 : 22}>
        <Row w="fill" border="text" borders="tb" pad={[0, 7]}><Text grow size="sm" italic>{date}</Text><Text size="sm" italic>After {last}</Text></Row>
        <Text font="title" size={n ? 76 : 128} weight={800} leading={0.95} track={-3}>{next}</Text>
        <Entry w="fill" lines={2} label="Opening words" placeholder="One sentence that says what this release is for" font="serif" size={n ? 20 : 26} value={lead} onChange={setLead} pad={0} />
        <Row w="fill" gap={n ? 22 : 36} align="start" wrap={n} border="text" borders="t" pad={[20, 0, 0, 0]}>
          <Col w={n ? '100%' : undefined} grow={!n} gap={24}><Part k="feat" title="New" big /></Col>
          <Col w={n ? '100%' : undefined} grow={!n} gap={24}><Part k="fix" title="Repaired" /><Part k="perf" title="Faster" /><Part k="docs" title="Handbook" /></Col>
          {breaks && <Col w={n ? '100%' : 210} pad={[12, 0, 0, 0]} border="accent" borders="t" borderW={4}><Part k="break" title="Before you update" /></Col>}
        </Row>
        {!kept.length && <Text italic color="muted">There is nothing to announce. Put commit lines in the column beside this.</Text>}
      </Col>
      <Col w={n ? '100%' : 360} bg="raised" pad={n ? [18, 22] : [28, 34]} gap={14}>
        <Row w="fill" gap={10}><Text grow size="sm">The version before</Text><Entry w={90} align="end" label="Version before" value={last} onChange={setLast} border="line" bg="bg" pad={[8, 5]} /></Row>
        <Text size="sm" color="muted">The next one is {next}, because {why}.</Text>
        <Entry w="fill" lines={n ? 12 : 19} font="mono" size={12} label="Commits" placeholder="feat(login): sign in with a passkey (#799)" value={text} onChange={setText} bg="bg" pad={12} />
        <Text size="sm" color="muted">{inside.length ? `${inside.length} kept inside the house: ${[...new Set(inside.map(c => c.type))].join(', ')}.` : 'Every line is shown to readers.'}</Text>
        {out.some(k => all.some(c => c.key === k)) && <Text size="sm" color="accent" underline label="Bring back what was left out" onPress={() => setOut([])}>Bring back what was left out</Text>}
        <Row gap={8} wrap><Button kind="primary" icon="copy" onPress={() => app.copy(md)}>Copy as Markdown</Button><Button kind="quiet" onPress={() => { setText(''); setOwn({}); setOut([]); setLast(next); setLead('') }}>Begin the next</Button></Row>
      </Col>
    </Row>
  )
}
