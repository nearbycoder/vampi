// Night behind glass: deep fields of colour far off, thin lit edges, and a bar of light at the foot that holds every place.
import { useHome, SetUp, Start, NowRow } from 'screens/home'
import { usePlaces, useCommands, ChatState } from 'screens/shell'
import { Cover } from 'screens/library'
import { PageBar, PageMenu } from 'screens/page-bar'
import { EnvironmentMenu } from 'screens/environments'
import { OfflineBar } from 'screens/offline'
import { PageTrouble } from 'screens/notices'
import { TryBar } from 'screens/styles'
import { Question } from 'screens/questions'
import { SettingsBack } from 'screens/settings-parts'
import { titleSize } from 'kit/layout'
import { ago } from 'kit/words'
import Chat from 'screens/chat'

export const style = {
  title: 'Night glass', about: 'Very dark, deep fields of colour, thin lit edges', dark: true,
  colors: { bg: '#090b1b', surface: '#181931', raised: '#262846', line: '#3b3e63', text: '#f1f3ff', muted: '#b3b8d8', accent: '#7df0dc', onAccent: '#04201c', good: '#8af0b0', warn: '#ffd27d', bad: '#ff9fae' },
  fonts: { body: 'grotesk', title: 'grotesk' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 24, title: 42, hero: 76 }, weights: { title: 500, label: 500 },
  radius: { control: 13, card: 22, pill: 99 }, control: { h: 38, touch: 48, pad: 18 }, card: { bg: 'surface', border: 'line', pad: 20, shadow: null }, line: 1,
  shadow: { card: null, pop: { y: 24, blur: 70, color: '#000000b0' } }, chart: ['#7df0dc', '#a58bff', '#ff8fb4', '#ffd27d', '#6fb8ff', '#8af0b0'], motion: 'smooth',
}
// The frame's own words grow with the size of text a person chose.
const up = n => Math.round(n * 2 * useStyle().sizes.md / style.sizes.md) / 2
const PANE = { from: '#ffffff1f', via: '#ffffff0b', to: '#ffffff12', angle: 135 }, EDGE = '#ffffff38', GLOW = { from: '#7df0dc', to: '#a58bff', angle: 100 }, WHITE = '#f4f6ff'
// A field of colour with no edge: thin rings of light on top of one another, most of them near the middle.
const rings = (x, y, r, color) => Array.from({ length: 26 }, (_, i) => <Circle key={color + i} cx={x} cy={y} r={r * (0.06 + 0.94 * Math.pow((26 - i) / 26, 1.35))} fill={color} opacity={0.032} />)
function Fields({ w, h, dim }) { return <Draw x={0} y={0} w={w} h={dim ? h + Math.max(270, w * 0.37) : h} opacity={dim ?? 1}>{rings(w * 0.1, h * 0.1, Math.max(300, w * 0.42), '#6a35ff')}{rings(w * 0.95, h * 0.34, Math.max(280, w * 0.34), '#0fa3b8')}{rings(w * 0.55, h * 1.04, Math.max(260, w * 0.36), '#c2307f')}</Draw> }

export function Button({ kind = 'plain', size = 'md', icon, iconEnd, onPress, off, wide, label, children, ...rest }) {
  const s = useStyle(), high = { sm: s.control.h - 6, md: s.control.h, lg: s.control.h + 12 }[size], words = children !== undefined && children !== null
  const skin = off ? { bg: 'raised', color: 'muted' } : { primary: { bg: 'accent', color: 'onAccent', shadow: { y: 0, blur: 22, color: 'accent/40' }, hover: { shadow: { y: 0, blur: 34, color: 'accent/70' } } }, plain: { bg: 'raised', color: 'text', border: 'line', hover: { border: 'accent' } }, outline: { color: 'text', border: 'line', hover: { border: 'accent' } }, quiet: { color: 'muted', hover: { bg: 'raised', color: 'text' } }, danger: { bg: 'bad/15', color: 'bad', hover: { bg: 'bad/25' } } }[kind]
  return <Row h={screen.narrow ? Math.max(high, 42) : high} minW={words ? undefined : high} pad={[words ? (size === 'sm' ? 13 : s.control.pad) : 0, 0]} gap={8} justify="center" radius={99} w={wide ? 'fill' : 'hug'} label={label} onPress={off ? undefined : onPress} {...skin} {...rest}>{icon && <Icon name={icon} size={16} />}{words && <Text size={size === 'lg' ? 'md' : 'sm'} weight={600} lines={1}>{children}</Text>}{iconEnd && <Icon name={iconEnd} size={16} />}</Row>
}
export function Input({ icon, label, wide = true, w, grow, end, h, ...rest }) { const s = useStyle(); return <Row w={w ?? (wide && !grow ? 'fill' : undefined)} grow={grow} minH={h ?? (screen.narrow ? s.control.touch : 40)} gap={10} pad={[15, rest.lines ? 10 : 0]} bg="surface" border="line" radius={rest.lines ? 16 : 24}>{icon && <Icon name={icon} size={16} color="accent" />}<Entry grow label={label ?? rest.placeholder} {...rest} />{end}</Row> }
// A pane: an edge that catches the light above and fades below.
export function Card({ children, onPress, hover, pad = 18, gap = 10, border, ...rest }) { return <Col w="fill" gap={0} pad={1} radius={20} bg={border ?? { from: 'muted/70', to: 'line/50', angle: 165 }} onPress={onPress} hover={onPress ? hover ?? { shadow: { y: 0, blur: 26, color: 'accent/30' } } : hover} {...rest}><Col w="fill" gap={gap} pad={pad} radius={19} bg={{ from: 'raised', to: 'surface', angle: 165 }}>{children}</Col></Col> }
export function Check({ checked, onChange, children, label, round, off, ...rest }) { return <Row gap={12} minH={screen.narrow ? 42 : 28} opacity={off ? 0.6 : 1} label={label ?? (typeof children === 'string' ? children : 'Tick')} onPress={off ? undefined : () => onChange?.(!checked)} {...rest}><Stack w={22} h={22} radius={11} border={checked ? 'accent' : 'muted'} borderW={1.5} align="center" justify="center" shadow={checked ? { y: 0, blur: 12, color: 'accent/60' } : undefined}><Col w={12} h={12} radius={6} bg={checked ? 'accent' : 'accent/0'} motion="smooth" /></Stack>{children !== undefined && (typeof children === 'string' ? <Text color={checked ? 'muted' : 'text'}>{children}</Text> : children)}</Row> }
export function Switch({ checked, onChange, children, label, off }) { return <Row gap={12} minH={screen.narrow ? 42 : 28} opacity={off ? 0.6 : 1} label={label ?? (typeof children === 'string' ? children : 'Switch')} onPress={off ? undefined : () => onChange?.(!checked)}><Stack w={52} h={26} radius={13} bg="surface" border={checked ? 'accent' : 'line'}><Col x={checked ? 27 : 3} y={3} w={20} h={18} radius={9} bg={checked ? 'accent' : 'muted'} shadow={checked ? { y: 0, blur: 14, color: 'accent/80' } : undefined} motion="spring" /></Stack>{typeof children === 'string' ? <Text>{children}</Text> : children}</Row> }
const optionOf = o => (o !== null && typeof o === 'object' ? o : { value: o, label: String(o) })
export function Choice({ value, options, onChange, wide }) { const tight = screen.narrow && options.length > 3; return <Row w={wide ? 'fill' : 'hug'} h={screen.narrow ? 46 : 38} pad={3} gap={2} radius={99} bg="surface" border="line">{options.map(optionOf).map(o => { const on = o.value === value; return <Row key={o.value} grow={wide} h="fill" justify="center" gap={7} pad={[tight ? 2 : 14, 0]} radius={99} bg={on ? 'raised' : undefined} border={on ? 'accent' : undefined} shadow={on ? { y: 0, blur: 12, color: 'accent/40' } : undefined} hover={on ? undefined : { bg: 'raised' }} label={o.label} onPress={() => onChange?.(o.value)}>{o.icon && <Icon name={o.icon} size={15} color={on ? 'text' : 'muted'} />}{(o.label || !o.icon) && <Text size={tight ? 'xs' : 'sm'} weight={600} lines={1} color={on ? 'text' : 'muted'}>{o.label}</Text>}</Row> })}</Row> }
export function Tabs({ value, options, onChange }) { return <Row w="fill" gap={24} border="line" borders="b">{options.map(optionOf).map(o => { const on = o.value === value; return <Col key={o.value} gap={9} align="center" label={o.label} onPress={() => onChange?.(o.value)}><Text weight={500} color={on ? 'text' : 'muted'} hover={{ color: 'text' }}>{o.label}</Text><Col w="fill" h={2} radius={1} bg={on ? 'accent' : 'accent/0'} shadow={on ? { y: 0, blur: 10, color: 'accent' } : undefined} /></Col> })}</Row> }
export function Progress({ value = 0, color = 'accent', h = 6 }) { const at = Math.max(0, Math.min(1, value)); return <Stack w="fill" h={h} radius={h / 2} bg="raised">{at > 0 && <Col w={`${Math.max(2, at * 100)}%`} h={h} radius={h / 2} bg={color} shadow={{ y: 0, blur: 10, color }} />}</Stack> }
export function Badge({ tone, icon, children, color, ...rest }) { const ink = color ?? { good: 'good', warn: 'warn', bad: 'bad', accent: 'accent' }[tone] ?? 'muted'; return <Row w="hug" h={24} gap={7} pad={[10, 0]} radius={99} border={ink + '/60'} {...rest}>{icon ? <Icon name={icon} size={12} color={ink} /> : <Col w={6} h={6} radius={3} bg={ink} shadow={{ y: 0, blur: 8, color: ink }} />}<Text size="xs" weight={600} color={ink} lines={1}>{children}</Text></Row> }
export function Page({ title, about, actions, children, maxW = 1060, pad, gap = 28, ...rest }) { const s = useStyle(); return <Col w="fill" align="center" pad={pad ?? (screen.narrow ? [16, 22] : [40, 40])} {...rest}><Col w="fill" maxW={maxW} gap={gap}>{(title || actions) && <Row w="fill" gap={14} align="end" wrap={screen.narrow}><Col grow gap={8} minW={180}>{title && <Text size={titleSize(s, title, actions ? 130 : 0)} weight={400} leading={1.05} track={-1}>{title}</Text>}{about && <Text color="muted">{about}</Text>}</Col>{actions && <Row gap={8}>{actions}</Row>}</Row>}{children}</Col></Col> }
export function Section({ title, action, children, gap = 14, ...rest }) { return <Col w="fill" gap={gap} {...rest}>{(title || action) && <Row w="fill" minH={34} gap={8}>{title && <Text size="lg" weight={500} grow>{title}</Text>}{action}</Row>}{children}</Col> }
export function SettingsColumn({ title, about, mark, actions, back, onBack, children }) { const s = useStyle(); return <Col w="fill" align="center" pad={screen.narrow ? [back ? 4 : 22, 16, 48, 16] : [40, 32, 96, 32]}><Col w="fill" maxW={740} gap={34}><Col w="fill" gap={10}>{back && <SettingsBack onPress={onBack}>{back}</SettingsBack>}<Row w="fill" gap={16}>{mark}<Text grow size={titleSize(s, title, mark ? 72 : 0)} weight={400} leading={1.05} track={-1}>{title}</Text>{actions && <Row gap={4}>{actions}</Row>}</Row>{typeof about === 'string' ? <Text color="muted" maxW={560}>{about}</Text> : about}</Col>{children}</Col></Col> }
export function SettingGroup({ title, about, action, children, plain }) {
  const rows = [children].flat(9).filter(x => x !== null && x !== undefined && x !== false && x !== true && x !== '')
  if (!rows.length) return null
  return <Col w="fill" gap={12}>{(title || action) && <Row w="fill" gap={12}><Col grow gap={3}>{title && <Text size="lg" weight={500}>{title}</Text>}{about && <Text size="sm" color="muted">{about}</Text>}</Col>{action}</Row>}{plain ? children : <Card pad={0} gap={0}>{rows.map((r, i) => <Col key={r.props?.key ?? i} w="fill" border={i ? 'line' : undefined} borders="t">{r}</Col>)}</Card>}</Col>
}

// ---- the frame: one pane over the fields, and a bar of light with every place in it

function Light({ icon, title, on, mark, name, onPress }) {
  return <Row h={42} minW={42} gap={9} justify="center" pad={[on || name ? 14 : 0, 0]} radius={99} bg={on ? '#ffffff26' : undefined} border={on ? '#ffffff55' : '#ffffff00'} hover={{ bg: '#ffffff1f' }} motion="spring" label={title} tip={title} onPress={onPress}><Stack w={20} h={20} align="center" justify="center"><Icon name={icon} size={18} color={on ? '#7df0dc' : WHITE} />{mark && <Col x={15} y={-2} w={8} h={8} radius={4} bg={mark} shadow={{ y: 0, blur: 8, color: mark }} />}</Stack>{(on || name) && <Text size={up(14)} weight={500} lines={1} color={WHITE}>{title}</Text>}</Row>
}
export function WideFrame({ frame }) {
  useCommands(frame, [{ id: 'side', title: `${frame.slim ? 'Show' : 'Hide'} the names` }])
  const { pages, waits, busy, asks } = usePlaces(), here = useRecord('session', 'this'), W = screen.width, H = screen.height, dock = frame.docked ? Math.min(390, Math.round(W * 0.33)) : 0, w = W - 28 - (dock ? dock + 12 : 0), foot = 72
  // Names stand beside the signs while there is room for all of them.
  const named = !frame.slim && 760 + pages.reduce((n, p) => n + p.title.length * 8 + 60, 0) < W, place = (id, icon, title, mark) => <Light key={id} icon={icon} title={title} on={frame.at === id} mark={mark} name={named} onPress={() => frame.go(id, {})} />, bar = <Col w={1} h={24} bg="#ffffff40" />
  return (
    <Stack w="fill" h="fill" bg="#05060f">
      <Fields w={W} h={H} />
      <Col w={W} h={H} gap={0} pad={[14, 14, 0, 14]}>
        <Row w="fill" h={H - 14 - foot} gap={12} align="stretch">
          <Col w={w} h="fill" gap={0} radius={24} bg={PANE} border={EDGE} frost={40}>
            <Row w="fill" h={52} gap={6} pad={[10, 0]}>
              <Stack w="hug"><Row h={36} gap={9} pad={[12, 0]} radius={99} hover={{ bg: '#ffffff1f' }} label={`${here?.env_name ?? 'Vampi'}: environments`} onPress={() => frame.setOver(frame.over === 'environments' ? '' : 'environments')}><Logo size={16} /><Text size="md" weight={600} lines={1} color={WHITE}>{here?.env_name ?? 'Vampi'}</Text>{here && here.link !== 'online' && <Dot tone="warn" size={8} />}</Row>{frame.over === 'environments' && <EnvironmentMenu onClose={() => frame.setOver('')} />}</Stack>{bar}
              <Stack w="hug"><Row h={36} gap={7} pad={[12, 0]} radius={99} hover={{ bg: '#ffffff1f' }} label={`${frame.title}: page menu`} onPress={() => frame.setMenu(frame.menu ? '' : 'main')}><Text size="md" lines={1} color={WHITE}>{frame.title}</Text><Icon name="chevron-down" size={13} color={WHITE} /></Row>{frame.menu && <PageMenu frame={frame} />}</Stack>
              <Space />{busy && <Spinner size={15} color="accent" />}{asks > 0 && <Button size="sm" bg="surface" border="warn" color="warn" onPress={() => frame.go('questions')}>{asks === 1 ? 'One question waits' : `${asks} questions wait`}</Button>}<Button kind="quiet" size="sm" icon="edit" color={WHITE} bg={frame.bar ? '#ffffff26' : undefined} tip="Change this page (mod+e)" onPress={() => frame.setBar(!frame.bar)}>Change</Button>{frame.at !== 'chat' && <Button kind="quiet" size="sm" icon="chat" color={WHITE} bg={frame.docked ? '#ffffff26' : undefined} label={frame.docked ? 'Hide the chat' : 'Show the chat'} tip="Chat beside the page (mod+j)" onPress={frame.toggleChat} />}
            </Row>
            <OfflineBar /><PageTrouble page={frame.at} /><Outlet w={w - 2} h="fill" radius={[18, 18, 23, 23]} /><TryBar />{frame.bar && <Col w="fill" pad={[0, 8, 8, 8]}><PageBar frame={frame} onClose={() => frame.setBar(false)} /></Col>}
          </Col>
          {dock > 0 && <Col w={dock} h="fill" gap={0} radius={24} bg="bg" border={EDGE} clip><Chat docked chat={frame.chat} about={{ id: frame.at, title: frame.title }} onClose={() => frame.setDock(false)} /></Col>}
        </Row>
        <Row w="fill" h={foot} justify="center"><Row w="hug" maxW={W - 28} h={54} gap={3} pad={[6, 0]} radius={99} bg={PANE} border={EDGE} frost={40}>{place('home', 'home', 'Home')}{place('library', 'grid', 'Library')}{place('chat', 'chat', 'Chats', waits && '#ffd27d')}{bar}{pages.slice(0, 14).map(p => place(p.id, p.icon ?? 'file', p.title, p.broken && '#ff9fae'))}{bar}{place('styles', 'palette', 'Styles')}{place('settings', 'settings', 'Settings')}<Light icon="undo" title="Undo the last change" onPress={() => app.do('undo')} /><Light icon="search" title="Search" onPress={() => frame.setOver('search')} /></Row></Row>
      </Col>
    </Stack>
  )
}
export function PhoneTop({ frame }) { return <Row w="fill" h={56} gap={4} pad={[0, 4, 0, 18]} bg="bg"><Stack grow><Row h={50} gap={8} label={`${frame.title}: page menu`} onPress={() => frame.setMenu('main')}><Text size={21} weight={500} lines={1}>{frame.title}</Text><Icon name="chevron-down" size={14} color="muted" /></Row>{frame.menu && <PageMenu frame={frame} />}</Stack><Stack w={48} h={48} align="center" justify="center" label="Search" onPress={() => frame.setOver('search')}><Icon name="search" size={20} color="accent" /></Stack></Row> }
const Spot = ({ icon, title, on, mark, onPress }) => <Col grow h={50} gap={3} align="center" justify="center" radius={25} bg={on ? '#ffffff26' : undefined} border={on ? '#ffffff55' : '#ffffff00'} label={title} onPress={onPress}><Stack w={26} h={20} align="center"><Icon name={icon} size={19} color={on ? '#7df0dc' : WHITE} />{mark && <Col x={21} y={-1} w={8} h={8} radius={4} bg={mark} />}</Stack><Text size="xs" weight={500} lines={1} color={WHITE}>{title}</Text></Col>
export function PhoneTabs({ frame }) {
  const { waits, busy } = usePlaces(), at = frame.browse ? 'browse' : frame.at, w = screen.width
  return <Stack w="fill" h={82} bg="#07101a" clip><Draw x={0} y={0} w={w} h={82}>{rings(w * 0.15, 90, 210, '#6a35ff')}{rings(w * 0.9, 90, 200, '#0fa3b8')}</Draw><Row x={12} y={8} w={w - 24} h={60} gap={2} pad={[7, 0]} radius={99} bg={PANE} border={EDGE} frost={30}><Spot icon="home" title="Home" on={at === 'home'} onPress={() => frame.go('home')} /><Spot icon="layers" title="Pages" on={at === 'browse'} onPress={() => frame.setBrowse(!frame.browse)} /><Spot icon="edit" title="Change" onPress={() => { frame.setBrowse(false); frame.setBar(true) }} /><Spot icon="chat" title={waits ? 'Needs you' : busy ? 'Working' : 'Chat'} on={at === 'chat'} mark={waits ? '#ffd27d' : busy ? '#7df0dc' : null} onPress={() => frame.go('chat', {})} /></Row></Stack>
}
export function BrowseTile({ icon, title, onPress }) { return <Card pad={[16, 17]} label={title} onPress={onPress}><Row w="fill" gap={12}><Icon name={icon} size={19} color="accent" /><Text weight={500}>{title}</Text></Row></Card> }

// ---- home: light first, then what is there

const Pane = ({ p, w, h, big, onPress }) => <Stack w={w} h={h} radius={22} border={EDGE} clip label={`Open ${p.title}`} hover={{ border: '#7df0dc' }} onPress={onPress}><Preview page={p.path ?? ''} w={w} h={h - 58} view={big ? [1100, Math.round(1100 * (h - 58) / w)] : [Math.round(560 * w / (h - 58)), 560]} label={p.title}><Cover look={p.look} name={p.title} w={w} h={h - 58} /></Preview><Col x={0} y={h - 58} w={w} h={58} justify="center" pad={[16, 0]} gap={0} bg="#0c0e24"><Text size={up(big ? 19 : 15)} weight={500} lines={1} color={WHITE}>{p.title}</Text><Text size="xs" lines={1} color="#c3c8e6">{big ? p.about ?? '' : ago(p.opened_ms)}</Text></Col></Stack>
export function Home() {
  const { pages, chats, working, asks, trouble, agents, able, words, setWords, send } = useHome(), phone = screen.narrow, pad = phone ? 16 : 44, w = Math.min(1120, screen.width - pad * 2), gap = phone ? 12 : 16, split = w > 820, left = split ? Math.round((w - gap) * 0.5) : w, small = Math.floor(((split ? w - left - gap : w) - gap) / 2), high = phone ? 150 : 172, [first, ...rest] = pages, more = [...working, ...chats].slice(0, 5)
  return (
    <Stack w="fill"><Fields w={screen.width} h={phone ? 460 : 560} dim={0.75} />
      <Col w="fill" align="center" pad={[phone ? 34 : 64, pad, 64, pad]}><Col w={w} gap={phone ? 30 : 44}>
        <Col w="fill" align="center" gap={phone ? 20 : 28}><Text align="center" size={phone ? 38 : 62} weight={300} leading={1.02} track={phone ? -1 : -2.4} color={WHITE}>What do you want to make?</Text>
          {able ? <Col w="fill" maxW={740} pad={1.5} radius={30} bg={GLOW} shadow={{ y: 0, blur: 50, color: '#7df0dc4d' }}><Row w="fill" gap={10} pad={[12, 10, 10, 24]} radius={29} align="end" bg="#0b0d20"><Col grow pad={[0, 8]}><Entry w="fill" lines={2} focus={!phone} color={WHITE} size={phone ? 17 : 19} label="Ask for anything" placeholder="A page, a change to one, a question, or something to do" value={words} onChange={setWords} onEnter={send} /></Col><Stack w={50} h={50} radius={25} align="center" justify="center" bg={words.trim() ? '#7df0dc' : '#262846'} label="Ask" onPress={send}><Icon name="arrow-up" size={21} color={words.trim() ? '#04201c' : WHITE} /></Stack></Row></Col> : <SetUp agents={agents} />}</Col>
        {!pages.length && <Start onPick={able && setWords} w={w} />}
        {first && <Row w="fill" gap={gap} align="start" wrap><Pane p={first} w={left} h={phone ? 210 : high * 2 + gap} big onPress={() => app.open(first.id)} /><Row w={split ? w - left - gap : w} gap={gap} wrap>{rest.slice(0, 4).map(p => <Pane key={p.id} p={p} w={small} h={high} onPress={() => app.open(p.id)} />)}</Row>{split && rest.slice(4, 8).map(p => <Pane key={p.id} p={p} w={Math.floor((w - gap * 3) / 4)} h={high} onPress={() => app.open(p.id)} />)}</Row>}
        <Row w="fill" gap={36} align="start" wrap={!split}>
          {(asks.length > 0 || trouble.length > 0) && <Col grow minW={280}><Section title="Waits for you" action={asks.length > 1 && <Button kind="quiet" size="sm" onPress={() => app.open('questions')}>{`All ${asks.length}`}</Button>}>{asks[0] && <Card border="warn/70"><Question ask={asks[0]} /></Card>}{trouble.map(t => <NowRow key={t.id} mark={<Icon name="alert" size={15} color="bad" />} title={t.title} about={t.why} onPress={() => app.open('settings', { section: 'automations', item: t.id })} />)}</Section></Col>}
          {more.length > 0 && <Col grow minW={280}><Section title="Chats" action={<Button kind="quiet" size="sm" onPress={() => app.open('chat', { chat: 'new' })}>New chat</Button>}><Card pad={6} gap={0}>{more.map(c => <Row key={c.id} w="fill" h={phone ? 50 : 42} gap={12} pad={[12, 0]} radius={14} label={c.title} hover={{ bg: 'line' }} onPress={() => app.open('chat', { chat: c.id })}><Text size="sm" lines={1} grow>{c.title || 'New chat'}</Text><ChatState chat={c} /><Text size="xs" color="muted">{ago(c.at_ms)}</Text></Row>)}</Card></Section></Col>}
        </Row>
      </Col></Col>
    </Stack>
  )
}
export function Prompt({ message, last, docked, onEdit }) { return <Row w="fill" gap={8} justify="end">{last && <Button kind="quiet" size="sm" icon="edit" label="Edit and send again" onPress={onEdit} />}<Col w="hug" maxW={docked || screen.narrow ? '86%' : 580} pad={1.5} radius={22} bg={GLOW} shadow={{ y: 0, blur: 30, color: '#a58bff40' }}><Col w="fill" pad={[18, 12]} radius={21} bg="#121430"><Text select color={WHITE}>{message.text}</Text></Col></Col></Row> }
