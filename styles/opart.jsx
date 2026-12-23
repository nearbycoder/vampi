// Black and white, and nothing holds still: rings, waves and stripes, one for each page.
import { useHome, AskBox, SetUp, HomeSection, NowList, RecentChats, Start } from 'screens/home'
import { Button as Key, Input as Line } from 'kit/controls'

export const style = {
  title: 'Op art', about: 'Black and white stripes, rings and waves that seem to move', dark: false, tags: ['light', 'computer', 'geometric', 'loud'],
  colors: { bg: '#ffffff', surface: '#ffffff', raised: '#ebebeb', line: '#000000', text: '#000000', muted: '#525252', accent: '#000000', onAccent: '#ffffff', good: '#006b3a', warn: '#8a4b00', bad: '#ad0015' },
  fonts: { body: 'geo', title: 'geo' }, sizes: { xs: 12, sm: 14, md: 15, lg: 20, xl: 22, title: 52, hero: 88 }, weights: { title: 800, label: 700 },
  radius: { control: 99, card: 0, pill: 99 }, control: { h: 40, touch: 48, pad: 20 }, card: { bg: 'surface', border: 'line', pad: 18, shadow: null }, line: 3,
  shadow: { card: null, pop: { x: 8, y: 8, blur: 0, color: '#000000' } }, chart: ['#000000', '#8c8c8c', '#c9c9c9', '#4a4a4a', '#e2e2e2', '#6e6e6e'],
}
// Each fills a square of 100 with one path of stripes.
const wave = (y, k) => `M-10 ${y}C20 ${y - k} 30 ${y - k} 50 ${y}S80 ${y + k} 110 ${y}`
const TRICKS = [
  Array.from({ length: 9 }, (_, i) => `M50 ${50 - i * 9 - 4}A${i * 9 + 4} ${i * 9 + 4} 0 1 1 49.9 ${50 - i * 9 - 4}`).join(''),
  Array.from({ length: 14 }, (_, i) => wave(i * 9 - 8, 16)).join(''),
  Array.from({ length: 12 }, (_, i) => `M${i * 9} -4L${i * 9 + (i % 2 ? 6 : -6)} 34L${i * 9 + (i % 2 ? -4 : 8)} 68L${i * 9} 104`).join(''),
  Array.from({ length: 7 }, (_, i) => `M${i * 7 + 2} ${i * 7 + 2}H${98 - i * 7}V${98 - i * 7}H${i * 7 + 2}Z`).join(''),
  Array.from({ length: 24 }, (_, i) => { const a = i * Math.PI / 12; return `M50 50L${(50 + 80 * Math.cos(a)).toFixed(1)} ${(50 + 80 * Math.sin(a)).toFixed(1)}` }).join(''),
  Array.from({ length: 16 }, (_, i) => `M-4 ${i * 14 - 60}L50 ${i * 14 - 20}L104 ${i * 14 - 60}`).join(''),
]
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
export function Button({ kind = 'plain', ...p }) { return <Key kind={kind} borderW={2} {...(p.off ? {} : { primary: { border: 'text', hover: { bg: 'bg', color: 'text' } }, plain: { bg: 'bg', border: 'text', hover: { bg: 'text', color: 'bg' } } }[kind])} {...p} /> }
export function SidebarRow({ icon, title, on, end, onPress, tone, label, about }) { return <Row w="fill" minH={31} gap={10} pad={[12, about ? 5 : 0]} radius={99} bg={on ? 'text' : undefined} hover={on ? undefined : { bg: 'raised' }} label={label ?? title} onPress={onPress}>{icon && <Icon name={icon} size={16} stroke={2} color={on ? 'bg' : 'text'} />}<Col grow gap={0}><Text lines={1} size="sm" weight={on ? 700 : 500} color={on ? 'bg' : tone ?? 'text'}>{title}</Text>{about && <Text size="xs" lines={1} color="muted">{about}</Text>}</Col>{end}</Row> }
export function RecentPages({ pages, w }) {
  const cols = w > 620 ? 3 : 2, each = Math.floor((w - 20 * (cols - 1)) / cols), high = Math.round(each * 0.62)
  return <HomeSection title="Pages"><Grid w="fill" cols={cols} gap={[20, 24]}>{pages.slice(0, 6).map((p, i) => <Col key={p.id} w={each} gap={10} label={`Open ${p.title}`} hover={{ opacity: 0.7 }} onPress={() => app.open(p.id)}><Draw w={each} h={high} view={[100, 62]}><Group y={-19}><Path d={TRICKS[i % 6]} stroke="text" strokeW={4.5} cap="butt" /></Group></Draw><Text weight={700} lines={1}>{p.title}</Text></Col>)}</Grid></HomeSection>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 16 : 40, w = Math.min(1080, screen.width - 2 * pad), W = screen.width, cx = phone ? W * 0.82 : W * 0.78, top = phone ? 190 : 330
  // Rings that lean to one side as they grow.
  return <Col w="fill" align="center"><Stack w="fill" h={top}><Draw w={W} h={top}>{Array.from({ length: phone ? 20 : 34 }, (_, i) => <Circle key={i} cx={cx - i * 9} cy={top * 0.5 + i * 1.5} r={i * 18 + 9} stroke="text" strokeW={9} />)}</Draw><Col x={(W - w) / 2} y={phone ? 34 : 70} w={phone ? 'hug' : 580} bg="bg" pad={phone ? [14, 10] : [26, 20]}><Text size={phone ? 34 : 68} weight={800} leading={0.98} w={phone ? 230 : 530}>What do you want to make?</Text></Col></Stack><Col w={w} gap={phone ? 30 : 44} pad={[phone ? 20 : 32, 0, 64, 0]}>{h.able ? <AskBox words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}<Rest h={h} w={w} /></Col></Col>
}
