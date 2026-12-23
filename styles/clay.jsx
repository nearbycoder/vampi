// One warm clay. Things you press stand up from it, things you fill are pressed into it, and nothing has a line round it.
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
  title: 'Clay', about: 'One warm hue, soft raised and pressed shapes, large rounds', dark: false,
  colors: { bg: '#ecd3c4', surface: '#f2dccf', raised: '#e3c4b2', line: '#d9b7a3', text: '#40190f', muted: '#6d3a2a', accent: '#93341a', onAccent: '#fff3ec', good: '#2f5a31', warn: '#784300', bad: '#8f1420' },
  fonts: { body: 'rounded', title: 'rounded' }, sizes: { xs: 13, sm: 14, md: 16, lg: 19, xl: 25, title: 40, hero: 68 }, weights: { title: 700, label: 600 },
  radius: { control: 19, card: 30, pill: 99 }, control: { h: 40, touch: 50, pad: 20 }, card: { bg: 'surface', border: null, pad: 22, shadow: { x: 7, y: 9, blur: 20, color: '#a0604655' } }, line: 0,
  shadow: { card: { x: 7, y: 9, blur: 20, color: '#a0604655' }, pop: { x: 8, y: 18, blur: 50, color: '#7a3a2466' } }, chart: ['accent', '#c98a6a', '#6d3a2a', '#d8a58a', '#784300', '#40190f'], motion: 'springy',
}
// The frame's own words grow with the size of text a person chose.
const up = n => Math.round(n * 2 * useStyle().sizes.md / style.sizes.md) / 2
const LIGHT = { x: -6, y: -6, blur: 14, color: '#fff4ecd9' }, SHADE = { x: 6, y: 8, blur: 16, color: '#a0604666' }
// Raised: light from the upper left, shade to the lower right, and the top a little paler than the foot.
const Up = ({ children, w, h, minH, radius = 24, small, grow, minW, maxW, bg, inner, hug, ...rest }) => <Col w={w ?? (hug ? 'hug' : 'fill')} h={h} minH={minH} minW={minW} maxW={maxW} grow={grow} gap={0} radius={radius} bg="surface" shadow={small ? { x: -3, y: -3, blur: 7, color: '#fff4ecd9' } : LIGHT} {...rest}><Col w={hug ? 'hug' : 'fill'} h={h} minH={minH} gap={0} radius={radius} bg={bg ?? { from: 'surface', to: 'bg', angle: 145 }} shadow={small ? { x: 3, y: 4, blur: 9, color: '#a0604666' } : SHADE} {...inner}>{children}</Col></Col>
// Pressed: dark where the edge hides the light, pale at the foot where it falls in.
const WELL = { from: '#dcbba9', via: '#e8cbbb', to: '#efd9cc', angle: 160 }
const Well = ({ children, radius = 20, w = 'fill', h, minH, grow, minW, ...rest }) => <Row w={w} h={h} minH={minH} minW={minW} grow={grow} gap={10} radius={radius} bg={{ from: 'line', via: 'raised', to: 'bg', angle: 165 }} border="#fff4ec99" borders="b" {...rest}>{children}</Row>

export function Button({ kind = 'plain', size = 'md', icon, iconEnd, onPress, off, wide, label, children, w, h, minW, bg, color, ...rest }) {
  const s = useStyle(), high = h ?? Math.max({ sm: s.control.h - 6, md: s.control.h, lg: s.control.h + 14 }[size], screen.narrow ? 42 : 0), words = children !== undefined && children !== null
  const row = { h: high, minW: words ? undefined : minW ?? high, pad: [words ? (size === 'sm' ? 14 : s.control.pad) : 0, 0], gap: 8, justify: 'center', radius: 99, w: w ?? (wide ? 'fill' : 'hug') }
  const body = <>{icon && <Icon name={icon} size={17} stroke={2.2} />}{words && <Text size={size === 'lg' ? 'lg' : size === 'sm' ? 'sm' : 'md'} weight={700} lines={1}>{children}</Text>}{iconEnd && <Icon name={iconEnd} size={17} stroke={2.2} />}</>
  if (off) return <Row {...row} bg="raised" color="muted" label={label} {...rest}>{body}</Row>
  if (kind === 'quiet') return <Row {...row} bg={bg} color={color ?? 'muted'} hover={{ bg: 'raised', color: 'text' }} label={label} onPress={onPress} {...rest}>{body}</Row>
  const strong = kind === 'primary'
  return <Row {...row} bg={bg ?? (strong ? 'accent' : 'surface')} color={color ?? (strong ? 'onAccent' : kind === 'danger' ? 'bad' : 'text')} shadow={{ x: 3, y: 5, blur: 11, color: strong ? '#7a2a1480' : '#a0604680' }} hover={{ y: -1, shadow: { x: 4, y: 8, blur: 16, color: '#a0604699' } }} press={{ y: 1, shadow: { x: 1, y: 1, blur: 3, color: '#a0604680' } }} label={label} onPress={onPress} {...rest}>{body}</Row>
}
export function Input({ icon, label, wide = true, w, grow, end, h, ...rest }) { const s = useStyle(); return <Well w={w ?? (wide && !grow ? 'fill' : undefined)} grow={grow} minH={h ?? (screen.narrow ? s.control.touch : 42)} pad={[17, rest.lines ? 11 : 0]} radius={rest.lines ? 20 : 25}>{icon && <Icon name={icon} size={17} stroke={2.2} color="text" />}<Entry grow label={label ?? rest.placeholder} {...rest} />{end}</Well> }
export function Card({ children, onPress, hover, pad = 20, gap = 10, border, radius = 26, bg, ...rest }) { return <Up radius={radius} bg={bg} inner={{ pad, gap }} border={border} borderW={border ? 2 : undefined} onPress={onPress} hover={onPress ? hover ?? { y: -2 } : hover} {...rest}>{children}</Up> }
export function Check({ checked, onChange, children, label, round, off, ...rest }) { return <Row gap={13} minH={screen.narrow ? 44 : 32} opacity={off ? 0.6 : 1} label={label ?? (typeof children === 'string' ? children : 'Tick')} onPress={off ? undefined : () => onChange?.(!checked)} {...rest}><Stack w={26} h={26} radius={13} bg={{ from: 'line', to: 'bg', angle: 160 }} border="muted" align="center" justify="center">{checked && <Stack w={20} h={20} radius={10} bg="accent" align="center" justify="center" enter="grow"><Icon name="check" size={13} stroke={3} color="onAccent" /></Stack>}</Stack>{children !== undefined && (typeof children === 'string' ? <Text color={checked ? 'muted' : 'text'}>{children}</Text> : children)}</Row> }
export function Switch({ checked, onChange, children, label, off }) { return <Row gap={13} minH={screen.narrow ? 44 : 32} opacity={off ? 0.6 : 1} label={label ?? (typeof children === 'string' ? children : 'Switch')} onPress={off ? undefined : () => onChange?.(!checked)}><Stack w={62} h={34} radius={17} bg={checked ? 'accent' : { from: 'line', to: 'bg', angle: 160 }} border={checked ? 'accent' : 'muted'} motion="smooth"><Col x={checked ? 30 : 3} y={3} w={27} h={26} radius={13} bg="surface" shadow={{ x: 2, y: 3, blur: 6, color: '#40190f66' }} motion="spring" /></Stack>{typeof children === 'string' ? <Text>{children}</Text> : children}</Row> }
const optionOf = o => (o !== null && typeof o === 'object' ? o : { value: o, label: String(o) })
export function Choice({ value, options, onChange, wide }) { const tight = screen.narrow && options.length > 3; return <Well w={wide ? 'fill' : 'hug'} h={screen.narrow ? 50 : 42} pad={4} gap={2} radius={99}>{options.map(optionOf).map(o => { const on = o.value === value; return <Row key={o.value} grow={wide} h="fill" justify="center" gap={7} pad={[tight ? 2 : 16, 0]} radius={99} bg={on ? 'surface' : undefined} shadow={on ? { x: 2, y: 3, blur: 7, color: '#a0604699' } : undefined} label={o.label} onPress={() => onChange?.(o.value)}>{o.icon && <Icon name={o.icon} size={16} stroke={2.2} color="text" />}{(o.label || !o.icon) && <Text size={tight ? 'xs' : 'sm'} weight={700} lines={1} color="text">{o.label}</Text>}</Row> })}</Well> }
export function Tabs({ value, options, onChange }) { return <Row w="fill"><Choice value={value} options={options} onChange={onChange} /></Row> }
export function Progress({ value = 0, color = 'accent', h = 14 }) { const high = Math.max(12, h), at = Math.max(0, Math.min(1, value)); return <Stack w="fill" h={high} radius={high / 2} bg={{ from: 'line', to: 'raised', angle: 180 }}>{at > 0 && <Col w={`${Math.max(6, at * 100)}%`} h={high} radius={high / 2} bg={color} shadow={{ x: 1, y: 2, blur: 5, color: '#a0604699' }} />}</Stack> }
export function Badge({ tone, icon, children, color, ...rest }) { const ink = color ?? { good: 'good', warn: 'warn', bad: 'bad', accent: 'accent' }[tone] ?? 'text'; return <Row w="hug" h={26} gap={6} pad={[11, 0]} radius={99} bg="raised" {...rest}>{icon && <Icon name={icon} size={13} stroke={2.4} color={ink} />}<Text size="xs" weight={700} color={ink} lines={1}>{children}</Text></Row> }
export function Divider({ color = 'line', vertical, ...rest }) { return vertical ? <Col w={2} h="fill" radius={1} bg={color} {...rest} /> : <Col w="fill" h={2} radius={1} bg={color} {...rest} /> }
export function Page({ title, about, actions, children, maxW = 1040, pad, gap = 28, ...rest }) { const s = useStyle(); return <Col w="fill" align="center" pad={pad ?? (screen.narrow ? [18, 20] : [40, 36])} {...rest}><Col w="fill" maxW={maxW} gap={gap}>{(title || actions) && <Row w="fill" gap={14} align="end" wrap={screen.narrow}><Col grow gap={6} minW={180}>{title && <Text size={titleSize(s, title, actions ? 130 : 0)} weight={800} leading={1.05} track={-0.8}>{title}</Text>}{about && <Text color="muted">{about}</Text>}</Col>{actions && <Row gap={10}>{actions}</Row>}</Row>}{children}</Col></Col> }
export function Section({ title, action, children, gap = 16, ...rest }) { return <Col w="fill" gap={gap} {...rest}>{(title || action) && <Row w="fill" minH={36} gap={8}>{title && <Text size="lg" weight={800} grow>{title}</Text>}{action}</Row>}{children}</Col> }
export function SettingsColumn({ title, about, mark, actions, back, onBack, children }) { const s = useStyle(); return <Col w="fill" align="center" pad={screen.narrow ? [back ? 4 : 22, 18, 48, 18] : [40, 36, 72, 36]}><Col w="fill" maxW={740} gap={36}><Col w="fill" gap={10}>{back && <SettingsBack onPress={onBack}>{back}</SettingsBack>}<Row w="fill" gap={16}>{mark}<Text grow size={titleSize(s, title, mark ? 72 : 0)} weight={800} leading={1.05} track={-0.8}>{title}</Text>{actions && <Row gap={4}>{actions}</Row>}</Row>{typeof about === 'string' ? <Text color="muted" maxW={560}>{about}</Text> : about}</Col>{children}</Col></Col> }
export function SettingGroup({ title, about, action, children, plain }) {
  const rows = [children].flat(9).filter(x => x !== null && x !== undefined && x !== false && x !== true && x !== '')
  if (!rows.length) return null
  return <Col w="fill" gap={14}>{(title || action) && <Row w="fill" gap={12} pad={[6, 0]}><Col grow gap={2}>{title && <Text size="lg" weight={800}>{title}</Text>}{about && <Text size="sm" color="muted">{about}</Text>}</Col>{action}</Row>}{plain ? children : <Card pad={[8, 6]} gap={0}>{rows.map((r, i) => <Fragment key={r.props?.key ?? i}>{i > 0 && <Col w="fill" pad={[14, 0]}><Divider /></Col>}{r}</Fragment>)}</Card>}</Col>
}

// ---- the frame: a tray of round stones beside one large soft sheet

function Stone({ icon, title, on, mark, slim, size = 44, onPress }) {
  const mound = <Stack w={size} h={size} radius={size / 2} align="center" justify="center" bg={on ? 'accent' : { from: 'surface', to: 'raised', angle: 145 }} shadow={{ x: 3, y: 4, blur: 9, color: '#a0604680' }}><Icon name={icon} size={18} stroke={2.2} color={on ? 'onAccent' : 'text'} />{mark && <Col x={size - 12} y={0} w={12} h={12} radius={6} bg={mark} border="surface" borderW={2} />}</Stack>
  if (slim) return <Row label={title} tip={title} onPress={onPress} hover={{ y: -1 }}>{mound}</Row>
  return <Row w="fill" h={size + 8} gap={13} pad={[4, 0]} radius={99} bg={on ? { from: 'line', to: 'raised', angle: 165 } : undefined} hover={on ? undefined : { bg: 'raised' }} label={title} onPress={onPress}>{mound}<Text weight={on ? 800 : 600} size={up(15)} lines={1} grow>{title}</Text></Row>
}
export function WideFrame({ frame }) {
  useCommands(frame, [{ id: 'side', title: `${frame.slim ? 'Show' : 'Hide'} the names` }])
  const { pages, waits, busy, asks } = usePlaces(), here = useRecord('session', 'this'), W = screen.width, H = screen.height, slim = frame.slim, side = slim ? 84 : 250, dock = frame.docked ? Math.min(390, Math.round(W * 0.33)) : 0, w = W - side - 18 - (dock ? dock + 18 : 0), size = Math.max(32, Math.min(44, Math.floor((H - 190) / (pages.length + 5)) - 10))
  const stone = (id, icon, title, mark) => <Stone key={id} icon={icon} title={title} mark={mark} slim={slim} size={size} on={frame.at === id} onPress={() => frame.go(id, {})} />
  return (
    <Row w="fill" h="fill" gap={0} align="stretch" bg="bg">
      <Col w={side} h="fill" gap={8} pad={[18, 16, 16, 18]}>
        <Stack w="fill"><Row w={slim ? 48 : 'fill'} h={48} gap={11} pad={[slim ? 10 : 12, 0]} radius={99} hover={{ bg: 'raised' }} label={`${here?.env_name ?? 'Vampi'}: environments`} onPress={() => frame.setOver(frame.over === 'environments' ? '' : 'environments')}><Logo size={22} />{!slim && <Text size={21} weight={800} lines={1}>{here?.env_name ?? 'Vampi'}</Text>}{here && here.link !== 'online' && <Dot tone="warn" size={9} />}</Row>{frame.over === 'environments' && <EnvironmentMenu onClose={() => frame.setOver('')} />}</Stack>
        <Scroll w="fill" h="fill" gap={2} pad={[2, 4, 12, 0]}>{stone('home', 'home', 'Home')}{stone('library', 'grid', 'Library')}{stone('chat', 'chat', 'Chats', waits && 'warn')}<Col h={8} />{pages.map(p => stone(p.id, p.icon ?? 'file', p.title, p.broken && 'bad'))}<Col h={8} />{stone('styles', 'palette', 'Styles')}{stone('settings', 'settings', 'Settings')}</Scroll>
        <Well w={slim ? 48 : 'fill'} h={slim ? undefined : 50} pad={4} gap={2} justify="between" radius={25} wrap={slim}>{[['search', 'Search', () => frame.setOver('search')], ['plus', 'New chat', frame.newChat], ['undo', 'Undo the last change', () => app.do('undo')], ['sidebar', slim ? 'Show the names' : 'Hide the names', () => frame.fold(!slim)]].map(([icon, label, go]) => <Stack key={icon} w={slim ? 40 : 46} h={40} radius={20} align="center" justify="center" hover={{ bg: 'surface' }} label={label} tip={label} onPress={go}><Icon name={icon} size={18} stroke={2.2} /></Stack>)}</Well>
      </Col>
      <Col w={w} h="fill" pad={[0, 18]}><Up w={w} h={H - 36} radius={36} inner={{ clip: true }}>
        <Row w="fill" h={62} gap={8} pad={[0, 14, 0, 26]}><Stack w="hug"><Row h={42} gap={8} label={`${frame.title}: page menu`} onPress={() => frame.setMenu(frame.menu ? '' : 'main')}><Text size={up(18)} weight={800} lines={1}>{frame.title}</Text><Icon name="chevron-down" size={15} stroke={2.6} color="muted" /></Row>{frame.menu && <PageMenu frame={frame} />}</Stack><Space />{busy && <Spinner size={16} color="accent" />}{asks > 0 && <Button size="sm" onPress={() => frame.go('questions')}>{asks === 1 ? 'One question waits' : `${asks} questions wait`}</Button>}<Button kind="quiet" size="sm" icon="edit" bg={frame.bar ? 'raised' : undefined} tip="Change this page (mod+e)" onPress={() => frame.setBar(!frame.bar)}>Change</Button>{frame.at !== 'chat' && <Button kind="quiet" size="sm" icon="chat" bg={frame.docked ? 'raised' : undefined} label={frame.docked ? 'Hide the chat' : 'Show the chat'} tip="Chat beside the page (mod+j)" onPress={frame.toggleChat} />}</Row>
        <OfflineBar /><PageTrouble page={frame.at} /><Outlet w={w} h="fill" radius={[26, 26, 36, 36]} /><TryBar />{frame.bar && <Col w="fill" pad={[0, 10, 12, 10]}><PageBar frame={frame} onClose={() => frame.setBar(false)} /></Col>}
      </Up></Col>
      {dock > 0 && <Col w={dock + 18} h="fill" pad={[18, 0, 18, 18]}><Up w={dock} h={H - 36} radius={36} inner={{ clip: true, pad: [0, 8] }}><Chat docked chat={frame.chat} about={{ id: frame.at, title: frame.title }} onClose={() => frame.setDock(false)} /></Up></Col>}
    </Row>
  )
}
export function PhoneTop({ frame }) { return <Row w="fill" h={64} gap={8} pad={[0, 14, 0, 20]} bg="bg"><Stack grow><Row h={52} gap={8} label={`${frame.title}: page menu`} onPress={() => frame.setMenu('main')}><Text size={24} weight={800} lines={1}>{frame.title}</Text><Icon name="chevron-down" size={16} stroke={2.6} color="muted" /></Row>{frame.menu && <PageMenu frame={frame} />}</Stack><Stone icon="search" title="Search" slim size={46} onPress={() => frame.setOver('search')} /></Row> }
export function PhoneTab({ icon, title, on, dot, onPress }) { return <Col grow h="fill" gap={4} align="center" justify="center" bg="bg" label={title} onPress={onPress}><Stack w={56} h={34} radius={17} align="center" justify="center" bg={on ? 'accent' : { from: 'surface', to: 'raised', angle: 145 }} shadow={{ x: 2, y: 3, blur: 8, color: '#a0604680' }} motion="smooth"><Icon name={icon} size={18} stroke={2.2} color={on ? 'onAccent' : 'text'} />{dot && <Col x={43} y={-1} w={12} h={12} radius={6} bg={dot} border="surface" borderW={2} />}</Stack><Text size={up(12)} weight={700} lines={1}>{title}</Text></Col> }
export function BrowseTile({ icon, title, onPress }) { return <Card pad={[12, 12]} radius={32} label={title} onPress={onPress}><Row w="fill" gap={12}><Stack w={36} h={36} radius={18} align="center" justify="center" bg={{ from: 'line', to: 'bg', angle: 160 }}><Icon name={icon} size={18} stroke={2.2} /></Stack><Text weight={800}>{title}</Text></Row></Card> }

// ---- home: a wide bowl to speak into, and pages as pebbles of clay

export function Home() {
  const { pages, chats, working, asks, trouble, agents, able, words, setWords, send } = useHome(), phone = screen.narrow, pad = phone ? 18 : 44, w = Math.min(1040, screen.width - pad * 2), cols = phone ? 2 : w > 860 ? 4 : 3, gap = phone ? 16 : 24, each = Math.floor((w - gap * (cols - 1)) / cols), split = w > 780, more = [...working, ...chats].slice(0, 5)
  return (
    <Col w="fill" align="center" pad={[phone ? 18 : 34, pad, 64, pad]}><Col w={w} gap={phone ? 34 : 44}>
      <Col w="fill" gap={phone ? 18 : 24} align="center"><Text align="center" size={phone ? 34 : 54} weight={800} leading={1.04} track={phone ? -0.8 : -1.8}>What do you want to make?</Text>
        {able ? <Up maxW={820} radius={44} inner={{ pad: 13 }}><Row w="fill" gap={12} pad={[12, 12, 12, 24]} align="end" radius={32} bg={WELL} color="#40190f"><Col grow pad={[0, 10]}><Entry w="fill" lines={2} focus={!phone} color="#40190f" size={phone ? 17 : 19} label="Ask for anything" placeholder="A page, a change to one, a question, or something to do" value={words} onChange={setWords} onEnter={send} /></Col><Stack w={56} h={56} radius={28} align="center" justify="center" bg="accent" shadow={{ x: 3, y: 6, blur: 12, color: '#7a2a1499' }} hover={{ y: -1 }} press={{ y: 1 }} label="Ask" onPress={send}><Icon name="arrow-up" size={23} stroke={2.6} color="onAccent" /></Stack></Row></Up> : <SetUp agents={agents} />}</Col>
      {!pages.length && <Start onPick={able && setWords} w={w} />}
      {pages.length > 0 && <Grid w="fill" cols={cols} gap={gap}>{pages.slice(0, 8).map(p => <Up key={p.id} w={each} radius={30} inner={{ pad: 10 }} hover={{ y: -3 }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Preview page={p.path ?? ''} w={each - 20} h={Math.round(each * 0.56)} view={phone ? [390, Math.round(390 * each * 0.56 / (each - 20))] : [860, Math.round(860 * each * 0.56 / (each - 20))]} radius={21} label={p.title}><Cover look={p.look} name={p.title} w={each - 20} h={Math.round(each * 0.56)} /></Preview><Col w="fill" gap={1} pad={[8, 11, 8, 8]}><Text weight={800} size={up(phone ? 15 : 16)} lines={1}>{p.title}</Text><Text size="xs" color="muted" lines={1}>{ago(p.opened_ms)}</Text></Col></Up>)}</Grid>}
      <Row w="fill" gap={32} align="start" wrap={!split}>
        {(asks.length > 0 || trouble.length > 0) && <Col grow minW={280}><Section title="Waits for you" action={asks.length > 1 && <Button kind="quiet" size="sm" onPress={() => app.open('questions')}>{`All ${asks.length}`}</Button>}>{asks[0] && <Card><Question ask={asks[0]} /></Card>}{trouble.map(t => <NowRow key={t.id} mark={<Icon name="alert" size={17} color="bad" />} title={t.title} about={t.why} onPress={() => app.open('settings', { section: 'automations', item: t.id })} />)}</Section></Col>}
        {more.length > 0 && <Col grow minW={280}><Section title="Chats" action={<Button kind="quiet" size="sm" onPress={() => app.open('chat', { chat: 'new' })}>New chat</Button>}><Card pad={8} gap={0}>{more.map(c => <Row key={c.id} w="fill" h={phone ? 52 : 46} gap={12} pad={[14, 0]} radius={20} label={c.title} hover={{ bg: 'raised' }} onPress={() => app.open('chat', { chat: c.id })}><Text size="sm" weight={600} lines={1} grow>{c.title || 'New chat'}</Text><ChatState chat={c} /><Text size="xs" color="muted">{ago(c.at_ms)}</Text></Row>)}</Card></Section></Col>}
      </Row>
    </Col></Col>
  )
}
export function Prompt({ message, last, docked, onEdit }) { return <Row w="fill" gap={10} justify="end">{last && <Button kind="quiet" size="sm" icon="edit" label="Edit and send again" onPress={onEdit} />}<Col w="hug" maxW={docked || screen.narrow ? '86%' : 580} pad={[20, 14]} radius={[26, 26, 9, 26]} bg="accent" shadow={{ x: 4, y: 7, blur: 16, color: '#7a2a1466' }}><Text select color="onAccent">{message.text}</Text></Col></Row> }
