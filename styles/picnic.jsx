// A checked cloth in red and white, a cut edge, and paper labels tied to everything.
import { Input as Line } from 'kit/controls'
import { useHome, AskBox, SetUp, HomeSection, NowList, RecentChats, Start } from 'screens/home'

export const style = {
  title: 'Picnic', about: 'A checked cloth, a scalloped edge and paper labels', dark: false, tags: ['light', 'craft', 'warm', 'playful'],
  colors: { bg: '#fffaf0', surface: '#ffffff', raised: '#fbe6df', line: '#e6c3b8', text: '#3a1a18', muted: '#73504a', accent: '#bf2b2b', onAccent: '#ffffff', good: '#2d6a3e', warn: '#824a00', bad: '#a5221d' },
  fonts: { body: 'rounded', title: 'slab' }, sizes: { xs: 12, sm: 14, md: 15, lg: 19, xl: 25, title: 36, hero: 48 }, weights: { title: 700, label: 700 },
  radius: { control: 10, card: 14, pill: 99 }, control: { h: 38, touch: 48, pad: 17 }, card: { bg: 'surface', border: 'line', pad: 18, shadow: null }, line: 1.5,
  chart: ['accent', '#3c7d4d', '#e8a33a', '#3f77b5', '#a5587d', '#73504a'],
}
const INKS = ['#cf3535', '#2f7f54', '#2f68b0', '#d98612', '#8c4a9a', '#1f8a94']
// Threads both ways, half as strong where only one lies: that is all a check is.
const Check_ = ({ w, h, n = 22, color, ...rest }) => <Draw w={w} h={h} bg="#ffffff" {...rest}><Path d={Array.from({ length: Math.ceil(w / n / 2) + 1 }, (_, i) => `M${i * n * 2} 0h${n}v${h}h-${n}z`).join('')} fill={color} opacity={0.55} /><Path d={Array.from({ length: Math.ceil(h / n / 2) + 1 }, (_, i) => `M0 ${i * n * 2}h${w}v${n}h-${w}z`).join('')} fill={color} opacity={0.55} /></Draw>
const Lace = ({ w, r = 13 }) => <Draw w={w} h={r + 4}><Path d={`M0 0${Array.from({ length: Math.ceil(w / r / 2) }, () => `a${r} ${r} 0 0 0 ${r * 2} 0`).join('')}Z`} fill="#ffffff" /><Path d={Array.from({ length: Math.ceil(w / r / 2) }, (_, i) => `M${i * r * 2 + r} 6h.01`).join('')} stroke="#cf3535" strokeW={4} /></Draw>
export function SidebarRow({ icon, title, on, end, onPress, tone, label, about }) { return <Row w="fill" minH={32} gap={10} pad={[10, about ? 5 : 0]} radius={10} bg={on ? 'accent' : undefined} hover={on ? undefined : { bg: 'raised' }} label={label ?? title} onPress={onPress}>{icon && <Icon name={icon} size={16} color={on ? 'onAccent' : 'accent'} />}<Col grow gap={0}><Text lines={1} size="sm" weight={on ? 700 : 500} color={on ? 'onAccent' : tone ?? 'text'}>{title}</Text>{about && <Text size="xs" lines={1} color="muted">{about}</Text>}</Col>{end}</Row> }
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
export function RecentPages({ pages, w }) {
  const cols = w > 620 ? 3 : 2, each = Math.floor((w - 18 * (cols - 1)) / cols), high = screen.narrow ? 124 : 144
  return <HomeSection title="Pages"><Grid w="fill" cols={cols} gap={18}>{pages.slice(0, 6).map((p, i) => <Stack key={p.id} w={each} h={high} radius={16} clip hover={{ opacity: 0.88 }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Check_ w={each} h={high} n={14} color={INKS[i]} /><Col x={14} y={14} w={each - 28} h={high - 28} radius={10} bg="#fffaf0" border={INKS[i]} borderW={1.5} align="center" justify="center" gap={8} pad={8}><Icon name={p.icon ?? 'file'} size={30} stroke={1.6} color={INKS[i]} /><Text font="slab" weight={700} lines={1} color="#3a1a18">{p.title}</Text></Col></Stack>)}</Grid></HomeSection>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 16 : 40, w = Math.min(1040, screen.width - 2 * pad), W = screen.width, high = phone ? 150 : 206
  return <Col w="fill" align="center"><Stack w={W} h={high + 16}><Check_ w={W} h={high} n={phone ? 20 : 26} color="#cf3535" /><Col x={0} y={high - 1}><Lace w={W} /></Col><Stack x={phone ? 20 : (W - 680) / 2} y={phone ? 24 : 42} w={phone ? W - 40 : 680} h={phone ? 100 : 120} radius={60} bg="#fffaf0" border="#cf3535" borderW={2} align="center" justify="center"><Text font="slab" size={phone ? 27 : 'hero'} weight={700} align="center" leading={1.05} color="#3a1a18" w={phone ? 260 : 660}>What do you want to make?</Text></Stack></Stack><Col w={w} gap={phone ? 28 : 40} pad={[phone ? 14 : 18, 0, 64, 0]}>{h.able ? <AskBox words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}<Rest h={h} w={w} /></Col></Col>
}
