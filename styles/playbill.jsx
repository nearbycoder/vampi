// A show bill set in whatever type the printer had: every line in another face, all of it centred.
import { useHome, AskBox, SetUp, NowList, RecentChats, Start } from 'screens/home'
import { Button as Key, Input as Line } from 'kit/controls'

export const style = {
  title: 'Playbill', about: 'Wood type in red and black, every line in another face', dark: false, tags: ['light', 'print', 'vintage', 'loud'],
  colors: { bg: '#f3e5c3', surface: '#faf0d8', raised: '#e6d3a6', line: '#2b1a10', text: '#2b1a10', muted: '#624d38', accent: '#a8231a', onAccent: '#fdf3dc', good: '#2d5a2f', warn: '#7d4a00', bad: '#8f1f16' },
  fonts: { body: 'slab', title: 'display' }, sizes: { xs: 12, sm: 14, md: 16, lg: 21, xl: 28, title: 46, hero: 104 }, weights: { title: 400, label: 700 },
  radius: { control: 0, card: 0, pill: 0 }, control: { h: 38, touch: 48, pad: 18 }, card: { bg: 'bg', border: 'line', pad: 18, shadow: null }, line: 2,
  shadow: { card: null, pop: { x: 6, y: 6, blur: 0, color: '#2b1a10' } }, chart: ['accent', '#1d5c63', '#c98a1b', '#2b1a10', '#8a5a3a', '#5e7a3a'], motion: 'none',
}
const FACES = [['display', 40, 0, true], ['script', 32, 0], ['black', 28, 0, true], ['didone', 40, 0], ['condensed', 42, 3, true], ['slab', 34, 0]]
// A thick rule with a thin one, and a star in its middle.
const Rule = ({ star = true }) => <Row w="fill" gap={12}><Col grow gap={3}><Col w="fill" h={4} bg="line" /><Col w="fill" h={1} bg="line" /></Col>{star && <Icon name="star" size={18} color="accent" stroke={2.4} />}{star && <Col grow gap={3}><Col w="fill" h={4} bg="line" /><Col w="fill" h={1} bg="line" /></Col>}</Row>
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
export function Button({ kind = 'plain', ...p }) { return <Key kind={kind} borderW={2} {...(p.off ? {} : { plain: { bg: 'surface', border: 'line', hover: { bg: 'text', color: 'bg' } }, primary: { hover: { bg: 'text' } } }[kind])} {...p} /> }
export function SidebarRow({ title, on, end, onPress, tone, label, about }) { return <Row w="fill" minH={30} gap={8} pad={[10, about ? 4 : 0]} bg={on ? 'accent' : undefined} hover={on ? undefined : { bg: 'raised' }} label={label ?? title} onPress={onPress}><Col grow gap={0}><Text lines={1} size="sm" weight={on ? 700 : 500} color={on ? 'onAccent' : tone ?? 'text'}>{title}</Text>{about && <Text size="xs" lines={1} color="muted">{about}</Text>}</Col>{end}</Row> }
export function HomeSection({ title, action, children, gap = 14 }) { return <Col w="fill" gap={gap}><Row w="fill" gap={10}><Text font="display" size="lg" upper track={1}>{title}</Text><Col grow h={3} bg="line" />{action}</Row>{children}</Col> }
export function RecentPages({ pages, w }) {
  const k = screen.narrow ? 0.78 : 1
  return <Col w="fill" gap={12}>{pages.slice(0, 6).map((p, i) => { const [font, size, track, upper] = FACES[i % 6]; return <Col key={p.id} w="fill" align="center" gap={2} border="line" borderW={i % 2 ? 1 : 3} borders="t" pad={[10, 0, 0, 0]} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Text font={font} size={Math.round(size * k)} weight={font === 'slab' || font === 'condensed' ? 700 : 400} track={track} upper={upper} color={i % 3 === 1 ? 'accent' : 'text'} hover={{ color: 'accent' }} align="center" leading={1.15}>{p.title}</Text><Text size="sm" align="center" italic>{p.about}</Text></Col> })}<Rule star={false} /></Col>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 18 : 40, w = Math.min(980, screen.width - 2 * pad)
  return <Col w="fill" align="center" pad={[phone ? 22 : 40, pad, 64, pad]}><Col w={w} gap={phone ? 24 : 34}><Col w="fill" gap={phone ? 10 : 14} align="center"><Rule /><Text font="slab" weight={700} size={phone ? 22 : 34} track={phone ? 3 : 9} upper>What do you</Text><Text font="display" size={phone ? 62 : 'hero'} leading={1} upper color="accent" align="center">want to make?</Text><Rule /></Col>{h.able ? <AskBox words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}<Rest h={h} w={w} /></Col></Col>
}
