// One yellow, one black, and letters as large as they will go.
import { Input as Line } from 'kit/controls'
import { Sidebar as Side, Rail as Thin, PhoneTabs as Feet } from 'screens/shell'
import { useHome, AskBox, SetUp, NowList, RecentChats, Start } from 'screens/home'
import { Card as Slab } from 'kit/layout'

export const style = {
  title: 'Signal yellow', about: 'Black letters on one loud yellow, and nothing else', dark: false, tags: ['light', 'loud', 'bold', 'minimal'],
  colors: { bg: '#ffd400', surface: '#ffe04a', raised: '#f2c500', line: '#0f0e0a', text: '#0f0e0a', muted: '#4a3f00', accent: '#0f0e0a', onAccent: '#ffd400', good: '#0c4a22', warn: '#5a2f00', bad: '#860e0e' },
  fonts: { body: 'grotesk', title: 'black' }, sizes: { xs: 12, sm: 13, md: 14, lg: 18, xl: 24, title: 40, hero: 100 }, weights: { title: 400, label: 700 },
  radius: { control: 99, card: 0, pill: 99 }, control: { h: 40, touch: 48, pad: 20 }, card: { bg: 'bg', border: 'line', pad: 20, shadow: null }, line: 2,
  chart: ['accent', '#8c6f00', '#ffffff', '#4a3f00', '#d64a00', '#fff0a0'], motion: 'none',
}
const SIDE = { dark: true, colors: { bg: '#0f0e0a', surface: '#1b1a14', raised: '#2b2920', line: '#4b4735', text: '#ffd400', muted: '#cdb95e', accent: '#ffd400', onAccent: '#0f0e0a', warn: '#ffd400', bad: '#ff9d8a' } }
export function Sidebar(p) { return <Styled with={SIDE}><Col w={p.w} h="fill" gap={0} bg="bg" color="text"><Side {...p} /></Col></Styled> }
export function Rail(p) { return <Styled with={SIDE}><Col w={56} h="fill" gap={0} bg="bg" color="text"><Thin {...p} /></Col></Styled> }
export function PhoneTabs(p) { return <Styled with={SIDE}><Feet {...p} /></Styled> }
export function Card(p) { return <Slab borders="t" {...p} pad={[0, 16]} /> }
export function HomeSection({ title, action, children, gap = 12 }) { return <Col w="fill" gap={gap}><Row w="fill"><Text size="sm" weight={700} grow>{title}</Text>{action}</Row>{children}</Col> }
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
export function RecentPages({ pages, w }) {
  const phone = screen.narrow
  return <HomeSection title="Pages" gap={8}><Col w="fill" gap={0} border="line" borderW={2} borders="t">{pages.slice(0, 7).map(p => <Row key={p.id} w="fill" minH={phone ? 58 : 76} gap={16} border="line" borderW={2} borders="b" hover={{ bg: 'accent', color: 'onAccent' }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Text font="black" size={phone ? 27 : Math.min(48, w / 13)} leading={1} lines={1} grow track={-1}>{p.title}</Text><Icon name="arrow-right" size={phone ? 24 : 36} stroke={2.6} /></Row>)}</Col></HomeSection>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 16 : 40, w = Math.min(1120, screen.width - 2 * pad)
  return <Col w="fill" align="center" pad={[phone ? 20 : 34, pad, 64, pad]}><Col w={w} gap={phone ? 34 : 56}><Col w="fill" gap={24}><Text size={phone ? 54 : 'hero'} font="title" leading={0.92} track={phone ? -2 : -4} maxW={phone ? undefined : 800}>What do you want to make?</Text>{h.able ? <AskBox words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}</Col><Rest h={h} w={w} /></Col></Col>
}
