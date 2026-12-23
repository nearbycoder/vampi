// Jewel colours between black lead: a rose window over the page, and a pane for each thing.
import { Input as Line } from 'kit/controls'
import { Sidebar as Side, Rail as Thin, PhoneTabs as Feet } from 'screens/shell'
import { useHome, AskBox, SetUp, HomeSection, NowList, RecentChats, Start } from 'screens/home'

export const style = {
  title: 'Stained glass', about: 'Jewel colours between lines of black lead', dark: true, tags: ['dark', 'craft', 'colourful', 'elegant'],
  colors: { bg: '#14110f', surface: '#1f1a18', raised: '#2e2724', line: '#4a403a', text: '#fbf3e4', muted: '#bfb0a0', accent: '#e9ab35', onAccent: '#1a130a', good: '#7ecf9c', warn: '#f0b64e', bad: '#ff9484' },
  fonts: { body: 'serif', title: 'didone' }, sizes: { xs: 12, sm: 14, md: 16, lg: 20, xl: 26, title: 42, hero: 64 }, weights: { title: 600, label: 600 },
  radius: { control: 3, card: 3, pill: 3 }, control: { h: 38, touch: 48, pad: 18 }, card: { bg: 'surface', border: 'line', pad: 18, shadow: null }, line: 2,
  chart: ['#e9ab35', '#c93a3a', '#2f6fd0', '#2f9a63', '#8b4fc0', '#e2743a'],
}
const SIDE = { dark: true, colors: { bg: '#17306e', surface: '#233a74', raised: '#2e4479', line: '#5d6b90', text: '#fff6e0', muted: '#cccac7', accent: '#ffcf5a', onAccent: '#1a1405', good: '#8fe0b0', warn: '#ffd58a', bad: '#ffb4a8' } }
export function Sidebar(p) { return <Styled with={SIDE}><Col w={p.w} h="fill" gap={0} bg="bg" color="text"><Side {...p} /></Col></Styled> }
export function Rail(p) { return <Styled with={SIDE}><Col w={56} h="fill" gap={0} bg="bg" color="text"><Thin {...p} /></Col></Styled> }
export function PhoneTabs(p) { return <Styled with={SIDE}><Feet {...p} /></Styled> }
const GLASS = [['#a3202b', '#7a1420'], ['#1f56ad', '#143b80'], ['#1f7a4d', '#125534'], ['#71369c', '#4f2273'], ['#a84f12', '#803808'], ['#0f6f7d', '#094f5b']], LEAD = '#080605'
const pane = i => ({ from: GLASS[i % 6][0], to: GLASS[i % 6][1], angle: 150 })
// Half a rose window: petals in three rings, each a path with its colour.
const Rose = ({ w, h }) => {
  const x = w / 2, at = (a, r) => { const t = Math.PI * (1 + a); return `${(x + r * Math.cos(t)).toFixed(1)} ${(h + r * Math.sin(t)).toFixed(1)}` }, k = h / 240
  const ring = (n, a, b, from) => Array.from({ length: n }, (_, i) => <Path key={`${n}${i}`} d={`M${at(i / n, a * k)}L${at(i / n, b * k)}A${b * k} ${b * k} 0 0 1 ${at((i + 1) / n, b * k)}L${at((i + 1) / n, a * k)}A${a * k} ${a * k} 0 0 0 ${at(i / n, a * k)}Z`} fill={(i + from) % 7 === 3 ? '#e9ab35' : pane(i * 5 + from)} stroke={LEAD} strokeW={5} />)
  return <Draw w={w} h={h}>{ring(18, 172, 232, 1)}{ring(12, 108, 172, 3)}{ring(6, 46, 108, 0)}<Circle cx={x} cy={h} r={46 * k} fill="#e9ab35" stroke={LEAD} strokeW={5} /></Draw>
}
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
export function SidebarRow({ icon, title, on, end, onPress, tone, label, about }) { return <Row w="fill" minH={31} gap={10} pad={[10, about ? 5 : 0]} radius={3} bg={on ? pane(0) : undefined} hover={on ? undefined : { bg: 'raised' }} label={label ?? title} onPress={onPress}>{icon && <Icon name={icon} size={16} color={on ? '#fbf3e4' : 'accent'} />}<Col grow gap={0}><Text lines={1} size="sm" weight={on ? 600 : 400} color={on ? '#fbf3e4' : tone ?? 'text'}>{title}</Text>{about && <Text size="xs" lines={1} color="muted">{about}</Text>}</Col>{end}</Row> }
export function RecentPages({ pages, w }) {
  const cols = w > 620 ? 3 : 2, each = Math.floor((w - 12 - 6 * (cols - 1)) / cols), high = screen.narrow ? 120 : 146
  return <HomeSection title="Pages"><Col w="fill" pad={6} bg={LEAD} radius={3}><Grid w="fill" cols={cols} gap={6}>{pages.slice(0, 6).map((p, i) => <Stack key={p.id} w={each} h={high} bg={pane(i)} clip hover={{ opacity: 0.88 }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Draw w={each} h={high}><Path d={i % 2 ? `M${each * 0.62} 0L${each * 0.8} ${high * 0.55}L${each} ${high * 0.4}` : `M${each} ${high * 0.62}Q${each * 0.6} ${high * 0.5} ${each * 0.66} 0`} stroke={LEAD} strokeW={5} fill="#ffffff14" /></Draw><Col w={each} h={high} pad={16} justify="between"><Icon name={p.icon ?? 'file'} size={26} color="#ffffff" stroke={1.5} /><Text font="title" size="lg" weight={600} lines={2} color="#ffffff" leading={1.15}>{p.title}</Text></Col></Stack>)}</Grid></Col></HomeSection>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 16 : 40, w = Math.min(1040, screen.width - 2 * pad)
  return <Col w="fill" align="center" pad={[phone ? 18 : 30, pad, 64, pad]}><Col w={w} gap={phone ? 30 : 44}><Col w="fill" gap={phone ? 16 : 22} align="center"><Rose w={Math.min(w, 560)} h={phone ? 160 : 230} /><Text size={phone ? 34 : 54} font="title" weight={600} leading={1.1} align="center">What do you want to make?</Text>{h.able ? <AskBox words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}</Col><Rest h={h} w={w} /></Col></Col>
}
