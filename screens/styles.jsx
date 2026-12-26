import { bar } from 'kit/layout'
import { count } from 'kit/words'
import { PasteButton, SITE } from 'screens/paste'
import { style as night } from 'styles/night'

// How all of Vampi looks. Pressing a style puts it on at once, everywhere, on this device only; the bar at the foot keeps it or goes back.
export const page = { title: 'Styles', icon: 'palette', about: 'Choose how all of Vampi looks' }
const c = (bg, surface, raised, line, text, muted, accent, onAccent) => ({ bg, surface, raised, line, text, muted, accent, onAccent })
export const samples = {
  session: [{ id: 'this', env_name: 'Studio', link: 'online' }], settings: [{ id: 'look', style: 'night' }],
  styles: [
    { id: 'night', title: 'Night', about: 'Near black, warm greys and one deep red', dark: true, style: {} },
    { id: 'day', title: 'Day', about: 'Warm white, ink and one deep red', style: { colors: c('#f6f5f3', '#fdfcfb', '#eceae7', '#dedbd6', '#1c1a18', '#6b6661', '#b5122f', '#ffffff') } },
  ],
}

// Made here, or pasted: what the page looks like with more of them.
const MANY = [...samples.styles,
  { id: 'harbour', title: 'Harbour', about: 'Slate blue and brass', dark: true, own: true, style: { colors: c('#0e1520', '#141d2b', '#1d293b', '#2a384e', '#e6edf7', '#8fa0b8', '#d9a441', '#1b1405') } },
  { id: 'news', title: 'Newspaper', about: 'Ink, rules and serifs', own: true, style: { colors: c('#f6f2ea', '#f6f2ea', '#e9e3d6', '#1f1d1a', '#1a1816', '#625c52', '#8c1c13', '#fbf7ef'), fonts: { body: 'serif', title: 'didone' }, weights: { title: 700, label: 600 }, radius: { control: 0, card: 0 } } },
  { id: 'brutal', title: 'Brutal', about: 'Thick lines, hard shadows, no curves', own: true, parts: ['Button', 'Card'], style: { colors: c('#f3efe2', '#ffffff', '#ffe14d', '#111111', '#111111', '#55524a', '#ff4d2e', '#111111'), fonts: { body: 'grotesk', title: 'black' }, radius: { control: 0, card: 0 }, line: 2 } },
  { id: 'term', title: 'Terminal', about: 'Green on black, one font', dark: true, own: true, parts: ['Sidebar', 'Button'], style: { colors: c('#050805', '#081008', '#0f2212', '#1f4a28', '#8dfba4', '#4fae66', '#8dfba4', '#041006'), fonts: { body: 'mono', title: 'mono' }, weights: { title: 500, label: 400 }, radius: { control: 0, card: 0 } } },
  { id: 'glass', title: 'Glass', about: 'Frosted panes over dusk', dark: true, own: true, style: { colors: c({ from: '#233048', to: '#5b3b58', angle: 150 }, '#ffffff17', '#ffffff26', '#ffffff2e', '#f7f4f8', '#dcd5e0', '#f5c6a5', '#2a1c1d'), fonts: { body: 'geo', title: 'geo' }, radius: { control: 14, card: 24 } } },
]

const over = (a, b) => { const o = { ...a }; for (const [k, v] of Object.entries(b ?? {})) o[k] = v && typeof v === 'object' && !Array.isArray(v) && !v.from && a[k] && typeof a[k] === 'object' && !a[k].from ? over(a[k], v) : v; return o }
// Each style laid over Night, once: the grid is drawn often.
const laid = new Map(), whole = one => { if (!one.style) return night; if (laid.size > 200) laid.clear(); if (!laid.has(one.style)) laid.set(one.style, over(night, one.style)); return laid.get(one.style) }

// A small Vampi in this style: the sidebar, a page, words, a button and a chart. Only boxes and text, so the style in force
// adds nothing to it.
export function StyleSample({ w, h }) {
  const s = useStyle(), r = Math.min(s.radius.card, 14), side = Math.round(w * 0.27), corner = Math.min(s.radius.control, 9)
  const lines = [26, 34, 22, 30, 18], dot = Math.min(corner, 2), at = i => i * 18, wide = side - 14
  const heights = [10, 17, 13, 24, 20], up = i => bar(i * 13, 24 - heights[i], 5, heights[i], dot)
  return (
    <Row w={w} h={h} gap={0} align="stretch" bg="bg" clip radius="card" border="line" borderW={s.line}>
      <Col w={side} pad={[12, 6, 8, 8]}>
        <Draw w={wide} h={87}>
          <Path d={bar(0, at(1), wide, 15, Math.min(corner, 5))} fill="raised" />
          <Path d={lines.map((n, i) => i === 1 ? '' : bar(5, at(i) + 5, 5, 5, dot) + bar(15, at(i) + 6, n, 3, 1.5)).join('')} fill="muted" />
          <Path d={bar(5, at(1) + 5, 5, 5, dot)} fill="accent" />
          <Path d={bar(15, at(1) + 6, lines[1], 3, 1.5)} fill="text" />
        </Draw>
      </Col>
      <Col grow h="fill" gap={7} pad={[12, 11]} bg="surface" border="line" borderW={s.line} borders="l">
        <Text size={Math.min(19, s.sizes.title * 0.66)} font="title" weight={s.weights.title} lines={1} leading={1.15} color="text">Monday</Text>
        <Text size={11} font="body" color="muted" lines={1}>Three things are due today</Text>
        <Space />
        <Row w="fill" gap={8} align="end">
          <Row w="hug" h={22} pad={[10, 0]} radius={Math.min(corner, 11)} bg="accent"><Text size={10.5} font="body" weight={s.weights.label} color="onAccent" lines={1}>Add</Text></Row>
          <Row w="hug" h={22} pad={[10, 0]} radius={Math.min(corner, 11)} bg="raised" border="line" borderW={Math.min(s.line, 1.5)}><Text size={10.5} font="body" weight={s.weights.label} color="text" lines={1}>Later</Text></Row>
          <Space />
          <Draw w={57} h={24}><Path d={[0, 1, 2, 4].map(up).join('')} fill="line" /><Path d={up(3)} fill="accent" /></Draw>
        </Row>
      </Col>
    </Row>
  )
}

export function StyleCard({ style: one, w, worn, onPress }) {
  const h = Math.round(w * 0.56), s = useStyle()
  return (
    <Col w={w} gap={8} label={`${one.title}: ${one.about}`} hover={{ opacity: 0.92 }} onPress={onPress}>
      <Styled with={whole(one)}><StyleSample w={w} h={h} /></Styled>
      <Row w="fill" gap={8} align="start">
        <Col grow gap={1}><Text size="sm" weight={s.weights.title} lines={1}>{one.title}</Text><Text size="sm" color="muted" lines={1}>{one.about}</Text></Col>
        {worn && <Badge tone={worn === 'Trying' ? 'accent' : worn === 'Active' ? 'good' : undefined}>{worn}</Badge>}
      </Row>
      <Row w="fill" gap={6}>
        <Button kind="plain" size="sm" icon="sliders" label={`Customize ${one.title} in Studio`} onPress={() => app.open('screens/style-studio', { from: one.id })}>Customize in Studio</Button>
        <Space />
        <Button kind="quiet" size="sm" icon="copy" label={`Copy ${one.title}`} tip="Copy style" onPress={() => app.do('copy_out', { style: one.id })} />
      </Row>
    </Col>
  )
}

export function StyleAsk() {
  const [words, setWords] = useState('')
  const make = () => { if (words.trim()) { app.ask(`Make a style for all of Vampi: ${words.trim()}`); setWords('') } }
  return (
    <Row w={screen.narrow ? 'fill' : 500} gap={8}>
      <Input grow label="Describe a style" placeholder={screen.narrow ? 'Describe a style' : 'Describe a style, and have it made'} value={words} onChange={setWords} onEnter={make} />
      <Button kind="primary" off={!words.trim()} onPress={make}>Make</Button>
    </Row>
  )
}

// Stands after the last one: where others come from.
export function MoreStyles({ w }) {
  const s = useStyle()
  return (
    <Col w={w} h={Math.round(w * 0.56)} gap={12} pad={20} radius="card" border="line" borderW={s.line} bg="surface/50" justify="center">
      <Col w="fill" gap={2}><Text weight={s.weights.title}>More styles</Text><Text size="sm" color="muted" lines={2}>Build your own in Style Studio, or paste one from the website.</Text></Col>
      <Row w="fill" gap={8} wrap><Button size="sm" kind="primary" icon="sliders" onPress={() => app.open('screens/style-studio')}>Style Studio</Button><PasteButton size="sm" /><Button size="sm" kind="quiet" iconEnd="external" label="Find styles on the website" onPress={() => app.link(SITE)}>Website</Button></Row>
    </Col>
  )
}

const KINDS = [['', 'All'], ['dark', 'Dark'], ['light', 'Light']]
const matchesStyle = (x, q) => {
  if (!q) return true
  const hay = `${x.id ?? ''} ${x.title ?? ''} ${x.about ?? ''} ${(x.parts ?? []).join(' ')}`.toLowerCase()
  return q.split(/\s+/).every(tok => hay.includes(tok))
}

export default function Styles() {
  const s = useStyle(), here = useRecord('session', 'this'), worn = useRecord('settings', 'look')?.style ?? 'night'
  const [kind, setKind] = useState('')
  const [query, setQuery] = useState('')
  const have = useRecords('styles'), q = query.trim().toLowerCase()
  const kinds = have.some(x => x.own) ? [...KINDS, ['mine', 'Yours']] : KINDS
  const all = have.filter(x => (!kind || (kind === 'mine' ? x.own : !!x.dark === (kind === 'dark'))) && matchesStyle(x, q))
  const phone = screen.narrow, pad = phone ? 16 : 32, n = all.length + 1
  const filtering = !!kind || !!q
  return (
    <Col w="fill" h={screen.height} gap={0}>
      <Col w="fill" gap={phone ? 12 : 16} pad={[phone ? 14 : 28, pad, 16, pad]}>
        {!phone && <Row w="fill" gap={16}><Col grow gap={4}><Text size="title" font="title" weight={s.weights.title} leading={1.15}>Styles</Text><Text color="muted">Press one to put it on. Nothing is kept until you say so.</Text></Col><Button kind="plain" icon="sliders" onPress={() => app.open('screens/style-studio')}>Style Studio</Button><StyleAsk /></Row>}
        {phone && <Col w="fill" gap={10}><StyleAsk /><Button wide kind="plain" icon="sliders" onPress={() => app.open('screens/style-studio')}>Open Style Studio</Button></Col>}
        <Row w="fill" gap={10} wrap>
          <Input w={phone ? 'fill' : 260} icon="search" label="Search styles" placeholder="Search styles" value={query} onChange={setQuery}
            end={query ? <Icon name="close" size={14} color="muted" label="Clear search" onPress={() => setQuery('')} /> : undefined} />
          <Choice size="sm" wide={phone} value={kind} onChange={setKind} options={kinds.map(([value, label]) => ({ value, label }))} />
          {!phone && <Space />}
          <Text size="xs" color="muted">{filtering ? `${all.length} of ${count(have.length, 'style')}` : count(have.length, 'style')}</Text>
        </Row>
      </Col>
      {all.length === 0 ? (
        <Col w="fill" grow align="center" justify="center" pad={pad}>
          <Empty icon="search" title="No matching styles" action={<Button size="sm" onPress={() => { setQuery(''); setKind('') }}>Clear filters</Button>}>
            Try another search term or switch between All, Dark and Light.
          </Empty>
        </Col>
      ) : (
        <Tiles key={`${kind}:${q}`} count={n} w={screen.width} pad={pad} minW={phone ? 300 : n < 5 ? 320 : 250} gap={24} itemH={w => Math.round(w * 0.56) + (phone ? 104 : 94)} item={(i, w) => {
          const x = all[i]
          if (i === n - 1) return <MoreStyles key="more" w={w} />
          return x ? <StyleCard key={x.id} style={x} w={w} worn={here?.trying === x.id ? 'Trying' : x.id === worn ? 'Active' : ''} onPress={() => app.do('try_style', { style: x.id === worn ? undefined : x.id })} /> : null
        }} />
      )}
    </Col>
  )
}

// Stands under the page while a style is tried, so that it can be seen on every page before it is kept.
export function TryBar() {
  const here = useRecord('session', 'this'), one = useRecord('styles', here?.trying ?? ''), s = useStyle()
  if (!here?.trying) return null
  return (
    <Row w="fill" minH={52} gap={8} pad={screen.narrow ? [16, 6] : [8, 0, 0, 10]} border={screen.narrow ? 'line' : undefined} borders="t" enter="rise">
      <Icon name="palette" size={16} color="muted" />
      <Text size="sm" grow lines={2}><Text weight={s.weights.title}>{one?.title ?? 'A new style'}</Text><Text color="muted">{screen.narrow ? '' : '  You are trying it. Look around, then decide.'}</Text></Text>
      {!screen.narrow && <Button size="sm" kind="quiet" icon="sliders" onPress={() => app.open('screens/style-studio', { from: here.trying })}>Customize in Studio</Button>}
      <Button size="sm" kind="quiet" onPress={() => app.do('try_style', {})}>Go back</Button>
      <Button size="sm" kind="primary" onPress={() => app.setStyle(here.trying)}>Keep it</Button>
    </Row>
  )
}

// Further pictures for the lab.
export const states = { trying: { records: { session: [{ id: 'this', env_name: 'Studio', link: 'online', trying: 'day' }] } }, many: { records: { styles: MANY } } }
