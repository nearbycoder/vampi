// A board of flaps: every letter in its own cell, split in the middle, and pages listed like trains.
import { Sidebar as Side, Rail as Thin, PhoneTabs as Feet } from 'screens/shell'
import { useHome, AskBox, SetUp, NowList, RecentChats, Start } from 'screens/home'
import { ago } from 'kit/words'

export const style = {
  title: 'Departures', about: 'A station board of split flaps in yellow and white', dark: true, tags: ['dark', 'signs', 'travel', 'bold'],
  colors: { bg: '#101112', surface: '#1b1d1f', raised: '#292c2f', line: '#383c40', text: '#f7f4ea', muted: '#aeb0ae', accent: '#ffc629', onAccent: '#141414', good: '#8fd694', warn: '#ffc629', bad: '#ff8f80' },
  fonts: { body: 'condensed', title: 'condensed' }, sizes: { xs: 13, sm: 15, md: 17, lg: 22, xl: 28, title: 42, hero: 60 }, weights: { title: 600, label: 600 },
  radius: { control: 4, card: 5, pill: 4 }, control: { h: 38, touch: 48, pad: 17 }, card: { bg: 'surface', border: 'line', pad: 18, shadow: null },
  chart: ['accent', '#f7f4ea', '#7fb8e8', '#8fd694', '#ff8f80', '#aeb0ae'], motion: 'none',
}
const SIDE = { dark: false, colors: { bg: '#ffc71f', surface: '#f3be1e', raised: '#e8b51d', line: '#b9911a', text: '#14130f', muted: '#483b13', accent: '#14130f', onAccent: '#ffc71f', good: '#185436', warn: '#664008', bad: '#8a2016' } }
export function Sidebar(p) { return <Styled with={SIDE}><Col w={p.w} h="fill" gap={0} bg="bg" color="text"><Side {...p} /></Col></Styled> }
export function Rail(p) { return <Styled with={SIDE}><Col w={56} h="fill" gap={0} bg="bg" color="text"><Thin {...p} /></Col></Styled> }
export function PhoneTabs(p) { return <Styled with={SIDE}><Feet {...p} /></Styled> }
const FLAP = { stops: ['#2e3134', ['#26292c', 0.49], ['#0a0b0b', 0.5], ['#1c1e20', 0.53], '#222528'], angle: 180 }
const Flaps = ({ words, size, color = 'text' }) => <Row w="fill" wrap gap={[Math.round(size * 0.62), 8]}>{words.split(' ').map((word, i) => <Row key={i} w="hug" gap={3}>{[...word].map((c, j) => <Stack key={j} w={Math.round(size * 0.78)} h={Math.round(size * 1.34)} radius={4} bg={FLAP} align="center" justify="center"><Text size={size} weight={600} color={color} leading={1}>{c}</Text></Stack>)}</Row>)}</Row>
export function SidebarRow({ icon, title, on, end, onPress, tone, label, about }) { return <Row w="fill" minH={30} gap={10} pad={[8, about ? 5 : 0]} radius={3} bg={on ? FLAP : undefined} hover={on ? undefined : { bg: 'surface' }} label={label ?? title} onPress={onPress}>{icon && <Icon name={icon} size={16} color={on ? '#ffc629' : 'muted'} />}<Col grow gap={0}><Text lines={1} size="sm" weight={on ? 600 : 500} color={on ? '#ffc629' : tone ?? 'text'}>{title}</Text>{about && <Text size="xs" lines={1} color="muted">{about}</Text>}</Col>{end}</Row> }
export function HomeSection({ title, action, children, gap = 10 }) { return <Col w="fill" gap={gap}><Row w="fill" h={24} border="accent" borderW={2} borders="b"><Text size="sm" weight={600} color="accent" upper track={1} grow>{title}</Text>{action}</Row>{children}</Col> }
export function RecentPages({ pages, w }) {
  const phone = screen.narrow
  return <HomeSection title="Pages"><Col w="fill" gap={5}>{pages.slice(0, 7).map((p, i) => <Row key={p.id} w="fill" h={phone ? 50 : 56} gap={14} pad={[14, 0]} radius={4} bg={FLAP} hover={{ opacity: 0.85 }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Text size={phone ? 18 : 22} weight={600} color="accent" w={phone ? 58 : 84} lines={1}>{ago(p.opened_ms)}</Text><Text size={phone ? 20 : 26} weight={600} upper track={1} lines={1} grow>{p.title}</Text><Text size={phone ? 18 : 22} weight={600} color="accent" w={24} align="end">{i + 1}</Text></Row>)}</Col></HomeSection>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 14 : 40, w = Math.min(1080, screen.width - 2 * pad)
  return <Col w="fill" align="center" pad={[phone ? 22 : 48, pad, 64, pad]}><Col w={w} gap={phone ? 28 : 40}><Col w="fill" gap={phone ? 18 : 26}><Flaps words="WHAT DO YOU WANT TO MAKE?" size={phone ? 28 : Math.min(54, Math.floor((w - 70) / 19))} />{h.able ? <AskBox words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}</Col><Rest h={h} w={w} /></Col></Col>
}
