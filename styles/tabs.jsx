// A strip of open pages and one line that says where you are. The same line goes anywhere, finds anything and asks.
import { useHome, SetUp, Start } from 'screens/home'
import { usePlaces, useCommands } from 'screens/shell'
import { useSearch } from 'screens/search'
import { Picture } from 'screens/library'
import { PageBar, PageMenu } from 'screens/page-bar'
import { EnvironmentMenu, linkOf } from 'screens/environments'
import { OfflineBar } from 'screens/offline'
import { PageTrouble } from 'screens/notices'
import { TryBar } from 'screens/styles'
import { Question } from 'screens/questions'
import { ago } from 'kit/words'
import Chat from 'screens/chat'

export const style = {
  title: 'Tabs', about: 'Open pages in a strip, one line to go anywhere', dark: false,
  colors: { bg: '#ffffff', surface: '#ffffff', raised: '#eef1f5', line: '#d5dbe3', text: '#161c26', muted: '#505b6b', accent: '#0a5fb4', onAccent: '#ffffff', good: '#17693b', warn: '#7c5000', bad: '#b3261e' },
  fonts: { body: 'sans', title: 'sans' }, sizes: { xs: 12, sm: 13, md: 14, lg: 16, xl: 20, title: 26, hero: 40 }, weights: { title: 600, label: 500 },
  radius: { control: 9, card: 10, pill: 999 }, control: { h: 34, touch: 46, pad: 15 }, card: { bg: 'surface', border: 'line', pad: 16, shadow: { y: 1, blur: 3, color: '#161c2614' } },
  shadow: { card: { y: 1, blur: 3, color: '#161c2614' }, pop: { y: 12, blur: 36, color: '#161c2638' } }, chart: ['accent', '#c2571a', '#17693b', '#7c4fb0', '#0f7d86', '#a8821a'],
}
// The frame's own words grow with the size of text a person chose.
const up = n => Math.round(n * 2 * useStyle().sizes.md / style.sizes.md) / 2
const STRIP = '#d9e0e9', NAMES = { home: ['home', 'New tab'], library: ['grid', 'Library'], styles: ['palette', 'Styles'], settings: ['settings', 'Settings'], chat: ['chat', 'Chats'], questions: ['help', 'Questions'] }

function useTabs(frame) {
  const { pages, ...rest } = usePlaces(), at = frame.at, last = [...pages].sort((a, b) => (b.opened_ms ?? 0) - (a.opened_ms ?? 0)).filter(p => p.id !== at).slice(0, 3).map(p => p.id)
  const [tabs, setTabs] = useState(() => last)
  const all = tabs.includes(at) ? tabs : [...tabs, at]
  useEffect(() => { if (!tabs.includes(at)) setTabs(all) }, [at])
  const close = id => { const i = all.indexOf(id), next = all.filter(t => t !== id); setTabs(next.length ? next : ['home']); if (id === at) frame.go(next[Math.max(0, i - 1)] ?? 'home') }
  // A tab carried over another takes its place.
  const [held, setHeld] = useState(null)
  const carry = (id, w) => e => { if (e.phase === 'start') { setHeld(all.indexOf(id)); return } const to = Math.max(0, Math.min(all.length - 1, (held ?? all.indexOf(id)) + Math.round(e.dx / w))), next = all.filter(t => t !== id); next.splice(to, 0, id); setTabs(next); if (e.phase === 'end') setHeld(null) }
  const show = id => { const p = pages.find(p => p.id === id), own = NAMES[id]; return { icon: own?.[0] ?? p?.icon ?? 'file', title: own?.[1] ?? p?.title ?? (id === at ? frame.title : id.split('/').pop()), page: p } }
  return { ...rest, pages, tabs: all, close, carry, show }
}

// Where you are, until it is pressed: then what is typed goes there, finds it or asks.
function Address({ frame, icon, big }) {
  const [on, setOn] = useState(false)
  const [q, setQ] = useState('')
  const [at, setAt] = useState(0)
  const here = useRecord('session', 'this'), rows = useSearch(frame, q).slice(0, 9), lit = Math.min(at, rows.length - 1), shut = () => { setOn(false); setQ(''); setAt(0) }, run = r => { shut(); r?.run() }
  useKey('down', () => { if (on) setAt((lit + 1) % rows.length) }); useKey('up', () => { if (on) setAt((lit + rows.length - 1) % rows.length) }); useKey('escape', () => { if (on) shut() })
  const h = big ? 46 : 36
  return (
    <Stack grow>
      <Row w="fill" h={h} gap={9} pad={[13, 0]} radius={999} bg={on ? 'surface' : 'raised'} border={on ? 'accent' : 'raised'} borderW={2} hover={on ? undefined : { border: 'line' }} label="Go to, find or ask" onPress={on ? undefined : () => setOn(true)}>
        <Icon name={on ? 'search' : icon} size={16} color="muted" />
        {on ? <Entry grow focus size={big ? 16 : 14} label="Go to, find or ask" placeholder="Go to a page, find anything, or say what to change" value={q} onChange={v => { setQ(v); setAt(0) }} onEnter={() => run(rows[lit])} />
          : <><Text size={up(big ? 16 : 14)} color="muted" lines={1}>{(here?.env_name ?? 'Vampi').toLowerCase().replaceAll(' ', '-')}<Text color="muted"> / </Text><Text color="text" weight={500}>{frame.at === 'home' ? '' : frame.title.toLowerCase().replaceAll(' ', '-')}</Text></Text><Space />{here && here.link !== 'online' && <Row h={22} pad={[9, 0]} radius={99} bg="warn/15"><Text size="xs" weight={600} color="warn">{linkOf(here.link).words}</Text></Row>}</>}
      </Row>
      {on && (
        <Layer place="under" onClose={shut}>
          <Col w={big ? screen.width - 24 : Math.min(720, screen.width - 260)} gap={0} pad={6} bg="surface" border="line" radius={14} shadow="pop" enter="fade">
            {rows.map((r, i) => <Row key={r.id} w="fill" h={big ? 48 : 38} gap={12} pad={[12, 0]} radius={9} bg={i === lit ? 'raised' : undefined} hover={{ bg: 'raised' }} label={r.title} onPress={() => run(r)}><Icon name={r.icon} size={16} color="muted" /><Text lines={1} weight={i === lit ? 600 : 400}>{r.title}</Text><Row grow><Text size="sm" color="muted" lines={1}>{r.words ? `“${r.words}”` : r.detail}</Text></Row></Row>)}
          </Col>
        </Layer>
      )}
    </Stack>
  )
}
const Knob = ({ icon, label, on, mark, h = 36, onPress }) => <Stack w={h} h={h} align="center" justify="center" radius={999} bg={on ? 'accent/15' : undefined} hover={{ bg: 'raised' }} label={label} tip={label} onPress={onPress}><Icon name={icon} size={18} color={on ? 'accent' : 'text'} />{mark && <Col x={h - 14} y={6} w={9} h={9} radius={5} bg="warn" border="surface" borderW={1.5} />}</Stack>

export function WideFrame({ frame }) {
  useCommands(frame, [{ id: 'side', title: `${frame.slim ? 'Show' : 'Hide'} the row of pages` }])
  const t = useTabs(frame), here = useRecord('session', 'this'), W = screen.width, dock = frame.docked ? Math.min(400, W * 0.42) : 0, wide = Math.max(64, Math.min(220, (W - 170) / t.tabs.length)), loose = t.pages.filter(p => !frame.slim)
  return (
    <Col w="fill" h="fill" gap={0} bg={STRIP}>
      <Row w="fill" h={42} gap={0} pad={[7, 10, 0, 10]} align="end">
        <Stack w="hug"><Row h={30} gap={7} pad={[10, 0]} radius={8} hover={{ bg: '#ffffff88' }} label={`${here?.env_name ?? 'Vampi'}: environments`} onPress={() => frame.setOver(frame.over === 'environments' ? '' : 'environments')}><Logo size={16} color="#a01228" /><Icon name="chevron-down" size={12} color="muted" /></Row>{frame.over === 'environments' && <EnvironmentMenu onClose={() => frame.setOver('')} />}</Stack>
        <Space w={6} />
        {t.tabs.map((id, i) => { const { icon, title, page } = t.show(id), on = id === frame.at, next = t.tabs[i + 1]
          return (
            <Row key={id} w={wide} h={35} gap={8} pad={[0, wide < 110 ? 6 : 8, 0, 12]} radius={[10, 10, 0, 0]} bg={on ? 'surface' : undefined} hover={on ? undefined : { bg: '#ffffff77' }} label={title} tip={title} onPress={() => frame.go(id)} onDrag={t.carry(id, wide)} motion="smooth">
              <Icon name={icon} size={15} color={page?.broken ? 'bad' : on ? 'accent' : 'muted'} /><Text size="sm" grow lines={1} weight={on ? 600 : 400}>{title}</Text>
              {(on || wide > 130) && <Stack w={20} h={20} align="center" justify="center" radius={99} hover={{ bg: 'line' }} label={`Close ${title}`} onPress={() => t.close(id)}><Icon name="close" size={12} color="muted" /></Stack>}
              {!on && next && next !== frame.at && <Col w={1} h={16} bg="#a9b4c2" />}
            </Row>
          ) })}
        <Stack w={34} h={32} align="center" justify="center" radius={99} hover={{ bg: '#ffffff88' }} label="New tab" tip="New tab" onPress={() => frame.go('home')}><Icon name="plus" size={16} /></Stack>
      </Row>
      <Row w="fill" h={50} gap={4} pad={[10, 0]} bg="surface">
        <Knob icon="arrow-left" label="Back" onPress={() => app.back()} /><Knob icon="undo" label="Undo the last change" onPress={() => app.do('undo')} />
        <Address frame={frame} icon={t.show(frame.at).icon} />
        {t.asks > 0 && <Button kind="plain" color="warn" border="warn" onPress={() => frame.go('questions')}>{t.asks === 1 ? 'One question' : `${t.asks} questions`}</Button>}
        <Knob icon="edit" label="Change this page" on={frame.bar} onPress={() => frame.setBar(!frame.bar)} />
        {frame.at !== 'chat' && <Knob icon="chat" label={frame.docked ? 'Hide the chat' : 'Show the chat'} on={frame.docked} mark={t.waits} onPress={frame.toggleChat} />}
        <Stack w="hug"><Knob icon="more" label={`${frame.title}: page menu`} on={!!frame.menu} onPress={() => frame.setMenu(frame.menu ? '' : 'main')} />{frame.menu && <PageMenu frame={frame} />}</Stack>
      </Row>
      {!frame.slim && (
        <Row w="fill" h={36} gap={2} pad={[0, 12, 4, 12]} bg="surface" border="line" borders="b">
          <Scroll dir="x" grow h={36} gap={2} align="center">{loose.map(p => <Row key={p.id} h={28} gap={7} pad={[10, 0]} radius={7} hover={{ bg: 'raised' }} label={p.title} onPress={() => frame.go(p.id)}><Icon name={p.icon ?? 'file'} size={14} color="muted" /><Text size="sm" lines={1}>{p.title}</Text></Row>)}</Scroll>
          {['library', 'chat', 'styles', 'settings'].map(id => <Row key={id} h={28} gap={7} pad={[10, 0]} radius={7} hover={{ bg: 'raised' }} label={NAMES[id][1]} onPress={() => frame.go(id, {})}><Icon name={NAMES[id][0]} size={14} color="muted" /><Text size="sm">{NAMES[id][1]}</Text></Row>)}
        </Row>
      )}
      <Row w="fill" h="fill" gap={0} align="stretch" bg="surface">
        <Col grow h="fill" gap={0}><OfflineBar /><PageTrouble page={frame.at} /><Outlet w={W - dock} h="fill" /><TryBar />{frame.bar && <Col w="fill" pad={[0, 0, 10, 0]}><PageBar frame={frame} onClose={() => frame.setBar(false)} /></Col>}</Col>
        {dock > 0 && <Col w={dock} h="fill" border="line" borders="l"><Chat docked chat={frame.chat} about={{ id: frame.at, title: frame.title }} onClose={() => frame.setDock(false)} /></Col>}
      </Row>
    </Col>
  )
}

export function PhoneFrame({ frame }) {
  const t = useTabs(frame), W = screen.width, each = Math.floor((W - 12 * 3) / 2)
  return (
    <Col w="fill" h="fill" gap={0} bg={frame.browse ? STRIP : 'bg'}>
      {frame.browse ? (
        <Scroll w="fill" h="fill" gap={14} pad={12}>
          <Row w="fill" h={44}><Text size={20} weight={600} grow>{t.tabs.length} open</Text><Stack w="hug"><Button kind="quiet" icon="server" label="Environments" onPress={() => frame.setOver('environments')} />{frame.over === 'environments' && <EnvironmentMenu onClose={() => frame.setOver('')} />}</Stack><Button kind="primary" icon="plus" onPress={() => frame.go('home')}>New tab</Button></Row>
          <Row w="fill" gap={12} wrap align="start">{t.tabs.map(id => { const { icon, title, page } = t.show(id); return (
            <Col key={id} w={each} gap={0} radius={14} bg="surface" border={id === frame.at ? 'accent' : 'surface'} borderW={3} clip label={title} onPress={() => frame.go(id)}>
              <Row w="fill" h={40} pad={[10, 0]} gap={6}><Icon name={icon} size={14} color="muted" /><Text size="sm" weight={600} lines={1} grow>{title}</Text><Stack w={34} h={36} align="center" justify="center" label={`Close ${title}`} onPress={() => t.close(id)}><Icon name="close" size={14} color="muted" /></Stack></Row>
              <Preview page={page?.path ?? `screens/${id}`} w={each - 6} view={[390, 460]}><Stack w={each - 6} h={180} align="center" justify="center" bg="raised"><Icon name={icon} size={30} color="muted" /></Stack></Preview>
            </Col>
          ) })}</Row>
          <Col w="fill" gap={0} radius={14} bg="surface" pad={[14, 4]}>{[...t.pages.filter(p => !t.tabs.includes(p.id)), ...['library', 'styles', 'settings'].map(id => ({ id, icon: NAMES[id][0], title: NAMES[id][1] }))].map((p, i) => <Row key={p.id} w="fill" h={50} gap={12} border={i ? 'line' : undefined} borders="t" label={p.title} onPress={() => frame.go(p.id)}><Icon name={p.icon ?? 'file'} size={18} color="muted" /><Text weight={500} grow lines={1}>{p.title}</Text></Row>)}
            <Row w="fill" h={50} gap={12} border="line" borders="t" label="Undo the last change" onPress={() => app.do('undo')}><Icon name="undo" size={18} color="muted" /><Text weight={500}>Undo the last change</Text></Row></Col>
        </Scroll>
      ) : <><OfflineBar /><PageTrouble page={frame.at} /><Outlet w={W} h="fill" /><TryBar />{frame.bar && <PageBar frame={frame} onClose={() => frame.setBar(false)} />}</>}
      {!frame.bar && (
        <Col w="fill" gap={4} pad={[8, 10, 8, 10]} bg="surface" border="line" borders="t">
          {!frame.browse && <Row w="fill" gap={4}><Address frame={frame} icon={t.show(frame.at).icon} big /><Stack w="hug"><Knob h={46} icon="more" label={`${frame.title}: page menu`} onPress={() => frame.setMenu('main')} />{frame.menu && <PageMenu frame={frame} />}</Stack></Row>}
          <Row w="fill" h={44} justify="between" pad={[8, 0]}>
            <Knob h={44} icon="arrow-left" label="Back" onPress={() => app.back()} /><Knob h={44} icon="home" label="Home" on={frame.at === 'home'} onPress={() => frame.go('home')} /><Knob h={44} icon="edit" label="Change this page" onPress={() => { frame.setBrowse(false); frame.setBar(true) }} /><Knob h={44} icon="chat" label={t.waits ? 'A chat waits for your answer' : 'Chats'} on={frame.at === 'chat'} mark={t.waits} onPress={() => frame.go('chat', {})} />
            <Stack w={44} h={44} align="center" justify="center" label={`${t.tabs.length} open`} onPress={() => frame.setBrowse(!frame.browse)}><Stack w={24} h={24} radius={7} border="text" borderW={2} align="center" justify="center" bg={frame.browse ? 'text' : undefined}><Text size="xs" weight={700} color={frame.browse ? 'bg' : 'text'}>{t.tabs.length}</Text></Stack></Stack>
          </Row>
        </Col>
      )}
    </Col>
  )
}

// A new tab: one line to ask with, and what is used most.
export function Home() {
  const { pages, chats, working, asks, trouble, agents, able, words, setWords, send } = useHome(), phone = screen.narrow, w = Math.min(920, screen.width - 32), cols = phone ? 2 : 4, gap = phone ? 12 : 18, each = Math.floor((w - gap * (cols - 1)) / cols)
  const row = (key, mark, title, about, go) => <Row key={key} w="fill" h={phone ? 52 : 44} gap={12} pad={[14, 0]} hover={{ bg: 'raised' }} label={title} onPress={go}>{mark}<Text lines={1} weight={500}>{title}</Text><Row grow><Text size="sm" color="muted" lines={1}>{about}</Text></Row></Row>
  return (
    <Col w="fill" align="center" pad={[phone ? 28 : 64, 16, 56, 16]} gap={phone ? 28 : 40}>
      <Col w="fill" maxW={680} align="center" gap={20}><Logo size={phone ? 34 : 44} color="#a01228" />
        {able ? <Row w="fill" minH={56} gap={12} pad={[22, 10]} radius={28} bg="surface" border="line" shadow={{ y: 3, blur: 14, color: '#161c261f' }}><Entry grow lines={words.length > 60 ? 3 : 1} focus={!phone} size={17} label="Ask for anything" placeholder={phone ? 'What do you want to make?' : 'What do you want to make, change or know?'} value={words} onChange={setWords} onEnter={send} /><Stack w={36} h={36} radius={18} align="center" justify="center" bg={words.trim() ? 'accent' : 'raised'} label="Ask" onPress={send}><Icon name="arrow-up" size={18} color={words.trim() ? 'onAccent' : 'muted'} /></Stack></Row> : <SetUp agents={agents} />}
      </Col>
      {asks[0] && <Col w={Math.min(w, 680)} pad={18} radius={14} bg="surface" border="warn" borderW={1.5}><Question ask={asks[0]} />{asks.length > 1 && <Row pad={[0, 8]}><Button kind="quiet" size="sm" onPress={() => app.open('questions')}>{`All ${asks.length} questions`}</Button></Row>}</Col>}
      {!pages.length && <Col w={w}><Start onPick={able && setWords} w={w} /></Col>}
      <Row w={w} gap={gap} wrap align="start">{pages.slice(0, 8).map(p => <Col key={p.id} w={each} gap={8} label={`Open ${p.title}`} hover={{ opacity: 0.88 }} onPress={() => app.open(p.id)}><Picture of={p} w={each} view={phone ? [390, 300] : [960, 600]} /><Row w="fill" gap={7} pad={[2, 0]}><Icon name={p.icon ?? 'file'} size={14} color="muted" /><Text size="sm" weight={500} lines={1} grow>{p.title}</Text></Row></Col>)}</Row>
      <Col w={w} gap={0} radius={14} border="line" clip>
        {working.map(c => row(c.id, <Spinner size={16} />, c.title, c.activity || 'Working', () => app.open('chat', { chat: c.id })))}{trouble.map(t => row(t.id, <Icon name="alert" size={16} color="bad" />, t.title, t.why, () => app.open('settings', { section: 'automations', item: t.id })))}
        {chats.slice(0, 5).map(c => row(c.id, <Icon name="chat" size={16} color={c.unread ? 'accent' : 'muted'} />, c.title || 'New chat', c.unread ? 'A new answer' : ago(c.at_ms), () => app.open('chat', { chat: c.id })))}{row('new', <Icon name="plus" size={16} color="muted" />, 'New chat', '', () => app.open('chat', { chat: 'new' }))}
      </Col>
    </Col>
  )
}

// ---- parts

export function Button({ kind = 'plain', size = 'md', icon, iconEnd, onPress, off, wide, label, children, ...rest }) {
  const s = useStyle(), high = { sm: s.control.h - 6, md: s.control.h, lg: s.control.h + 10 }[size], words = children !== undefined && children !== null
  const skin = off ? { bg: 'raised', color: 'muted' } : { primary: { bg: 'accent', color: 'onAccent', hover: { opacity: 0.9 } }, plain: { bg: 'surface', color: 'accent', border: 'line', hover: { bg: 'accent/10' } }, outline: { color: 'accent', border: 'line', hover: { bg: 'accent/10' } }, quiet: { color: 'accent', hover: { bg: 'accent/10' } }, danger: { color: 'bad', border: 'bad/50', hover: { bg: 'bad/10' } } }[kind]
  return <Row h={screen.narrow ? Math.max(high, 42) : high} minW={words ? undefined : high} pad={[words ? (size === 'sm' ? 12 : 17) : 0, 0]} gap={7} justify="center" radius={999} w={wide ? 'fill' : 'hug'} label={label} onPress={off ? undefined : onPress} {...skin} {...rest}>{icon && <Icon name={icon} size={16} />}{words && <Text size="sm" weight={600} lines={1}>{children}</Text>}{iconEnd && <Icon name={iconEnd} size={16} />}</Row>
}
