// A control room: the page in use on the large screen, others beside it on small ones, and lamps and a log around them.
import { useHome, SetUp } from 'screens/home'
import { usePlaces, useCommands } from 'screens/shell'
import { PageBar, PageMenu } from 'screens/page-bar'
import { EnvironmentMenu, linkOf } from 'screens/environments'
import { OfflineBar } from 'screens/offline'
import { PageTrouble } from 'screens/notices'
import { FindMore } from 'screens/paste'
import { TryBar } from 'screens/styles'
import { Question } from 'screens/questions'
import { ago, clock, date, daysAgo } from 'kit/words'
import Chat from 'screens/chat'

export const style = {
  title: 'Control room', about: 'One large screen, many small ones, lamps and a log', dark: true,
  colors: { bg: '#0f1417', surface: '#161d21', raised: '#232d33', line: '#33424a', text: '#dfe9ec', muted: '#9fb1b9', accent: '#52d6c0', onAccent: '#04211c', good: '#7ddc8a', warn: '#ffc857', bad: '#ff8a75' },
  fonts: { body: 'condensed', title: 'condensed' }, sizes: { xs: 13, sm: 14, md: 16, lg: 18, xl: 22, title: 28, hero: 48 }, weights: { title: 600, label: 600 },
  radius: { control: 3, card: 4, pill: 3 }, control: { h: 32, touch: 46, pad: 13 }, card: { bg: 'surface', border: 'line', pad: 14, shadow: null },
  shadow: { card: null, pop: { y: 12, blur: 40, color: '#000000b0' } }, chart: ['accent', '#ffc857', '#7ea8ff', '#ff8a75', '#7ddc8a', '#c59cf0'],
}
// The frame's own words grow with the size of text a person chose.
const up = n => Math.round(n * 2 * useStyle().sizes.md / style.sizes.md) / 2
const STEEL = '#252e33', EDGE = '#3c4a52', PIT = '#06090b'

const Lamp = ({ tone, on, size = 10 }) => <Col w={size} h={size} radius={size / 2} bg={on ? tone : '#0a0f12'} border={on ? tone : EDGE} shadow={on ? { y: 0, blur: 10, color: tone } : undefined} />
// A sign with its lamp: lit when there is something to know.
const Sign = ({ tone, on, title, value, onPress }) => <Row h={screen.narrow ? 40 : 34} gap={9} pad={[11, 0]} bg="#1a2226" border={EDGE} radius={3} hover={onPress ? { bg: 'raised' } : undefined} label={`${title}: ${value}`} onPress={onPress}><Lamp tone={tone} on={on} /><Text size="sm" weight={600} upper track={0.8} color="muted" lines={1}>{title}</Text><Text size={up(15)} weight={600} lines={1}>{value}</Text></Row>
const Key = ({ icon, title, on, onPress }) => <Row h={34} gap={8} pad={[12, 0]} justify="center" radius={3} bg={on ? 'accent' : { from: '#364249', to: '#28333a', angle: 180 }} color={on ? 'onAccent' : 'text'} border={on ? 'accent' : '#4a5a63'} shadow={{ y: 2, blur: 0, color: '#0a0f12' }} hover={{ border: 'muted' }} label={title} onPress={onPress}>{icon && <Icon name={icon} size={16} />}<Text size={up(15)} weight={600} lines={1}>{title}</Text></Row>

function Monitor({ page: p, path, w, n, live, onPress }) {
  const h = Math.round(w * 0.58)
  return (
    <Col w={w} gap={0} pad={6} bg={STEEL} border={live ? 'accent' : EDGE} radius={5} hover={{ border: 'accent' }} label={`Put ${p.title} on the large screen`} onPress={onPress}>
      <Preview page={path} w={w - 14} h={h} view={[1000, 580]} radius={3}><Stack w={w - 14} h={h} align="center" justify="center" bg={PIT}><Col w="hug" align="center" gap={6}><Icon name={p.icon ?? 'file'} size={26} color="#5f747e" /><Text size="xs" color="#8ea2ab">{p.broken ? 'No picture' : 'Stand by'}</Text></Col></Stack></Preview>
      <Row w="fill" h={24} gap={8} pad={[2, 4, 0, 2]}><Text size="xs" mono color="muted">{n}</Text><Text size={up(15)} weight={600} lines={1} grow>{p.title}</Text><Lamp size={7} tone={p.broken ? 'bad' : 'good'} on={p.broken || live} /></Row>
    </Col>
  )
}

function useLog() {
  const { chats } = usePlaces(), trouble = useRecords('automations', { where: { status: ['failing', 'refused'] } }), changes = useRecords('changes', { sort: '-at_ms', limit: 6 })
  return [...trouble.map(t => ({ id: t.id, at: t.at_ms, tone: 'bad', text: t.title, more: t.why, go: () => app.open('settings', { section: 'automations', item: t.id }) })),
    ...chats.slice(0, 10).map(c => ({ id: c.id, at: c.at_ms, tone: c.waits ? 'warn' : c.status === 'running' ? 'accent' : c.unread ? 'good' : 'muted', text: c.title || 'New chat', more: c.waits ? 'waits for your answer' : c.status === 'running' ? c.activity || 'working' : c.unread ? 'answered' : 'done', go: () => app.open('chat', { chat: c.id }) })),
    ...changes.filter(c => c.at_ms).map(c => ({ id: 'ch' + c.id, at: c.at_ms, tone: 'muted', text: c.title, more: c.text ?? 'changed', go: () => c.page && app.open(c.page) }))].sort((a, b) => (b.at ?? 0) - (a.at ?? 0))
}
const LogLine = ({ l }) => <Row w="fill" h={screen.narrow ? 40 : 24} gap={12} pad={[12, 0]} hover={{ bg: 'raised' }} label={l.text} onPress={l.go}><Text mono size={up(12)} color="muted" w={50} lines={1}>{!l.at ? '' : daysAgo(l.at) ? date(l.at) : clock(l.at)}</Text><Col w={8} h={8} radius={4} bg={l.tone} /><Text size={up(15)} lines={1}>{l.text}</Text><Text size={up(15)} color="muted" lines={1} grow>{l.more}</Text></Row>

export function WideFrame({ frame }) {
  useCommands(frame, [{ id: 'side', title: `${frame.slim ? 'Show' : 'Hide'} the small screens` }])
  const { pages, waits, busy, asks, pathOf } = usePlaces(), here = useRecord('session', 'this'), at = useNow(1000), log = useLog(), W = screen.width, H = screen.height, link = linkOf(here?.link ?? 'online')
  const wall = frame.slim ? 0 : Math.max(210, Math.min(290, Math.round(W * 0.2))), others = pages.filter(p => p.id !== frame.at), dock = frame.docked ? Math.min(390, W * 0.36) : 0, main = W - 24 - (wall ? wall + 10 : 0) - (dock ? dock + 10 : 0), d = new Date(at)
  return (
    <Col w="fill" h="fill" gap={10} pad={12} bg={{ from: '#1c2428', to: '#12181b', angle: 180 }}>
      <Row w="fill" h={36} gap={8}>
        <Stack w="hug"><Row h={34} gap={10} pad={[10, 0]} label={`${here?.env_name ?? 'Vampi'}: environments`} hover={{ bg: 'raised' }} radius={3} onPress={() => frame.setOver(frame.over === 'environments' ? '' : 'environments')}><Logo size={17} /><Text size={19} weight={600} upper track={1}>{here?.env_name ?? 'Vampi'}</Text></Row>{frame.over === 'environments' && <EnvironmentMenu onClose={() => frame.setOver('')} />}</Stack>
        <Sign title="Line" tone={link.tone === 'muted' ? 'bad' : link.tone} on value={link.words} onPress={() => frame.go('environments')} /><Sign title="Agents" tone="accent" on={busy} value={busy ? 'Working' : 'Idle'} onPress={() => frame.go('chat', {})} /><Sign title="Questions" tone="warn" on={asks > 0 || waits} value={String(asks)} onPress={() => frame.go('questions')} />
        <Space /><Text mono size={19} weight={600} color="accent">{`${clock(at)}:${String(d.getSeconds()).padStart(2, '0')}`}</Text>
      </Row>
      <Row w="fill" h="fill" gap={10} align="stretch">
        <Col w={main} h="fill" gap={0} pad={8} bg={STEEL} border={EDGE} radius={7}>
          <Row w="fill" h={36} gap={8} pad={[0, 2, 6, 6]}>
            <Lamp tone="bad" on size={9} /><Stack w="hug"><Row h={30} gap={8} pad={[4, 0]} label={`${frame.title}: page menu`} onPress={() => frame.setMenu(frame.menu ? '' : 'main')}><Text size={19} weight={600} upper track={0.8} lines={1}>{frame.title}</Text><Icon name="chevron-down" size={14} color="muted" /></Row>{frame.menu && <PageMenu frame={frame} />}</Stack>
            <Space /><Key icon="edit" title="Change" on={frame.bar} onPress={() => frame.setBar(!frame.bar)} />{frame.at !== 'chat' && <Key icon="chat" title={frame.docked ? 'Hide the chat' : 'Chat'} on={frame.docked} onPress={frame.toggleChat} />}
          </Row>
          <OfflineBar /><PageTrouble page={frame.at} /><Outlet w={main - 18} h="fill" radius={5} border={PIT} borderW={1} /><TryBar />{frame.bar && <PageBar frame={frame} onClose={() => frame.setBar(false)} />}
        </Col>
        {dock > 0 && <Col w={dock} h="fill" bg="bg" border={EDGE} radius={7} clip><Chat docked chat={frame.chat} about={{ id: frame.at, title: frame.title }} onClose={() => frame.setDock(false)} /></Col>}
        {wall > 0 && <Scroll w={wall} h="fill" gap={8}>{others.map(p => <Monitor key={p.id} page={p} path={pathOf(p.id)} n={String(pages.indexOf(p) + 1).padStart(2, '0')} w={wall} onPress={() => frame.go(p.id)} />)}{!others.length && <Text size="sm" color="muted">Pages you make or paste show here.</Text>}</Scroll>}
      </Row>
      <Row w="fill" h={118} gap={10} align="stretch">
        <Col grow h="fill" gap={0} bg={PIT} border={EDGE} radius={5}><Row w="fill" h={24} pad={[12, 0]}><Text size="xs" weight={600} upper track={1} color="muted">Log</Text></Row><Scroll w="fill" h="fill" gap={0}>{log.map(l => <LogLine key={l.id} l={l} />)}</Scroll></Col>
        <Col w={404} gap={8} justify="center">
          <Row w="fill" gap={8}><Key icon="home" title="Overview" on={frame.at === 'home'} onPress={() => frame.go('home')} /><Key icon="chat" title="Chats" on={frame.at === 'chat'} onPress={() => frame.go('chat', {})} /></Row>
          <Row w="fill" gap={8}><Key icon="palette" title="Styles" on={frame.at === 'styles'} onPress={() => frame.go('styles')} /><Key icon="settings" title="Settings" on={frame.at === 'settings'} onPress={() => frame.go('settings')} /><Key icon="undo" title="Undo" onPress={() => app.do('undo')} /></Row>
          <Row w="fill" gap={8}><Key icon="search" title="Search" onPress={() => frame.setOver('search')} /><Key icon="monitor" title={frame.slim ? 'Small screens on' : 'Small screens off'} onPress={() => frame.fold(!frame.slim)} /></Row>
        </Col>
      </Row>
    </Col>
  )
}

export function PhoneFrame({ frame }) {
  const { pages, waits, busy, asks, pathOf } = usePlaces(), here = useRecord('session', 'this'), log = useLog(), W = screen.width, link = linkOf(here?.link ?? 'online'), other = pages.filter(p => p.id !== frame.at)
  return (
    <Col w="fill" h="fill" gap={0} bg="#151c20">
      <Scroll dir="x" w="fill" h={52} gap={6} pad={[8, 0]} align="center"><Stack w="hug"><Row h={40} gap={8} pad={[8, 0]} label="Environments" onPress={() => frame.setOver('environments')}><Logo size={17} /><Text size="lg" weight={600} upper track={0.8}>{here?.env_name ?? 'Vampi'}</Text></Row>{frame.over === 'environments' && <EnvironmentMenu onClose={() => frame.setOver('')} />}</Stack>
        {link.tone !== 'good' && <Sign title="Line" tone="bad" on value={link.words} />}<Sign title="Questions" tone="warn" on={asks > 0} value={String(asks)} onPress={() => frame.go('questions')} /><Sign title="Agents" tone="accent" on={busy} value={busy ? 'Working' : 'Idle'} onPress={() => frame.go('chat', {})} /></Scroll>
      <Col w="fill" h="fill" gap={0} pad={[6, 0]}>
        <Col w="fill" h="fill" gap={0} pad={6} bg={STEEL} border={EDGE} radius={7}>
          <Row w="fill" h={42} gap={8} pad={[6, 0]}><Lamp tone="bad" on={!frame.browse} size={9} /><Stack grow><Row h={42} gap={8} label={`${frame.title}: page menu`} onPress={() => frame.setMenu('main')}><Text size={19} weight={600} upper track={0.6} lines={1}>{frame.browse ? 'Log and controls' : frame.title}</Text><Icon name="chevron-down" size={14} color="muted" /></Row>{frame.menu && <PageMenu frame={frame} />}</Stack><Button kind="quiet" icon="search" label="Search" onPress={() => frame.setOver('search')} /></Row>
          {frame.browse ? <Scroll w="fill" h="fill" gap={12} pad={[4, 4, 12, 4]}><Grid cols={2} gap={8}>{[['styles', 'palette', 'Styles'], ['settings', 'settings', 'Settings']].map(([id, icon, t]) => <Key key={id} icon={icon} title={t} onPress={() => frame.go(id)} />)}<Key icon="clipboard" title="Paste" onPress={() => app.do('paste')} /><Key icon="undo" title="Undo" onPress={() => app.do('undo')} /></Grid><Col w="fill" bg={PIT} border={EDGE} radius={4} pad={[0, 6]}>{pages.map(p => <Row key={p.id} w="fill" h={44} gap={12} pad={[12, 0]} label={p.title} onPress={() => frame.go(p.id)}><Icon name={p.icon ?? 'file'} size={17} color="accent" /><Text weight={600} grow lines={1}>{p.title}</Text></Row>)}</Col><Col w="fill" bg={PIT} border={EDGE} radius={4} pad={[0, 6]}>{log.map(l => <LogLine key={l.id} l={l} />)}</Col></Scroll>
            : <><OfflineBar /><PageTrouble page={frame.at} /><Outlet w={W - 26} h="fill" radius={5} border={PIT} /><TryBar />{frame.bar && <PageBar frame={frame} onClose={() => frame.setBar(false)} />}</>}
        </Col>
      </Col>
      {!frame.bar && !frame.browse && other.length > 0 && <Scroll dir="x" w="fill" h={106} gap={6} pad={[6, 6]} align="center">{other.map(p => <Monitor key={p.id} page={p} path={pathOf(p.id)} n={String(pages.indexOf(p) + 1).padStart(2, '0')} w={112} onPress={() => frame.go(p.id)} />)}</Scroll>}
      {!frame.bar && <Row w="fill" h={56} gap={6} pad={[6, 0]}>{[['home', 'Overview', () => frame.go('home'), !frame.browse && frame.at === 'home'], ['list', 'Controls', () => frame.setBrowse(!frame.browse), frame.browse], ['edit', 'Change', () => { frame.setBrowse(false); frame.setBar(true) }], ['chat', waits ? 'Needs you' : 'Chats', () => frame.go('chat', {}), !frame.browse && frame.at === 'chat']].map(([icon, t, go, on]) => <Row key={icon} grow h={44} gap={6} justify="center" radius={3} bg={on ? 'accent' : { from: '#364249', to: '#28333a', angle: 180 }} color={on ? 'onAccent' : t === 'Needs you' ? 'warn' : 'text'} border="#4a5a63" label={t} onPress={go}><Text size={up(15)} weight={600} lines={1}>{t}</Text></Row>)}</Row>}
    </Col>
  )
}

// The overview: what waits, what runs, and the state of every page in a table.
export function Home() {
  const { pages, chats, working, asks, trouble, agents, able, words, setWords, send } = useHome(), phone = screen.narrow, split = screen.width > 720
  const panel = (title, value, kids, tone) => <Col w="fill" gap={0} bg="surface" border="line" radius="card" clip><Row w="fill" h={36} pad={[14, 0]} bg="raised"><Text size="sm" weight={600} upper track={1} color="muted" grow>{title}</Text><Text mono size="md" weight={700} color={tone ?? 'accent'}>{value}</Text></Row>{kids}</Col>
  const line = (key, lamp, a, b, c, go) => <Row key={key} w="fill" minH={phone ? 44 : 34} gap={12} pad={[14, 4]} border="line" borders="t" hover={{ bg: 'raised' }} label={a} onPress={go}><Lamp size={9} tone={lamp} on={lamp !== 'off'} /><Text weight={600} lines={1} w={phone ? undefined : 190} grow={phone}>{a}</Text>{!phone && <Text color="muted" lines={1} grow>{b}</Text>}<Text mono size={up(12)} color="muted">{c}</Text></Row>
  return (
    <Col w="fill" gap={12} pad={phone ? 12 : 18}>
      {able ? <Row w="fill" gap={8} align="end" pad={[6, 6, 6, 14]} bg={PIT} border="accent/60" radius={4}><Row grow minH={38}><Entry grow lines={words.length > 80 ? 3 : 1} focus={!phone} size={18} label="Ask for anything" placeholder={phone ? 'What should be made or done?' : 'What should be made, changed or done?'} value={words} onChange={setWords} onEnter={send} /></Row><Button kind="primary" h={38} off={!words.trim()} onPress={send}>Ask</Button></Row> : <SetUp agents={agents} />}
      <Grid cols={split ? 2 : 1} gap={12}>
        {panel('Waiting for you', asks.length, asks[0] ? <Col w="fill" pad={14} border="line" borders="t"><Question ask={asks[0]} /></Col> : <Row h={44} pad={[14, 0]}><Text color="muted">Nothing waits for you.</Text></Row>, asks.length ? 'warn' : 'good')}
        {panel('Running', working.length, <>{working.map(c => line(c.id, 'accent', c.title, c.activity || 'working', ago(c.at_ms), () => app.open('chat', { chat: c.id })))}{trouble.map(t => line(t.id, 'bad', t.title, t.why, ago(t.at_ms), () => app.open('settings', { section: 'automations', item: t.id })))}{!working.length && !trouble.length && <Row h={44} pad={[14, 0]}><Text color="muted">Nothing runs now.</Text></Row>}</>)}
      </Grid>
      {panel('Pages', pages.length, pages.length ? pages.map(p => line(p.id, p.broken ? 'bad' : 'good', p.title, p.broken ? 'Its last change does not work' : p.about, ago(p.opened_ms), () => app.open(p.id))) : <Row w="fill" pad={[10, 14]} border="line" borders="t"><FindMore /></Row>)}
      {panel('Chats', chats.length, chats.slice(0, 6).map(c => line(c.id, c.unread ? 'good' : 'off', c.title || 'New chat', c.unread ? 'a new answer' : 'done', ago(c.at_ms), () => app.open('chat', { chat: c.id }))))}
    </Col>
  )
}

// ---- parts: keys that go down, switches with a lamp

export function Button({ kind = 'plain', size = 'md', icon, iconEnd, onPress, off, wide, label, children, ...rest }) {
  const s = useStyle(), high = { sm: s.control.h - 4, md: s.control.h, lg: s.control.h + 10 }[size], words = children !== undefined && children !== null
  const skin = off ? { bg: 'surface', color: 'muted', border: 'line' } : { primary: { bg: 'accent', color: 'onAccent', border: 'accent', shadow: { y: 2, blur: 0, color: '#00000066' }, hover: { opacity: 0.9 } }, plain: { bg: 'raised', color: 'text', border: 'line', shadow: { y: 2, blur: 0, color: '#00000066' }, hover: { border: 'muted' } }, outline: { color: 'text', border: 'line', hover: { bg: 'raised' } }, quiet: { color: 'muted', hover: { bg: 'raised', color: 'text' } }, danger: { bg: 'bad/15', color: 'bad', border: 'bad/60', hover: { bg: 'bad/25' } } }[kind]
  return <Row h={screen.narrow ? Math.max(high, 42) : high} minW={words ? undefined : high} pad={[words ? (size === 'sm' ? 10 : s.control.pad) : 0, 0]} gap={7} justify="center" radius="control" w={wide ? 'fill' : 'hug'} label={label} onPress={off ? undefined : onPress} {...skin} {...rest}>{icon && <Icon name={icon} size={16} />}{words && <Text size={15} weight={600} lines={1}>{children}</Text>}{iconEnd && <Icon name={iconEnd} size={16} />}</Row>
}
export function Switch({ checked, onChange, children, label, off }) {
  return <Row gap={12} minH={screen.narrow ? 42 : 28} label={label ?? (typeof children === 'string' ? children : 'Switch')} onPress={off ? undefined : () => onChange?.(!checked)}><Row w={58} h={26} gap={7} pad={[7, 0]} radius={3} bg={PIT} border="line"><Lamp tone="good" on={checked} size={9} /><Text size={13} weight={600} color={checked ? '#7ddc8a' : '#9fb1b9'}>{checked ? 'ON' : 'OFF'}</Text></Row>{typeof children === 'string' ? <Text>{children}</Text> : children}</Row>
}
export function Progress({ value = 0, color = 'accent', h = 10 }) {
  return <Draw w="fill" h={Math.max(8, h)}>{({ w }) => { const n = Math.max(6, Math.floor(w / 6)); return Array.from({ length: n }, (_, i) => <Rect key={i} x={i * 6} y={0} w={4} h={Math.max(8, h)} fill={(i + 0.5) / n < value ? color : 'line'} />) }}</Draw>
}
export function Prompt({ message, last, onEdit }) {
  return <Row w="fill" gap={14} align="start" pad={[14, 12]} bg="raised" border="accent" borderW={3} borders="l"><Text mono size={up(12)} color="accent">{message.at_ms ? clock(message.at_ms) : ''}</Text><Text select grow weight={600} size={up(17)}>{message.text}</Text>{last && <Button kind="quiet" size="sm" icon="edit" label="Edit and send again" onPress={onEdit} />}</Row>
}
