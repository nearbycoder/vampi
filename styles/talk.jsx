// A conversation first. What is said stands on the left, always, and the page it is about lies beside it.
import { useHome } from 'screens/home'
import { usePlaces, useCommands } from 'screens/shell'
import { AppCard, Picture } from 'screens/library'
import { PageBar, PageMenu } from 'screens/page-bar'
import { EnvironmentMenu } from 'screens/environments'
import { OfflineBar } from 'screens/offline'
import { PageTrouble } from 'screens/notices'
import { TryBar } from 'screens/styles'
import { Question } from 'screens/questions'
import { ago } from 'kit/words'
import Chat from 'screens/chat'

export const style = {
  title: 'Conversation', about: 'Say it on the left, see it on the right', dark: false,
  colors: { bg: '#f8f6fc', surface: '#ffffff', raised: '#e4def0', line: '#d6cee6', text: '#231c33', muted: '#594f6e', accent: '#5a35b5', onAccent: '#ffffff', good: '#1d6a45', warn: '#855000', bad: '#b02335' },
  fonts: { body: 'rounded', title: 'rounded' }, sizes: { xs: 12, sm: 14, md: 15, lg: 18, xl: 22, title: 30, hero: 46 }, weights: { title: 800, label: 700 },
  radius: { control: 18, card: 22, pill: 999 }, control: { h: 38, touch: 48, pad: 17 }, card: { bg: 'surface', border: 'surface', pad: 18, shadow: { y: 2, blur: 10, color: '#3a1f7a12' } },
  shadow: { card: { y: 2, blur: 10, color: '#3a1f7a12' }, pop: { y: 14, blur: 44, color: '#2b155c40' } }, chart: ['accent', '#d8603f', '#1f8a70', '#c08a1a', '#3c7bd0', '#b84b93'], motion: 'spring',
}
// The frame's own words grow with the size of text a person chose.
const up = n => Math.round(n * 2 * useStyle().sizes.md / style.sizes.md) / 2

const GROUND = '#e4ddf2'
const Pill = ({ icon, title, on, mark, onPress }) => <Row h={screen.narrow ? 42 : 36} gap={8} pad={[14, 0]} radius={99} bg={on ? 'accent' : 'surface'} color={on ? 'onAccent' : 'text'} hover={on ? undefined : { bg: 'raised' }} label={title} onPress={onPress}><Icon name={icon} size={16} color={on ? 'onAccent' : mark ? 'warn' : 'muted'} /><Text size="sm" weight={700} lines={1}>{title}</Text></Row>
const Round = ({ icon, label, on, onPress, h = 38 }) => <Stack w={h} h={h} radius={h / 2} align="center" justify="center" bg={on ? 'accent' : 'surface'} hover={on ? undefined : { bg: 'raised' }} label={label} tip={label} onPress={onPress}><Icon name={icon} size={18} color={on ? 'onAccent' : 'text'} /></Stack>

export function WideFrame({ frame }) {
  useCommands(frame, [{ id: 'side', title: `${frame.slim ? 'Show' : 'Hide'} the talk` }])
  const { pages, asks, busy } = usePlaces(), here = useRecord('session', 'this'), W = screen.width, alone = frame.at === 'chat', talk = alone || frame.slim && !frame.docked ? 0 : Math.round(Math.max(360, Math.min(520, W * 0.36))), sheet = W - 28 - (talk ? talk + 14 : 0)
  return (
    <Col w="fill" h="fill" gap={12} pad={[12, 14, 14, 14]} bg={GROUND}>
      <Row w="fill" h={40} gap={8}>
        <Stack w="hug"><Row h={38} gap={9} pad={[12, 0]} radius={99} hover={{ bg: 'raised' }} label={`${here?.env_name ?? 'Vampi'}: environments`} onPress={() => frame.setOver(frame.over === 'environments' ? '' : 'environments')}><Logo size={18} /><Text size={up(16)} weight={800} lines={1}>{here?.env_name ?? 'Vampi'}</Text>{here && here.link !== 'online' && <Dot tone="warn" size={9} />}</Row>{frame.over === 'environments' && <EnvironmentMenu onClose={() => frame.setOver('')} />}</Stack>
        <Scroll dir="x" grow h={40} gap={6} align="center"><Pill icon="layers" title="All pages" on={frame.at === 'home'} onPress={() => frame.go('home')} />{pages.map(p => <Pill key={p.id} icon={p.icon ?? 'file'} title={p.title} on={frame.at === p.id} onPress={() => frame.go(p.id)} />)}</Scroll>
        {asks > 0 && <Row h={38} pad={[16, 0]} radius={99} bg="warn" label="Open questions" onPress={() => frame.go('questions')}><Text size="sm" weight={800} color="onAccent">{asks === 1 ? 'One question' : `${asks} questions`}</Text></Row>}
        {busy && <Spinner size={16} />}
        <Round icon="search" label="Search" onPress={() => frame.setOver('search')} /><Round icon="grid" label="Library" on={frame.at === 'library'} onPress={() => frame.go('library')} /><Round icon="palette" label="Styles" on={frame.at === 'styles'} onPress={() => frame.go('styles')} /><Round icon="settings" label="Settings" on={frame.at === 'settings'} onPress={() => frame.go('settings')} />
      </Row>
      <Row w="fill" h="fill" gap={14} align="stretch">
        {talk > 0 && <Col w={talk} h="fill" gap={0}><Chat docked chat={frame.chat} about={{ id: frame.at, title: frame.title }} onClose={() => { frame.setDock(false); frame.fold(true) }} /></Col>}
        <Col w={sheet} h="fill" gap={0} bg="bg" radius={26} shadow={{ y: 6, blur: 30, color: '#3a1f7a1f' }} clip={!frame.menu}>
          {!alone && (
            <Row w="fill" h={54} gap={6} pad={[10, 0]}>
              {!talk && <Button kind="primary" size="sm" icon="chat" onPress={() => frame.fold(false)}>Show the conversation</Button>}
              <Stack w="hug"><Row h={38} gap={8} pad={[14, 0]} radius={99} hover={{ bg: 'raised' }} label={`${frame.title}: page menu`} onPress={() => frame.setMenu(frame.menu ? '' : 'main')}><Text size={up(17)} weight={800} lines={1}>{frame.at === 'home' ? 'All pages' : frame.title}</Text><Icon name="chevron-down" size={15} color="muted" /></Row>{frame.menu && <PageMenu frame={frame} />}</Stack>
              <Space /><Button kind="quiet" size="sm" icon="target" onPress={frame.select}>Point at something</Button><Button kind="quiet" size="sm" icon="undo" onPress={() => app.do('undo')}>Undo</Button>
            </Row>
          )}
          <OfflineBar /><PageTrouble page={frame.at} />
          <Outlet w={sheet} h="fill" radius={alone ? 26 : [0, 0, 26, 26]} />
          <TryBar />
          {frame.bar && <Col w="fill" pad={[0, 10, 12, 10]}><PageBar frame={frame} onClose={() => frame.setBar(false)} /></Col>}
        </Col>
      </Row>
    </Col>
  )
}

// On a phone the page is on top, and what to say about it always at hand under it.
export function PhoneFrame({ frame }) {
  const { pages, asks, waits, busy } = usePlaces(), here = useRecord('session', 'this'), page = !['chat', 'home', 'library', 'styles', 'settings'].includes(frame.at)
  const [away, setAway] = useState('')
  const talk = frame.bar || (page && away !== frame.at && !frame.browse)
  return (
    <Col w="fill" h="fill" gap={0} bg={GROUND}>
      <Row w="fill" h={56} gap={6} pad={[10, 0]}>
        <Round h={42} icon={frame.browse ? 'close' : 'menu'} label={frame.browse ? 'Close the list' : 'Everything'} on={frame.browse} onPress={() => frame.setBrowse(!frame.browse)} />
        <Stack grow><Row h={42} gap={7} pad={[8, 0]} label={`${frame.title}: page menu`} onPress={() => frame.setMenu('main')}><Text size={19} weight={800} lines={1}>{frame.browse ? here?.env_name ?? 'Vampi' : frame.at === 'home' ? 'All pages' : frame.title}</Text>{!frame.browse && <Icon name="chevron-down" size={15} color="muted" />}</Row>{frame.menu && <PageMenu frame={frame} />}</Stack>
        <Round h={42} icon="search" label="Search" onPress={() => frame.setOver('search')} /><Stack w={42} h={42}><Round h={42} icon="chat" label={waits ? 'A chat waits for your answer' : 'Chats'} on={frame.at === 'chat'} onPress={() => frame.go(frame.at === 'chat' ? 'home' : 'chat', {})} />{(waits || busy) && <Col x={29} y={2} w={12} h={12} radius={6} bg={waits ? 'warn' : 'accent'} border="bg" borderW={2} />}</Stack>
      </Row>
      {frame.browse ? (
        <Scroll w="fill" h="fill" gap={8} pad={[6, 14, 24, 14]}>
          <Stack w="fill"><Row w="fill" h={54} gap={12} pad={[16, 0]} radius={18} bg="surface" label="Environments" onPress={() => frame.setOver('environments')}><Logo size={18} /><Text weight={700} grow>{here?.env_name ?? 'Vampi'}</Text><Text size="sm" color="muted">Change machine</Text></Row>{frame.over === 'environments' && <EnvironmentMenu onClose={() => frame.setOver('')} />}</Stack>
          {asks > 0 && <Row w="fill" h={54} pad={[16, 0]} radius={18} bg="warn" label="Open questions" onPress={() => frame.go('questions')}><Text weight={800} color="onAccent">{asks === 1 ? 'One question waits for you' : `${asks} questions wait for you`}</Text></Row>}
          <Row w="fill" gap={8} wrap>{[['home', 'layers', 'All pages'], ['library', 'grid', 'Library'], ['styles', 'palette', 'Styles'], ['settings', 'settings', 'Settings']].map(([id, icon, t]) => <Pill key={id} icon={icon} title={t} on={frame.at === id} onPress={() => frame.go(id)} />)}<Pill icon="undo" title="Undo" onPress={() => app.do('undo')} /></Row>
          <Col w="fill" gap={0} radius={22} bg="surface" pad={[16, 6]}>{pages.map((p, i) => <Row key={p.id} w="fill" minH={56} gap={14} border={i ? 'line' : undefined} borders="t" label={p.title} onPress={() => frame.go(p.id)}><Icon name={p.icon ?? 'file'} size={20} color="accent" /><Col grow gap={0}><Text weight={700} lines={1}>{p.title}</Text><Text size="sm" color="muted" lines={1}>{p.about}</Text></Col></Row>)}</Col>
        </Scroll>
      ) : (
        <Col w="fill" h="fill" gap={0} radius={[24, 24, 0, 0]} bg="bg" clip><OfflineBar /><PageTrouble page={frame.at} /><Outlet w={screen.width} h="fill" radius={[24, 24, 0, 0]} /></Col>
      )}
      <TryBar />
      {talk && <PageBar frame={frame} onClose={() => { frame.setBar(false); setAway(frame.at) }} />}
      {!talk && frame.at !== 'chat' && !frame.browse && <Row w="fill" pad={10}><Row w="fill" h={50} gap={10} pad={[20, 0]} radius={25} bg="surface" border="line" label="Say what to make or change" onPress={() => (page ? setAway('') : frame.newChat())}><Text color="muted" grow>Say what to make or change</Text><Icon name="arrow-up" size={18} color="accent" /></Row></Row>}
    </Col>
  )
}

// The pages, since what to ask stands beside them.
export function Home() {
  const { pages, working, asks, trouble } = useHome(), apps = useRecords('library'), phone = screen.narrow, pad = phone ? 16 : 26, w = screen.width - pad * 2, cols = phone ? 2 : Math.max(2, Math.floor(w / 250)), gap = phone ? 14 : 20, each = Math.floor((w - gap * (cols - 1)) / cols), view = phone ? [390, 340] : [960, 640]
  const head = (t, end) => <Row w="fill" h={32}><Text size="lg" weight={800} grow>{t}</Text>{end}</Row>
  return (
    <Col w="fill" gap={26} pad={[12, pad, 40, pad]}>
      {asks[0] && <Col w="fill" pad={18} radius={22} bg="surface" border="warn" borderW={2}><Question ask={asks[0]} /></Col>}
      {[...working, ...trouble].map(c => <Row key={c.id} w="fill" minH={50} gap={12} pad={[18, 8]} radius={18} bg="surface" label={c.title} onPress={() => (c.why ? app.open('settings', { section: 'automations', item: c.id }) : app.open('chat', { chat: c.id }))}>{c.why ? <Icon name="alert" size={17} color="bad" /> : <Spinner size={17} color="accent" />}<Text weight={700} lines={1}>{c.title}</Text><Row grow><Text size="sm" color="muted" lines={1}>{c.why ?? (c.activity || 'Working')}</Text></Row></Row>)}
      {pages.length > 0 && <Row w="fill" gap={gap} wrap align="start">{pages.map(p => <Col key={p.id} w={each} gap={8} label={`Open ${p.title}`} hover={{ opacity: 0.88 }} onPress={() => app.open(p.id)}><Picture of={p} w={each} view={view} /><Row w="fill" gap={8} pad={[6, 0]}><Text weight={700} lines={1} grow>{p.title}</Text><Text size="xs" color="muted">{ago(p.opened_ms)}</Text></Row></Col>)}</Row>}
      {!pages.length && <Empty icon="layers" title="No pages yet">Say what you need, or keep an app from the library.</Empty>}
      {apps.length > 0 && <Col w="fill" gap={12}>{head('From the library', <Button kind="quiet" size="sm" onPress={() => app.open('library')}>All of it</Button>)}<Row w="fill" gap={gap} align="start">{Array.from({ length: Math.min(cols, apps.length) }, (_, i) => <AppCard key={i} app={apps[(11 + i * 7) % apps.length]} w={each} view={view} onPress={() => app.open('library', { q: apps[(11 + i * 7) % apps.length]?.title })} />)}</Row></Col>}
    </Col>
  )
}

// ---- parts

export function Prompt({ message, last, docked, onEdit }) {
  const about = message.about?.map(a => a.words).join(', ') ?? message.page?.title
  return <Col w="fill" align="end" gap={5}>{about && <Text size="xs" color="muted" lines={1}>About {about}</Text>}<Col w="hug" maxW={docked || screen.narrow ? '88%' : 580} pad={[18, 12]} bg="accent" radius={[22, 22, 6, 22]}><Text select color="onAccent" weight={600}>{message.text}</Text></Col>{last && <Button kind="quiet" size="sm" icon="edit" label="Edit and send again" onPress={onEdit} />}</Col>
}
export function Answer({ message }) {
  return <Col w="hug" maxW="94%" pad={[18, 14]} gap={6} bg="surface" border="line" radius={[22, 22, 22, 6]}><Markdown w="fill" text={message.text ?? ''} />{message.status === 'stopped' && <Text size="sm" color="muted">You stopped it here.</Text>}</Col>
}
export function Button({ kind = 'plain', size = 'md', icon, iconEnd, onPress, off, wide, label, children, ...rest }) {
  const s = useStyle(), high = { sm: s.control.h - 6, md: s.control.h, lg: s.control.h + 12 }[size], words = children !== undefined && children !== null
  const skin = off ? { bg: 'raised/70', color: 'muted' } : { primary: { bg: 'accent', color: 'onAccent', hover: { opacity: 0.9 } }, plain: { bg: 'raised', color: 'text', hover: { bg: 'line' } }, outline: { color: 'text', border: 'line', hover: { bg: 'raised' } }, quiet: { color: 'accent', hover: { bg: 'raised' } }, danger: { bg: 'bad/10', color: 'bad', hover: { bg: 'bad/20' } } }[kind]
  return <Row h={screen.narrow ? Math.max(high, 44) : high} minW={words ? undefined : high} pad={[words ? (size === 'sm' ? 13 : 19) : 0, 0]} gap={8} justify="center" radius={999} w={wide ? 'fill' : 'hug'} label={label} onPress={off ? undefined : onPress} motion="smooth" {...skin} {...rest}>{icon && <Icon name={icon} size={17} />}{words && <Text size="sm" weight={700} lines={1}>{children}</Text>}{iconEnd && <Icon name={iconEnd} size={17} />}</Row>
}
