// A desktop of the early nineties: grey plastic lit from the top left, navy title bars, small plain type.
import { useHome, AskBox as Box, SetUp, NowList, RecentChats, Start, Ideas as Tips } from 'screens/home'
import { Button as Key, Input as Line } from 'kit/controls'
import { Card as Slab } from 'kit/layout'

export const style = {
  title: 'Grey plastic', about: 'Raised grey buttons and navy title bars, as computers once had', dark: false, tags: ['light', 'computer', 'vintage', 'dense'],
  colors: { bg: '#c6c8ca', surface: '#ffffff', raised: '#d9dbdd', line: '#74777b', text: '#0a0a0a', muted: '#3d4146', accent: '#12206e', onAccent: '#ffffff', good: '#0b5a2a', warn: '#6b3c00', bad: '#830c0c' },
  fonts: { body: 'sans', title: 'sans' }, sizes: { xs: 11, sm: 12, md: 13, lg: 15, xl: 19, title: 22, hero: 30 }, weights: { title: 700, label: 500 },
  radius: { control: 0, card: 0, pill: 0 }, control: { h: 30, touch: 44, pad: 14 }, card: { bg: 'bg', border: 'line', pad: 14, shadow: null },
  shadow: { card: null, pop: { x: 3, y: 3, blur: 0, color: '#00000066' } }, chart: ['accent', '#0c7c7c', '#8a1c1c', '#7c7c0c', '#7c0c7c', '#0c7c2c'], motion: 'none',
}
const LIT = { x: 2, y: 2, blur: 0, color: '#ffffff', inner: true }, SUNK = { x: 1.5, y: 1.5, blur: 0, color: '#00000055', inner: true }
const BAR = { from: '#12206e', to: '#3f6fb5', angle: 90 }
// A window: a lit edge, its bar, and what is in it.
const Pane = ({ title, icon, action, children, pad = 12, ...rest }) => <Col w="fill" gap={0} pad={4} bg="bg" border="#2b2d30" shadow={LIT} {...rest}><Row w="fill" h={26} gap={8} pad={[8, 0]} bg={BAR} color="#ffffff">{icon && <Icon name={icon} size={14} color="#ffffff" />}<Text size="sm" weight={700} color="#ffffff" grow lines={1}>{title}</Text>{action && <Styled with={{ colors: { muted: '#ffffff', text: '#ffe58a' } }}>{action}</Styled>}</Row><Col w="fill" pad={pad} gap={10} clip>{children}</Col></Col>
export function Button({ kind = 'plain', ...p }) { return <Key kind={kind} motion={undefined} {...(p.off || kind === 'quiet' ? {} : { bg: kind === 'primary' ? 'accent' : 'raised', color: kind === 'primary' ? 'onAccent' : kind === 'danger' ? 'bad' : 'text', border: 'text', shadow: kind === 'primary' ? undefined : LIT, hover: { border: 'accent' } })} {...p} /> }
export function Card(p) { return <Slab shadow={LIT} border="#2b2d30" {...p} /> }
export function SidebarRow({ icon, title, on, end, onPress, tone, label, about }) { return <Row w="fill" minH={24} gap={8} pad={[7, about ? 3 : 0]} bg={on ? 'accent' : undefined} hover={on ? undefined : { bg: 'raised' }} label={label ?? title} onPress={onPress}>{icon && <Icon name={icon} size={15} color={on ? 'onAccent' : 'text'} />}<Col grow gap={0}><Text lines={1} size="sm" color={on ? 'onAccent' : tone ?? 'text'}>{title}</Text>{about && <Text size="xs" lines={1} color="muted">{about}</Text>}</Col>{end}</Row> }
export function PageSheet({ w }) { return <Outlet w={w} h="fill" border="#2b2d30" shadow={SUNK} /> }
export function HomeSection({ title, action, children }) { return <Pane title={title} action={action}>{children}</Pane> }
export function AskBox(p) { return <Pane title="What do you want to make?" icon="edit" pad={6}><Box {...p} /></Pane> }
export function Ideas(p) { return <Col w="fill" pad={10} bg="bg" border="#2b2d30" shadow={LIT}><Tips {...p} /></Col> }
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
export function RecentPages({ pages, w }) {
  const cols = w > 560 ? 5 : 3
  return <HomeSection title="Pages"><Grid w="fill" cols={cols} gap={6} pad={10} bg="surface" border="line" shadow={SUNK}>{pages.slice(0, 10).map(p => <Col key={p.id} align="center" gap={7} pad={[4, 12]} hover={{ bg: '#dbe4f5' }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Stack w={46} h={42} bg="raised" border="#2b2d30" shadow={LIT} align="center" justify="center"><Icon name={p.icon ?? 'file'} size={24} stroke={1.6} color="accent" /></Stack><Text size="sm" align="center" lines={2} minH={34} leading={1.25}>{p.title}</Text></Col>)}</Grid></HomeSection>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 8 : 20, w = Math.min(1100, screen.width - 2 * pad)
  return <Col w="fill" minH={screen.height} align="center" bg="#3c7476" pad={[phone ? 8 : 20, pad, 40, pad]}><Styled with={{ card: { pad: 12 } }}><Col w={w} gap={phone ? 10 : 18}>{h.able ? <Box words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}<Rest h={h} w={w} /></Col></Styled></Col>
}
