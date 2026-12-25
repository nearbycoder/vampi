import { footRadius } from 'kit/layout'
import { ago, count } from 'kit/words'
import { Cover } from 'screens/pictures'
import { StyleSample } from 'screens/styles'
import { style as night } from 'styles/night'

// In-App App & Style Gallery: browse 1,000+ mini apps and 100+ styles with instant search,
// topic/tag filters, live previews, one-click Install, Remix with Agent, and signed Publish.
export const page = { title: 'Gallery', icon: 'grid', about: 'Browse, install, remix and share apps and styles' }

const T = 1798018860000
const APP_TOPICS = ['all', 'work', 'time', 'money', 'health', 'home', 'kitchen', 'people', 'learning', 'writing', 'travel', 'music', 'studio', 'science', 'sport', 'puzzles', 'arcade', 'code', 'control']
const STYLE_TAGS = ['all', 'dark', 'light', 'minimal', 'bold', 'calm', 'paper', 'print', 'vintage', 'craft', 'computer', 'geometric', 'nature', 'playful', 'colourful']

const over = (a, b) => {
  const o = { ...a }
  for (const [k, v] of Object.entries(b ?? {})) {
    o[k] = v && typeof v === 'object' && !Array.isArray(v) && !v.from && a[k] && typeof a[k] === 'object' && !a[k].from ? over(a[k], v) : v
  }
  return o
}
const laid = new Map()
const wholeStyle = one => {
  if (!one?.style) return night
  if (laid.size > 200) laid.clear()
  if (!laid.has(one.style)) laid.set(one.style, over(night, one.style))
  return laid.get(one.style)
}

export const samples = {
  pages: [
    { id: 'board', path: 'pages/board', title: 'Launch board', icon: 'board', about: 'Launch work by stage', order: 1 },
    { id: 'reading', path: 'pages/reading', title: 'Reading list', icon: 'book', about: 'Books and notes', order: 2 },
  ],
  gallery_apps: [
    { id: 'metronome', path: 'apps/metronome', title: 'Metronome', about: 'Keep time, tap a tempo', icon: 'music', topic: 'music', tags: ['tempo', 'beat'], dark: true, hash: '9f31c2d47be0a855', look: { bg: '#0c0b0b', surface: '#171515', text: '#eeebe9', muted: '#97918d', accent: '#c61b36', line: '#2a2626' }, installed: false, in_pack: false },
    { id: 'water', path: 'apps/water', title: 'Water', about: 'Daily glasses and streak', icon: 'drop', topic: 'health', tags: ['habits', 'daily'], dark: true, hash: 'a1b2c3d4e5f60708', look: { bg: '#0b141c', surface: '#11202e', text: '#eaf4ff', muted: '#7ea2c4', accent: '#38bdf8', line: '#1f364d' }, installed: true, in_pack: false },
    { id: 'invoices', path: 'apps/invoices', title: 'Invoices', about: 'Sent, due, and paid totals', icon: 'receipt', topic: 'money', tags: ['billing', 'work'], dark: false, hash: '1122334455667788', look: { bg: '#f6f5f3', surface: '#fdfcfb', text: '#1c1a18', muted: '#6b6661', accent: '#b5122f', line: '#dedbd6' }, installed: false, in_pack: false },
  ],
  gallery_styles: [
    { id: 'terminal', path: 'styles/terminal', title: 'Terminal', about: 'Green phosphor on deep black', icon: 'palette', topic: 'dark', tags: ['dark', 'computer', 'vintage'], dark: true, hash: '1234567890abcdef', style: { colors: { bg: '#050805', surface: '#081008', raised: '#0f2212', line: '#1f4a28', text: '#8dfba4', muted: '#4fae66', accent: '#8dfba4', onAccent: '#041006' }, fonts: { body: 'mono', title: 'mono' }, radius: { control: 0, card: 0 } }, installed: false, in_pack: false },
    { id: 'paper', path: 'styles/paper', title: 'Newspaper', about: 'Ink, rules and crisp serifs', icon: 'palette', topic: 'light', tags: ['light', 'print', 'paper'], dark: false, hash: 'fedcba0987654321', style: { colors: { bg: '#f6f2ea', surface: '#f6f2ea', raised: '#e9e3d6', line: '#1f1d1a', text: '#1a1816', muted: '#625c52', accent: '#8c1c13', onAccent: '#fbf7ef' }, fonts: { body: 'serif', title: 'didone' }, radius: { control: 0, card: 0 } }, installed: false, in_pack: false },
  ],
  gallery_published: [
    { id: 'pub-1', kind: 'page', target: 'board', title: 'Launch board', hash: '9f31c2d47be0a855', parts: ['parts/stage-badge'], modules: 2, gist_file: 'board.vampi.txt', at_ms: T - 120000, bundle: '// vampi 1 · Launch board\n// Paste this into Vampi to add it.\n//@ page board\nexport const page = { title: \'Launch board\' }\n//@ end 9f31c2d47be0a855\n' },
  ],
}

export function FilterPills({ items, value, onChange }) {
  const s = useStyle()
  return (
    <Scroll dir="x" w="fill" gap={6}>
      <Row gap={6}>
        {items.map(item => {
          const on = value === item
          const label = item === 'all' ? 'All' : item[0].toUpperCase() + item.slice(1)
          return (
            <Row key={item} w="hug" h={30} pad={[12, 0]} radius="pill" bg={on ? 'accent' : 'surface'} border={on ? 'accent' : 'line'} borderW={s.line} hover={{ border: on ? 'accent' : 'muted' }} label={`Filter by ${label}`} onPress={() => onChange(item)}>
              <Text size="xs" weight={on ? s.weights.label : 400} color={on ? 'onAccent' : 'text'} lines={1}>{label}</Text>
            </Row>
          )
        })}
      </Row>
    </Scroll>
  )
}

export function GalleryAppCard({ item, w, copied, onInstall, onRemix, onCopyBundle }) {
  const s = useStyle(), h = Math.round(w * 0.62)
  const previewPath = item.installed ? `pages/${item.id}` : item.in_pack ? item.path : ''
  return (
    <Col w={w} gap={10} pad={12} radius="card" bg="surface" border="line" borderW={s.line}>
      <Preview page={previewPath} w={w - 24} h={h} view={[960, 600]} radius="control" border="line" borderW={s.line} label={item.title}>
        <Cover look={item.look} name={item.title} w={w - 24} h={h} />
      </Preview>
      <Col w="fill" gap={4}>
        <Row w="fill" gap={8}>
          <Icon name={item.icon || 'file'} size={15} color="muted" />
          <Text size="sm" weight={s.weights.title} lines={1} grow>{item.title}</Text>
          {item.installed ? <Badge tone="good">Installed</Badge> : <Badge>{item.topic}</Badge>}
        </Row>
        <Text size="xs" color="muted" lines={2} leading={1.45}>{item.about || 'Mini app for Vampi'}</Text>
      </Col>
      <Row w="fill" gap={6}>
        {item.installed ? (
          <Button size="sm" kind="primary" grow icon="arrow-right" onPress={() => app.open(item.id)}>Open</Button>
        ) : (
          <Button size="sm" kind="primary" grow icon="download" onPress={() => onInstall(item)}>Install</Button>
        )}
        <Button size="sm" kind="plain" icon="bolt" tip="Install and open an agent chat to customize" onPress={() => onRemix(item)}>Remix</Button>
        <Button size="sm" kind="quiet" icon={copied ? 'check' : 'copy'} label={`Copy bundle for ${item.title}`} tip={copied ? 'Copied bundle' : 'Copy bundle'} onPress={() => onCopyBundle(item)} />
      </Row>
    </Col>
  )
}

export function GalleryStyleCard({ item, w, copied, onInstall, onRemix, onCopyBundle }) {
  const s = useStyle(), h = Math.round(w * 0.56)
  return (
    <Col w={w} gap={10} pad={12} radius="card" bg="surface" border="line" borderW={s.line}>
      <Styled with={wholeStyle(item)}>
        <StyleSample w={w - 24} h={h} />
      </Styled>
      <Col w="fill" gap={4}>
        <Row w="fill" gap={8}>
          <Text size="sm" weight={s.weights.title} lines={1} grow>{item.title}</Text>
          {item.installed ? <Badge tone="good">Installed</Badge> : <Badge>{item.dark ? 'Dark' : 'Light'}</Badge>}
        </Row>
        <Text size="xs" color="muted" lines={2} leading={1.45}>{item.about || 'Vampi visual style'}</Text>
      </Col>
      <Row w="fill" gap={6}>
        {item.installed ? (
          <Button size="sm" kind="primary" grow icon="palette" onPress={() => app.setStyle(item.id)}>Use style</Button>
        ) : (
          <Button size="sm" kind="primary" grow icon="download" onPress={() => onInstall(item)}>Install</Button>
        )}
        <Button size="sm" kind="plain" icon="bolt" tip="Install and customize with an agent" onPress={() => onRemix(item)}>Remix</Button>
        <Button size="sm" kind="quiet" icon={copied ? 'check' : 'copy'} label={`Copy bundle for ${item.title}`} tip={copied ? 'Copied bundle' : 'Copy bundle'} onPress={() => onCopyBundle(item)} />
      </Row>
    </Col>
  )
}

export function RemixModal({ item, kind, copied, onCopyBundle, onClose }) {
  const s = useStyle(), phone = screen.narrow
  const [prompt, setPrompt] = useState('')
  const run = () => {
    app.do('gallery_remix', { id: item.id, kind: kind === 'styles' ? 'style' : 'app', prompt: prompt.trim() || undefined })
    onClose()
  }
  return (
    <Layer dim place={phone ? 'bottom' : 'center'} onClose={onClose}>
      <Col w={phone ? screen.width : Math.min(480, screen.width - 48)} gap={16} pad={phone ? [18, 18, 28, 18] : 24} bg="surface" border="line" borderW={s.line} radius={phone ? footRadius(s) : 'card'} shadow="pop" frost={28} enter="rise">
        <Row w="fill" gap={8}>
          <Icon name="bolt" size={18} color="accent" />
          <Text size="lg" font="title" weight={s.weights.title} grow lines={1}>{`Remix ${item.title}`}</Text>
          <Button kind="quiet" size="sm" icon="close" label="Close" onPress={onClose} />
        </Row>
        <Text size="sm" color="muted" leading={1.5}>Installs {item.title} safely after validation, then opens a new agent chat ready to tailor it for you.</Text>
        <Field label="What should the agent customize?" help="Optional — leave blank for smart suggestions.">
          <Input focus lines={3} label="Remix instructions" placeholder={`e.g. Add weekly summary charts and dark mode tweaks to ${item.title}`} value={prompt} onChange={setPrompt} onEnter={run} />
        </Field>
        <Row w="fill" gap={8} wrap>
          <Button kind="quiet" icon={copied ? 'check' : 'copy'} onPress={() => onCopyBundle(item)}>{copied ? 'Copied bundle' : 'Copy bundle'}</Button>
          <Space />
          <Button kind="quiet" onPress={onClose}>Cancel</Button>
          <Button kind="primary" icon="bolt" onPress={run}>Install & Remix</Button>
        </Row>
      </Col>
    </Layer>
  )
}

export function PublishModal({ pages, onClose }) {
  const s = useStyle(), phone = screen.narrow
  const ownPages = pages.filter(p => !p.ships)
  const published = useRecords('gallery_published')
  const [selected, setSelected] = useState(ownPages[0]?.id ?? '')
  const [withStyle, setWithStyle] = useState(false)
  const activePage = selected || ownPages[0]?.id || ''
  const latest = published.find(p => p.target === activePage) ?? published[0]
  const bundle = () => {
    if (!activePage) return
    app.do('gallery_publish', { page: activePage, include_style: withStyle })
  }
  const copyBundle = () => {
    if (!latest?.bundle) return
    app.copy(latest.bundle)
    app.notify(`Copied signed bundle for ${latest.title}`)
  }
  return (
    <Layer dim place={phone ? 'bottom' : 'center'} onClose={onClose}>
      <Scroll w={phone ? screen.width : Math.min(620, screen.width - 48)} maxH={screen.height - 48} gap={18} pad={phone ? [18, 18, 28, 18] : 24} bg="surface" border="line" borderW={s.line} radius={phone ? footRadius(s) : 'card'} shadow="pop" frost={28} enter="rise">
        <Row w="fill" gap={8}>
          <Icon name="upload" size={18} color="accent" />
          <Text size="lg" font="title" weight={s.weights.title} grow>Share & Publish</Text>
          <Button kind="quiet" size="sm" icon="close" label="Close" onPress={onClose} />
        </Row>
        <Text size="sm" color="muted" leading={1.5}>Bundles your page and all of its shared `parts/*` into the signed `// vampi 1` format so anyone can paste it into Vampi or host it as a GitHub Gist.</Text>
        {ownPages.length === 0 ? (
          <Empty icon="file" title="No custom pages yet">Create or install a page first, then publish it here.</Empty>
        ) : (
          <>
            <Field label="Page to publish">
              <Select value={activePage} onChange={setSelected} options={ownPages.map(p => ({ value: p.id, label: p.title || p.id }))} />
            </Field>
            <Switch checked={withStyle} onChange={setWithStyle}>Include active style in bundle</Switch>
            <Row w="fill" gap={8}>
              <Button kind="primary" icon="package" off={!activePage} onPress={bundle}>Generate signed bundle</Button>
              {activePage && <Button kind="quiet" icon="users" onPress={() => { onClose(); app.open('share', { page: activePage }) }}>Live multiplayer share</Button>}
            </Row>
          </>
        )}
        {latest && (
          <Col w="fill" gap={10} pad={14} radius="card" bg="bg" border="line" borderW={s.line}>
            <Row w="fill" gap={8}>
              <Text size="sm" weight={s.weights.title} grow lines={1}>{latest.title}</Text>
              <Badge tone="good">{`SHA ${String(latest.hash ?? '').slice(0, 8)}`}</Badge>
              <Text size="xs" color="muted">{ago(latest.at_ms)}</Text>
            </Row>
            <Text size="xs" color="muted">{`${count(latest.modules ?? 1, 'module')} · ${latest.gist_file ?? 'page.vampi.txt'}${latest.parts?.length ? ` · includes ${latest.parts.join(', ')}` : ''}`}</Text>
            <Scroll w="fill" maxH={180} pad={10} radius="control" bg="surface" border="line" borderW={s.line}>
              <Text size="xs" font="mono" select>{latest.bundle}</Text>
            </Scroll>
            <Row w="fill" gap={8} wrap>
              <Button size="sm" kind="primary" icon="copy" onPress={copyBundle}>Copy signed bundle</Button>
              <Button size="sm" kind="quiet" iconEnd="external" onPress={() => { copyBundle(); app.link('https://gist.github.com') }}>Copy & Open Gist</Button>
            </Row>
          </Col>
        )}
      </Scroll>
    </Layer>
  )
}

const sortGallery = (list, sortBy) => {
  const out = [...list]
  if (sortBy === 'az') out.sort((a, b) => String(a.title || a.id).localeCompare(String(b.title || b.id)))
  else if (sortBy === 'topic') out.sort((a, b) => String(a.topic || a.tags?.[0] || '').localeCompare(String(b.topic || b.tags?.[0] || '')) || String(a.title || a.id).localeCompare(String(b.title || b.id)))
  return out
}

export default function Gallery() {
  const s = useStyle(), phone = screen.narrow, pad = phone ? 16 : 32
  const [tab, setTab] = useState(app.params?.tab === 'styles' ? 'styles' : 'apps')
  const [search, setSearch] = useState('')
  const [searchFocus, setSearchFocus] = useState(false)
  const [topic, setTopic] = useState('all')
  const [styleTag, setStyleTag] = useState('all')
  const [installedFilter, setInstalledFilter] = useState('all')
  const [sortBy, setSortBy] = useState('featured')
  const [copiedId, setCopiedId] = useState('')
  const [remixing, setRemixing] = useState(null)
  const [showPublish, setShowPublish] = useState(false)

  const pages = useRecords('pages', { sort: 'order' })
  const appQuery = useMemo(() => {
    const q = { limit: 240 }
    if (search.trim()) q.find = search.trim()
    if (topic !== 'all') q.where = { topic }
    return q
  }, [search, topic])
  const styleQuery = useMemo(() => {
    const q = { limit: 200 }
    if (search.trim()) q.find = search.trim()
    if (styleTag !== 'all') q.where = { tag: styleTag }
    return q
  }, [search, styleTag])

  const apps = useRecords('gallery_apps', appQuery)
  const styles = useRecords('gallery_styles', styleQuery)
  const rawItems = tab === 'apps' ? apps : styles
  const items = useMemo(() => {
    const narrowed = rawItems.filter(x => installedFilter === 'all' ? true : installedFilter === 'installed' ? !!x.installed : !x.installed)
    return sortGallery(narrowed, sortBy)
  }, [rawItems, installedFilter, sortBy])

  const hasFilter = search.trim().length > 0 || installedFilter !== 'all' || (tab === 'apps' ? topic !== 'all' : styleTag !== 'all')
  const resetFilters = () => {
    setSearch('')
    setInstalledFilter('all')
    setTopic('all')
    setStyleTag('all')
    setSearchFocus(false)
  }

  useKey('/', () => { if (!remixing && !showPublish) setSearchFocus(true) })
  useKey('escape', () => {
    if (remixing) setRemixing(null)
    else if (showPublish) setShowPublish(false)
    else if (search.trim()) { setSearch(''); setSearchFocus(false) }
    else if (installedFilter !== 'all') setInstalledFilter('all')
    else if (tab === 'apps' && topic !== 'all') setTopic('all')
    else if (tab === 'styles' && styleTag !== 'all') setStyleTag('all')
    else setSearchFocus(false)
  })

  const installApp = item => app.do('gallery_install', { id: item.id, kind: 'app' })
  const installStyle = item => app.do('gallery_install', { id: item.id, kind: 'style' })
  const copyItemBundle = item => {
    setCopiedId(item.id)
    if (item.bundle) {
      app.copy(item.bundle)
      app.notify(`Copied bundle for ${item.title}`)
      return
    }
    app.do('copy_out', tab === 'styles' ? { style: item.id } : { page: item.installed ? item.id : (item.path || item.id) })
  }
  const askToBuild = () => {
    const q = search.trim()
    if (!q) return
    const prompt = tab === 'styles'
      ? `Create a custom Vampi style inspired by "${q}" and preview it live.`
      : `Build a Vampi mini app for "${q}" that works cleanly on desktop and phone.`
    app.ask(prompt)
    app.open('chat', {})
  }
  const trimmedSearch = search.trim()

  return (
    <Col w="fill" h={screen.height} gap={0}>
      <Col w="fill" gap={phone ? 12 : 14} pad={[phone ? 14 : 28, pad, 14, pad]}>
        <Row w="fill" gap={12} wrap>
          <Col grow gap={4} minW={200}>
            <Text size={phone ? 22 : 'title'} font="title" weight={s.weights.title} leading={1.15}>Gallery</Text>
            <Text size="sm" color="muted">{tab === 'apps' ? `${count(items.length, 'app')} ready to install or remix` : `${count(items.length, 'style')} to transform Vampi`}</Text>
          </Col>
          <Row gap={8} wrap>
            <Choice value={tab} onChange={v => { setTab(v); setSearch(''); setSearchFocus(false) }} options={[{ value: 'apps', label: 'Apps' }, { value: 'styles', label: 'Styles' }]} />
            <Button icon="upload" onPress={() => setShowPublish(true)}>Share / Publish</Button>
          </Row>
        </Row>
        <Row w="fill" gap={8} wrap>
          <Input grow icon="search" focus={searchFocus} label="Search gallery" placeholder={tab === 'apps' ? 'Search mini apps by name, topic, or tag...' : 'Search styles by mood, color, or tag...'} value={search} onChange={setSearch} end={!phone && !search ? <Kbd plain>/</Kbd> : undefined} />
          {trimmedSearch.length > 0 && <Button kind="quiet" onPress={() => { setSearch(''); setSearchFocus(false) }}>Clear</Button>}
        </Row>
        <Row w="fill" gap={8} wrap>
          <Choice size="sm" value={installedFilter} onChange={setInstalledFilter} options={[
            { value: 'all', label: 'All' },
            { value: 'installed', label: 'Installed' },
            { value: 'available', label: 'Not installed' },
          ]} />
          <Space />
          <Select value={sortBy} onChange={setSortBy} label="Sort gallery" options={[
            { value: 'featured', label: 'Featured' },
            { value: 'az', label: 'A–Z' },
            { value: 'topic', label: 'Topic' },
          ]} />
        </Row>
        {tab === 'apps' ? <FilterPills items={APP_TOPICS} value={topic} onChange={setTopic} /> : <FilterPills items={STYLE_TAGS} value={styleTag} onChange={setStyleTag} />}
      </Col>
      {items.length === 0 ? (
        <Col w="fill" grow align="center" justify="center" pad={32}>
          <Empty
            icon="search"
            title={trimmedSearch ? `No matches for "${trimmedSearch}"` : 'No matches in the gallery'}
            action={
              <Row gap={8} wrap justify="center">
                {trimmedSearch && <Button kind="primary" icon="bolt" onPress={askToBuild}>{`Ask an agent to build '${trimmedSearch}'`}</Button>}
                {hasFilter && <Button kind="quiet" onPress={resetFilters}>Clear filters</Button>}
              </Row>
            }
          >
            {trimmedSearch ? 'Have an agent create it from scratch, or adjust your active filters.' : 'Try a different filter pill or switch between All, Installed, and Not installed.'}
          </Empty>
        </Col>
      ) : (
        <Tiles
          key={`${tab}-${topic}-${styleTag}-${installedFilter}-${sortBy}-${search}`}
          count={items.length}
          w={screen.width}
          pad={pad}
          minW={phone ? 280 : 250}
          gap={20}
          itemH={w => Math.round(w * (tab === 'apps' ? 0.62 : 0.56)) + 132}
          item={(i, w) => {
            const x = items[i]
            if (!x) return null
            return tab === 'apps'
              ? <GalleryAppCard key={x.id} item={x} w={w} copied={copiedId === x.id} onInstall={installApp} onRemix={it => setRemixing(it)} onCopyBundle={copyItemBundle} />
              : <GalleryStyleCard key={x.id} item={x} w={w} copied={copiedId === x.id} onInstall={installStyle} onRemix={it => setRemixing(it)} onCopyBundle={copyItemBundle} />
          }}
        />
      )}
      {remixing && <RemixModal item={remixing} kind={tab} copied={copiedId === remixing.id} onCopyBundle={copyItemBundle} onClose={() => setRemixing(null)} />}
      {showPublish && <PublishModal pages={pages} onClose={() => setShowPublish(false)} />}
    </Col>
  )
}

export const states = {
  styles: { params: { tab: 'styles' } },
  publish: { press: ['Share / Publish'] },
}
