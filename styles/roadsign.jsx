// A sign over the road: white on green with a white line inside the edge, places in large type, and how long ago in yellow.
import { useHome, AskBox, SetUp, NowList, RecentChats, Start } from 'screens/home'
import { Button as Key, Input as Line } from 'kit/controls'
import { ago } from 'kit/words'

export const style = {
  title: 'Road sign', about: 'White on green, thick outlines and large plain names', dark: true, tags: ['dark', 'signs', 'travel', 'bold'],
  colors: { bg: '#00593b', surface: '#004a31', raised: '#003f29', line: '#8fc4ad', text: '#ffffff', muted: '#cfe6da', accent: '#ffd21f', onAccent: '#10261c', good: '#b4f5cd', warn: '#ffd21f', bad: '#ffd0c7' },
  fonts: { body: 'sans', title: 'sans' }, sizes: { xs: 12, sm: 14, md: 15, lg: 20, xl: 28, title: 40, hero: 68 }, weights: { title: 700, label: 600 },
  radius: { control: 9, card: 14, pill: 99 }, control: { h: 38, touch: 48, pad: 17 }, card: { bg: 'surface', border: 'text', pad: 18, shadow: null }, line: 2,
  chart: ['accent', '#ffffff', '#8fd3ff', '#ff9d7a', '#b4f5cd', '#cfe6da'], motion: 'none',
}
export function Button({ kind = 'plain', ...p }) { return <Key kind={kind} {...(kind === 'plain' && !p.off ? { bg: 'text', color: 'bg', border: 'text', hover: { bg: 'accent', color: 'onAccent' } } : {})} {...p} /> }
export function SidebarRow({ icon, title, on, end, onPress, tone, label, about }) { return <Row w="fill" minH={32} gap={10} pad={[9, about ? 5 : 0]} radius={8} bg={on ? 'surface' : undefined} border={on ? 'text' : 'text/0'} borderW={2} hover={on ? undefined : { bg: 'raised' }} label={label ?? title} onPress={onPress}>{icon && <Icon name={icon} size={16} stroke={2} />}<Col grow gap={0}><Text lines={1} size="sm" weight={600} color={tone ?? 'text'}>{title}</Text>{about && <Text size="xs" lines={1} color="muted">{about}</Text>}</Col>{end}</Row> }
export function HomeSection({ title, action, children, gap = 14 }) { return <Col w="fill" gap={gap}><Row w="fill"><Text size="lg" weight={700} grow>{title}</Text>{action}</Row>{children}</Col> }
const ARROWS = ['arrow-up', 'arrow-left', 'arrow-right']
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
export function RecentPages({ pages, w }) {
  const phone = screen.narrow
  // One large sign. The first place has a panel of its own.
  return <Stack w="fill" bg="bg" border="text" borderW={phone ? 4 : 6} radius={22}><Col w="fill" gap={0} pad={phone ? [16, 8] : [28, 14]}>{pages.slice(0, 6).map((p, i) => <Row key={p.id} w="fill" minH={phone ? 58 : 72} gap={phone ? 12 : 20} border="text" borderW={i ? 2 : 0} borders="t" hover={{ color: 'accent' }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Icon name={ARROWS[i % 3]} size={phone ? 24 : 34} stroke={3} /><Text size={phone ? 21 : 32} weight={700} lines={1} grow leading={1.1}>{p.title}</Text><Row h={phone ? 28 : 34} pad={[10, 0]} radius={6} bg="accent"><Text size={phone ? 'sm' : 'lg'} weight={700} color="onAccent" lines={1}>{ago(p.opened_ms)}</Text></Row></Row>)}</Col></Stack>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 16 : 40, w = Math.min(1080, screen.width - 2 * pad)
  return <Col w="fill" align="center" pad={[phone ? 24 : 52, pad, 64, pad]}><Col w={w} gap={phone ? 30 : 44}><Col w="fill" gap={20}><Row w="fill" gap={24}><Text size={phone ? 36 : 'hero'} weight={700} leading={1.02} track={-1} grow>What do you want to make?</Text>{!phone && <Icon name="arrow-down" size={120} stroke={3} />}</Row>{h.able ? <AskBox words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}</Col><Rest h={h} w={w} /></Col></Col>
}
