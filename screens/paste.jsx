import { footRadius } from 'kit/layout'

// What was pasted: how it looks, what it is, and a button that adds it. Nothing of it runs but in these pictures, where it sees no record
// and can do nothing. The words of the button come from the server, which checks the code before it goes live.
export const page = { title: 'Paste', icon: 'clipboard', about: 'Add a page or a style that was copied' }
const both = {
  id: 'now', n: 1, title: 'Metronome, in Terminal',
  page: { id: 'metronome', path: 'apps/metronome', title: 'Metronome', about: 'Keep time, tap a tempo', icon: 'music', samples: true },
  style: { id: 'terminal', path: 'terminal', title: 'Terminal', about: 'A dark tmux workspace: every page is a window in the green status line' },
}
export const samples = {
  pasted: [both], session: [{ id: 'this', env_name: 'Studio', link: 'online' }], settings: [{ id: 'look', style: 'night' }],
  pages: [{ id: 'home', path: 'screens/home', title: 'Home', icon: 'home', ships: true }, { id: 'board', path: 'pages/board', title: 'Launch board', icon: 'board', hash: 'b0', order: 1 }],
  styles: [{ id: 'night', title: 'Night', about: 'Near black, warm greys and one deep red', dark: true }, { id: 'day', title: 'Day', about: 'Warm white, ink and one deep red' }],
}
export const SITE = 'https://nearbycoder.github.io/vampi/gallery/'

// ---- what cannot be added

const TROUBLE = {
  cut: ['A part of it is missing', 'The end of the text did not come along. Copy it once more, with the Copy button, and paste it again.'],
  damaged: ['The text was changed on its way', 'It is not what was copied. Some programs change quotes and line ends. Copy it from where it came from, and paste it here directly.'],
  newer: ['It needs a newer Vampi', 'It was copied from a newer version. Update this one in Settings, About, then paste it again.'],
  large: ['It is too large', 'A page or a style may have 200 KB, and all that is copied together 600 KB.'],
  names: ['The text is not in order', 'A name in it is missing, not allowed or there twice. Copy it once more from where it came from.'],
  other: ['No page or style in there', 'The clipboard holds something else. Use “Copy page” or “Copy style” first, on the website or in any Vampi.'],
  empty: ['The clipboard is empty', 'Use “Copy page” or “Copy style” first, on the website or in any Vampi.'],
  ask: ['Paste it here', 'This device does not let Vampi read the clipboard. Paste into the field.'],
}

// Pasting into the field shows the page. Anything else that is written there is not taken.
export function PasteField() {
  const [words, setWords] = useState('')
  return (
    <Field error={words.trim() ? 'That is no page or style that was copied.' : undefined}>
      <Input focus lines={4} label="The copied text" placeholder={screen.narrow ? 'Hold here, then Paste' : app.mac ? '⌘ V' : 'Ctrl V'} value={words} onChange={setWords} />
    </Field>
  )
}

export function PasteTrouble({ row, onClose }) {
  const [title, about] = TROUBLE[row.why] ?? TROUBLE.other
  return (
    <PasteBox title={title} w={440} onClose={onClose}>
      <Text color="muted">{about}</Text>
      {['ask', 'empty', 'other'].includes(row.why) && <PasteField />}
      <Row w="fill" gap={8} justify="end" wrap>
        <Button kind="quiet" iconEnd="external" onPress={() => app.link(SITE)}>Find some on the website</Button>
        <Space />
        <Button onPress={onClose}>Close</Button>
      </Row>
    </PasteBox>
  )
}

// ---- the sheet

export function PasteBox({ title, w, onClose, children }) {
  const s = useStyle(), phone = screen.narrow
  return (
    <Layer dim place={phone ? 'bottom' : 'center'} onClose={onClose}>
      <Scroll w={phone ? screen.width : Math.min(w, screen.width - 48)} maxH={screen.height - (phone ? 32 : 40)} gap={18} pad={phone ? [18, 18, 28, 18] : 24} bg="surface" color="text" border="line" borderW={s.line} radius={phone ? footRadius(s) : 'card'} shadow="pop" frost={28} enter="rise">
        <Row w="fill" gap={8}>
          <Text size="xl" font="title" weight={s.weights.title} lines={2} grow leading={1.2}>{title}</Text>
          <Button kind="quiet" icon="close" label="Close" onPress={onClose} />
        </Row>
        {children}
      </Scroll>
    </Layer>
  )
}

// The page, the style around a screen, or the page in the style. None of it answers.
export function PastePicture({ page: one, style: look, w }) {
  const s = useStyle(), at = useRecords('pages').get(app.page.id), phone = screen.narrow, framed = !!look
  const view = phone ? [390, 410] : framed ? [1200, 800] : [960, 640], h = Math.round(w * view[1] / view[0])
  const path = one?.path ?? (at?.path?.startsWith('screens/') ? at.path : 'screens/home')
  return (
    <Preview page={path} style={look?.path} frame={framed} w={w} h={h} view={view} radius="card" border="line" borderW={s.line} label={`How ${(one ?? look).title} looks`}>
      <Stack w={w} h={h} align="center" justify="center" bg="raised/40"><Spinner /></Stack>
    </Preview>
  )
}

function Part({ icon, sort, one, named }) {
  const s = useStyle()
  return (
    <Row w="fill" gap={12} align="start">
      <Stack w={18} h={20} align="center" justify="center"><Icon name={icon} size={16} color="muted" /></Stack>
      <Col grow gap={2}>
        {named && <Text weight={s.weights.title} lines={2}>{one.title || one.id}</Text>}
        <Text size={named ? 'sm' : 'md'} color="muted" lines={4} leading={1.5}>{one.about || sort}</Text>
        {one.same && <Text size="sm" color="muted">You have this {sort.toLowerCase()} already.</Text>}
        {one.trouble && <Text size="sm" color="bad">{one.trouble}</Text>}
      </Col>
    </Row>
  )
}

export function PasteSheet({ row, onClose }) {
  const s = useStyle(), here = useRecord('session', 'this'), pages = useRecords('pages'), styles = useRecords('styles'), phone = screen.narrow
  const two = !!row.page && !!row.style
  const [chosen, setWhat] = useState('both'), what = two ? chosen : row.page ? 'page' : 'style'
  const [over, setOver] = useState(false)
  const [full, setFull] = useState(true)
  // `same`: these very bytes are here under this name.
  const seen = (x, rows) => x && { ...x, same: !!x.hash && rows.get(x.id)?.hash === x.hash }
  const one = what === 'style' ? undefined : seen(row.page, pages), look = what === 'page' ? undefined : seen(row.style, styles)
  // What has the name already, and may be replaced. A screen of Vampi keeps its name, and what comes gets another.
  const taken = [one && !one.same && pages.get(one.id), look && !look.same && styles.get(look.id)].filter(x => x && !x.ships)
  const known = [one, look].filter(Boolean).every(x => x.same), away = !!here && here.link !== 'online', name = here?.env_name ?? 'your environment'
  const wide = Math.min(940, screen.width - 48), big = phone ? screen.width - 36 : Math.round((wide - 48 - 28) * 0.64)
  const about = (
    <Col grow={!phone} w={phone ? 'fill' : undefined} gap={18}>
      {two && <Choice wide value={what} onChange={setWhat} options={[{ value: 'both', label: 'Both' }, { value: 'page', label: 'Page' }, { value: 'style', label: 'Style' }]} />}
      {one && <Part icon={one.icon || 'file'} sort="Page" one={one} named={two} />}
      {look && <Part icon="palette" sort="Style" one={look} named={two} />}
      {taken.length > 0 && (
        <Col w="fill" gap={8}>
          <Text size="sm" color="muted">{`You have ${taken.map(x => x.title).join(' and ')} already.`}</Text>
          <Choice wide value={over} onChange={setOver} options={[{ value: false, label: 'Keep both' }, { value: true, label: 'Replace' }]} />
        </Col>
      )}
      {one?.samples && !one.same && <Switch checked={full} onChange={setFull}>With the examples in it</Switch>}
      {!phone && <Space />}
      <Col w="fill" gap={10}>
        {row.refused && <Text size="sm" color="bad">{row.refused}</Text>}
        {away ? <Text size="sm" color="muted">{`${name} is not connected. This stays open, and can be added as soon as it is back.`}</Text>
          : row.adding ? <Row h={s.control.h} gap={10}><Spinner size={14} /><Text size="sm" color="muted">Checking it, then adding</Text></Row>
          : known && one ? <Row><Button kind="primary" onPress={() => { onClose(); app.open(one.id) }}>Open it</Button></Row>
          : <Trusted key={`${what} ${over} ${full}`} do={{ add: what, paste: row.n, replace: taken.length > 0 && over ? true : undefined, empty: one?.samples && !full ? true : undefined }} kind="primary" w="fill" label={what === 'both' ? 'Add both' : what === 'page' ? 'Add page' : 'Add style'} />}
        <Text size="xs" color="muted" leading={1.5}>It is code from someone else. Vampi checks it first, and it can do no more than any other page.{row.field ? ' To put it in as text, close this and paste again.' : ''}</Text>
      </Col>
    </Col>
  )
  return (
    <PasteBox title={row.title || (one ?? look).title} w={wide} onClose={onClose}>
      {phone ? <Col w="fill" gap={18}><PastePicture page={one} style={look} w={big} />{about}</Col>
        : <Row w="fill" gap={28} align="stretch"><PastePicture page={one} style={look} w={big} />{about}</Row>}
    </PasteBox>
  )
}

// A button that takes what is on the clipboard, for a mouse and for touch.
export const PasteButton = ({ children = 'Paste', ...rest }) => <Button icon="clipboard" label="Paste a copied page or style" onPress={() => app.do('paste')} {...rest}>{children}</Button>

// Where there is more to be had, said once and quietly.
export function FindMore({ children = 'Find pages and styles on the website', paste = true, ...rest }) {
  return (
    <Row w="fill" gap={8} wrap {...rest}>
      {paste && <PasteButton />}
      <Button kind="quiet" iconEnd="external" onPress={() => app.link(SITE)}>{children}</Button>
    </Row>
  )
}

export default function Paste() {
  const row = useRecords('pasted')[0]
  if (!row) return null
  const close = () => app.do('close_paste')
  return row.why ? <PasteTrouble key={row.n} row={row} onClose={close} /> : <PasteSheet key={row.n} row={row} onClose={close} />
}

// Further pictures for the lab.
const as = more => ({ records: { pasted: [{ ...both, ...more }] } })
export const states = {
  page: as({ title: 'Metronome', style: undefined }), style: as({ title: 'Terminal', page: undefined }),
  taken: as({ title: 'Launch board', style: undefined, page: { ...both.page, id: 'board', path: 'apps/board', title: 'Launch board', about: 'Launch work by stage', icon: 'board' } }),
  known: as({ title: 'Launch board', style: undefined, page: { ...both.page, id: 'board', path: 'apps/board', title: 'Launch board', about: 'Launch work by stage', icon: 'board', hash: 'b0' } }), adding: as({ adding: true }),
  refused: as({ refused: 'The page does not work here, so nothing was added. It draws 2,400 parts, and a page may have 1,500.' }),
  offline: { records: { session: [{ id: 'this', env_name: 'Studio', link: 'offline' }] } },
  cut: as({ why: 'cut' }), other: as({ why: 'other' }), ask: as({ why: 'ask' }),
}
