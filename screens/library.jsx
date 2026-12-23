import { footRadius } from 'kit/layout'
import { count, thousands } from 'kit/words'

// Apps to start from: found by words or topic, shown as they are, opened to try, and kept as a page that is then one's own.
export const page = { title: 'Library', icon: 'grid', about: 'Apps to open, keep and change' }

const LOOKS = [['#f4efe6', '#fffaf1', '#2a241c', '#7b6f5e', '#b4542a', '#dccfb9'], ['#0f1420', '#171e2e', '#e9eefb', '#8b98b8', '#6ea8fe', '#27314a'], ['#ffffff', '#f5f6f4', '#17201a', '#66736a', '#1f7a4d', '#dfe5e0'], ['#1a1210', '#251a17', '#f6e9e2', '#b39a8e', '#f08a5d', '#3b2a25'], ['#eef1f6', '#ffffff', '#1c2333', '#69738a', '#3f51d9', '#d3d9e6'], ['#fbf3f4', '#ffffff', '#33171d', '#8a6a70', '#c23a5b', '#ecd6da'], ['#101512', '#18201b', '#dff0e4', '#88a392', '#8fd6a3', '#26332b'], ['#f7f3d8', '#fffdf0', '#2b2a1a', '#77745a', '#8a7a00', '#e0dab0']]
const APPS = `Money|receipt|Invoices|What is sent, due and paid;Money|wallet|Monthly budget|What is left in each envelope;Money|coins|Split a bill|Who owes what after a trip;Money|trending-up|Net worth|One number, and how it moved;Money|percent|Loan planner|What paying more now saves later;Money|credit-card|Subscriptions|What renews, and when
Health|activity|Running log|Distance, pace and the week so far;Health|moon|Sleep|Hours, and how the night was;Health|dumbbell|Strength plan|Sets, weights and the next session;Health|drop|Water|Glasses today;Health|pill|Medicine times|What to take, and what was taken;Health|heart-pulse|Blood pressure|Readings and where they tend to
Time|timer|Focus timer|Work, rest and what got done;Time|hourglass|Countdown|Days left until what matters;Time|calendar|Week plan|Seven columns, one page;Time|globe|World clock|Who is awake now;Time|alarm|Intervals|Rounds and rests, called out
Kitchen|utensils|Recipe book|Ingredients scale with the guests;Kitchen|cart|Shopping list|Grouped by aisle;Kitchen|coffee|Pour-over|Water, bloom and time;Kitchen|bread|Sourdough|Feed, fold and bake times;Kitchen|wine|Cellar|What to drink, and when
Work|board|Kanban|Cards by stage;Work|users|One-on-ones|What to raise next time;Work|target|Goals|Quarter by quarter;Work|note|Meeting notes|Decisions first;Work|bug|Bug list|Worst first;Work|rocket|Launch checklist|What is left, by owner
Music|music|Metronome|Keep time, tap a tempo;Music|sliders|Drum machine|Sixteen steps, eight sounds;Music|mic|Setlist|Songs, keys and length;Music|radio|Tuner notes|Strings and their pitch
Learning|brain|Flashcards|Shown again just before you forget;Learning|book|Reading list|Pages a day until done;Learning|graduation|Grades|What is needed for the mark you want;Learning|pen|Vocabulary|Ten words a day
Home|leaf|Plants|Who needs water today;Home|wrench|Repairs|What broke, who fixed it, what it cost;Home|key|House manual|What a guest needs to know;Home|box|Moving boxes|What is in each, and where it goes
Games|puzzle|Sudoku|With notes and undo;Games|chess|Chess clock|Two sides, increments;Games|dice|Dice roller|Any dice, with the history;Games|gamepad|Snake|Best score kept`
const SHIPS = { Kanban: 'apps/board', Metronome: 'apps/metronome' }
export const library = APPS.split(/[;\n]/).map((l, i) => {
  const [topic, icon, title, about] = l.split('|'), [bg, surface, text, muted, accent, line] = LOOKS[(i * 5 + title.length) % LOOKS.length], id = title.toLowerCase().replaceAll(' ', '-')
  return { id, path: SHIPS[title] ?? 'apps/' + id, title, icon, about, topic, dark: bg[1] < '3', look: { bg, surface, text, muted, accent, line }, kept: title === 'Metronome' ? 'metronome' : undefined }
})
const TOPICS = [...new Set(library.map(a => a.topic))]
export const samples = {
  library, topics: TOPICS.map(t => ({ id: t, title: t, count: library.filter(a => a.topic === t).length })),
  pages: [{ id: 'board', title: 'Launch board', icon: 'board', order: 1 }, { id: 'metronome', title: 'Metronome', icon: 'music', order: 3 }],
}

// ---- pictures

const HERE = { bg: 'bg', surface: 'surface', text: 'text', muted: 'muted', accent: 'accent', line: 'line' }
const near = v => Math.round(v * 10) / 10
// A bar with round corners as a part of a path. All bars of one colour are one shape: there are many covers on the screen.
const bar = (x, y, w, h, r) => { const q = near(Math.min(r, h / 2, w / 2)), a = `a${q} ${q} 0 0 1`; return `M${near(x + q)} ${near(y)}h${near(w - 2 * q)}${a} ${q} ${q}v${near(h - 2 * q)}${a} ${-q} ${q}h${near(2 * q - w)}${a} ${-q} ${-q}v${near(2 * q - h)}${a} ${q} ${-q}z` }
const PARTS = [
  (o, m, u, top, wide) => [0.5, 0.36, 0.58, 0.42, 0.3].forEach((v, i) => { const y = top + i * 9 * u; o[i === 1 ? 'accent' : 'line'] += bar(m, y, 4 * u, 4 * u, u); o.muted += bar(m + 8 * u, y + 0.9 * u, wide * v, 2.2 * u, u) }),
  (o, m, u, top, wide, h) => [0.35, 0.6, 0.48, 0.8, 0.66, 0.95, 0.74].forEach((v, i) => { const high = v * (h - top - m); o[i === 5 ? 'accent' : 'line'] += bar(m + i * wide / 7, h - m - high, wide / 7 - 2 * u, high, u) }),
  (o, m, u, top, wide, h) => [0.12, 0.17, 0.1, 0.15, 0.12, 0.18].forEach((v, i) => { const x = m + (i % 3) * (wide + 3 * u) / 3, y = top + Math.floor(i / 3) * (h - top - m + 3 * u) / 2; o.surface += bar(x, y, (wide - 6 * u) / 3, (h - top - m - 3 * u) / 2, 1.6 * u); o[i ? 'muted' : 'accent'] += bar(x + 3 * u, y + 4 * u, wide * v, 2.2 * u, u) }),
]
// Stands for a page until its code is here: its colours, and a composition that is always the same for the same name.
export function Cover({ look = HERE, name = '', w, h }) {
  const c = { ...HERE, ...look }, m = w * 0.09, u = w / 100, kind = [...name].reduce((n, x) => n + x.charCodeAt(0), name.length) % 4
  const o = { surface: '', line: '', muted: '', text: bar(m, m, (w - 2 * m) * 0.34, 4.4 * u, u), accent: '' }, r = Math.min(w, h) * 0.24, y = h / 2 + 5 * u
  if (kind < 3) PARTS[kind](o, m, u, m + 13 * u, w - 2 * m, h); else o.text += bar(w / 2 - 7 * u, h / 2 + 3 * u, 14 * u, 4 * u, u)
  return (
    <Draw w={w} h={h} bg={c.bg}>
      {['surface', 'line', 'muted', 'text', 'accent'].map(k => o[k] && <Path key={k} d={o[k]} fill={c[k]} />)}
      {kind === 3 && <Circle cx={w / 2} cy={y} r={r} stroke={c.line} strokeW={3 * u} />}
      {kind === 3 && <Arc cx={w / 2} cy={y} r={r} from={-90} to={150} stroke={c.accent} strokeW={3 * u} />}
    </Draw>
  )
}

// A page as it looks, small. `of` is a row of `library` or `pages`.
export function Picture({ of, w, view = [960, 640], h }) {
  const s = useStyle(), high = h ?? Math.round(w * view[1] / view[0])
  return <Preview page={of.path ?? ''} w={w} h={high} view={view} radius="card" border="line" borderW={s.line} label={of.title}><Cover look={of.look} name={of.title} w={w} h={high} /></Preview>
}

export function AppCard({ app: a, w, view, onPress }) {
  if (!a) return <Col w={w} h={Math.round(w * view[1] / view[0])} radius="card" bg="raised/50" />
  return (
    <Col w={w} gap={10} label={`${a.title}: ${a.about}`} hover={{ opacity: 0.86 }} onPress={onPress}>
      <Picture of={a} w={w} view={view} />
      <Col w="fill" gap={1} pad={[2, 0]}>
        <Row w="fill" gap={6}><Text size="sm" weight={useStyle().weights.title} lines={1}>{a.title}</Text>{a.kept && <Icon name="check" size={13} color="accent" label="Kept" />}</Row>
        <Text size="sm" color="muted" lines={1}>{a.about}</Text>
      </Col>
    </Col>
  )
}

// ---- the page

export function TopicList({ topics, topic, total, onChange }) {
  const row = (id, title, n) => (
    <Row key={title} w="fill" h={30} gap={8} pad={[10, 0]} radius="control" bg={topic === id ? 'raised' : undefined} hover={{ bg: 'raised' }} label={title} onPress={() => onChange(id)}>
      <Text size="sm" grow lines={1} weight={topic === id ? 500 : 400} color={topic === id ? 'text' : 'text/80'}>{title}</Text>
      <Text size="xs" color="muted">{thousands(n)}</Text>
    </Row>
  )
  return <Scroll w={184} h="fill" gap={1} pad={[0, 0, 24, 0]}>{row('', 'All', total)}{topics.map(t => row(t.id, t.title, t.count))}</Scroll>
}

export function TopicChips({ topics, topic, onChange }) {
  return (
    <Scroll dir="x" w="fill" h={40} gap={6} align="center">
      {[{ id: '', title: 'All' }, ...topics].map(t => (
        <Row key={t.id} w="hug" h={34} pad={[14, 0]} radius="pill" bg={topic === t.id ? 'text' : 'raised'} label={t.title} onPress={() => onChange(t.id)}>
          <Text size="sm" weight={500} lines={1} color={topic === t.id ? 'bg' : 'text'}>{t.title}</Text>
        </Row>
      ))}
    </Scroll>
  )
}

export function LibraryHead({ q, onChange, n, pad }) {
  const s = useStyle(), phone = screen.narrow
  const field = <Input icon="search" label="Search the library" placeholder="Search the library" value={q} onChange={onChange} w={phone ? 'fill' : 300} end={q ? <Icon name="close" size={14} color="muted" label="Clear" onPress={() => onChange('')} /> : null} />
  if (phone) return <Col w="fill" gap={10} pad={[14, pad, 8, pad]}>{field}</Col>
  return (
    <Row w="fill" gap={16} pad={[28, pad, 22, pad]}>
      <Text size="title" font="title" weight={s.weights.title} leading={1.15}>Library</Text>
      <Text color="muted" grow>{count(n, 'app')}</Text>
      {field}
    </Row>
  )
}

export default function Library() {
  const topics = useRecords('topics'), [q, setQ] = useState(app.params.q ?? '')
  const [topic, setTopic] = useState(app.params.topic ?? '')
  const [open, setOpen] = useState(null)
  const apps = useRecords('library', topic ? { find: q, where: { topic } } : { find: q })
  const phone = screen.narrow, rail = screen.width >= 900, pad = phone ? 16 : 32, view = phone ? [390, 500] : [960, 640]
  const wide = screen.width - (rail ? 184 + pad + 8 + pad - 16 : 0)
  const at = open === null ? -1 : Math.min(open, apps.length - 1)
  const total = topics.reduce((n, t) => n + t.count, 0)
  return (
    <Col w="fill" h={screen.height} gap={0}>
      <LibraryHead q={q} onChange={v => { setQ(v); setOpen(null) }} n={apps.length} pad={pad} />
      {!rail && <Col w="fill" pad={[0, 0, 12, pad]}><TopicChips topics={topics} topic={topic} onChange={setTopic} /></Col>}
      <Row w="fill" h="fill" gap={8} pad={rail ? [0, 0, 0, pad] : 0} align="stretch">
        {rail && <TopicList topics={topics} topic={topic} total={total} onChange={setTopic} />}
        {apps.length ? <Tiles key={topic} count={apps.length} w={wide} pad={rail ? 16 : pad} minW={phone ? 150 : 236} gap={phone ? 14 : 22} rowGap={26} itemH={w => Math.round(w * view[1] / view[0]) + 50} item={(i, w) => <AppCard key={apps[i]?.id} app={apps[i]} w={w} view={view} onPress={() => setOpen(i)} />} />
          : <NothingFound q={q} />}
      </Row>
      {at >= 0 && apps[at] && <AppPanel app={apps[at]} onClose={() => setOpen(null)} onNext={by => setOpen((at + by + apps.length) % apps.length)} />}
    </Col>
  )
}

export function NothingFound({ q }) {
  return <Empty icon="search" title={q ? `Nothing for “${q}”` : 'Nothing here yet'} action={q && <Button kind="primary" onPress={() => app.ask(`Make a page: ${q}`)}>Ask an agent to make it</Button>}>{q ? 'Try fewer words, or have it made for you.' : undefined}</Empty>
}

// One app: how it looks wide and on a phone, and what to do with it.
export function AppPanel({ app: a, onClose, onNext }) {
  const s = useStyle(), phone = screen.narrow
  const wide = Math.min(1000, screen.width - 64), big = phone ? screen.width - 40 : Math.round((wide - 24 * 2 - 16) * 0.765), high = phone ? Math.round(big * 1.1) : Math.round(big * 2 / 3)
  useKey('left', () => onNext(-1)); useKey('right', () => onNext(1))
  return (
    <Layer dim place={phone ? 'bottom' : 'center'} onClose={onClose}>
      <Scroll w={phone ? screen.width : wide} maxH={screen.height - (phone ? 40 : 32)} gap={20} pad={phone ? [20, 20, 28, 20] : 24} bg="surface" border="line" borderW={s.line} radius={phone ? footRadius(s) : 'card'} shadow="pop" frost={28} enter="rise">
        <Row w="fill" gap={4}>
          <Col grow gap={2}><Text size="xl" font="title" weight={s.weights.title} lines={1}>{a.title}</Text><Text color="muted" lines={2}>{a.about}</Text></Col>
          {!phone && <><Button kind="quiet" icon="chevron-left" label="The one before" onPress={() => onNext(-1)} /><Button kind="quiet" icon="chevron-right" label="The next one" onPress={() => onNext(1)} /></>}
          <Button kind="quiet" icon="close" label="Close" onPress={onClose} />
        </Row>
        <Row w="fill" gap={16} align="start">
          <Picture of={a} w={big} h={high} view={phone ? [390, 429] : [1200, 800]} />
          {!phone && <Picture of={a} w={Math.round(high * 390 / 844)} h={high} view={[390, 844]} />}
        </Row>
        <AppActions app={a} onClose={onClose} />
      </Scroll>
    </Layer>
  )
}

export function AppActions({ app: a, onClose }) {
  const pages = useRecords('pages', { sort: 'order' }).filter(p => !p.ships && !p.hidden)
  const [words, setWords] = useState('')
  const keep = more => { app.do('keep', { app: a.path, ...more }); onClose() }
  const phone = screen.narrow
  return (
    <Row w="fill" gap={8} wrap={phone}>
      {a.kept ? <Button kind="primary" onPress={() => app.open(a.kept)}>Open your page</Button> : <Button kind="primary" onPress={() => keep()}>Keep as a page</Button>}
      <Button onPress={() => app.open(a.path)}>Try it</Button>
      {pages.length > 0 && <Select w={168} value={null} placeholder="In place of" label="Put it in place of a page" options={pages.map(p => ({ value: p.id, label: p.title }))} onChange={id => keep({ instead: id })} />}
      <Input wide={phone} grow={!phone} label="Keep it and change it" placeholder="Keep it, and change…" value={words} onChange={setWords} onEnter={() => words.trim() && keep({ ask: words.trim() })}
        end={words.trim() ? <Icon name="arrow-up" size={16} color="accent" label="Keep and change" onPress={() => keep({ ask: words.trim() })} /> : null} />
    </Row>
  )
}

// Further pictures for the lab.
export const states = { 'one app': { params: { q: 'metronome' }, press: ['Metronome: Keep time, tap a tempo'] }, 'nothing there': { records: { library: [] } } }
