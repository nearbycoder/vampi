// Cobalt enamel plates with a white line and two screws, on a cream wall.
import { useHome, AskBox, SetUp, HomeSection, NowList, RecentChats, Start } from 'screens/home'

export const style = {
  title: 'Enamel', about: 'Glossy plates in cobalt, red, green and ochre on a cream wall', dark: false, tags: ['light', 'signs', 'vintage', 'colourful'],
  colors: { bg: '#ece8dc', surface: '#fbfaf5', raised: '#dcdfe2', line: '#bfc0ba', text: '#13234a', muted: '#4b5673', accent: '#164a9f', onAccent: '#ffffff', good: '#1f6a43', warn: '#875000', bad: '#981f1b' },
  fonts: { body: 'condensed', title: 'condensed' }, sizes: { xs: 12, sm: 15, md: 17, lg: 21, xl: 28, title: 44, hero: 72 }, weights: { title: 700, label: 600 },
  radius: { control: 7, card: 9, pill: 99 }, control: { h: 38, touch: 48, pad: 18 }, card: { bg: 'surface', border: 'accent', pad: 18, shadow: { y: 2, blur: 5, color: '#13234a33' } }, line: 2,
  shadow: { card: { y: 2, blur: 5, color: '#13234a33' }, pop: { y: 12, blur: 34, color: '#13234a55' } }, chart: ['accent', '#c8381f', '#e0a81c', '#2d7f5b', '#7a8fb8', '#13234a'],
}
const GLOSS = { stops: ['#2a63bd', ['#164a9f', 0.35], '#113c86'], angle: 165 }
// The plate: gloss, a white line inside the edge, a screw at each end.
const PAINT = [GLOSS, ...[['#c63a2c', '#a6231a', '#861810'], ['#2f7d5a', '#1b6143', '#114a32'], ['#8f6512', '#7d5509', '#664404'], ['#3b4256', '#262c3d', '#191e2c'], ['#2a63bd', '#164a9f', '#113c86']].map(([a, b, c]) => ({ stops: [a, [b, 0.35], c], angle: 165 }))]
const Plate = ({ children, w, h, screws, paint = 0, ...rest }) => <Stack w={w} h={h} radius={10} bg={PAINT[paint]} shadow={{ y: 3, blur: 6, color: '#13234a59' }} color="#ffffff" {...rest}><Col x={5} y={5} w={w - 10} h={h - 10} radius={6} border="#ffffff" borderW={2} />{screws && [14, w - 22].map(x => <Col key={x} x={x} y={h / 2 - 4} w={8} h={8} radius={4} bg={{ from: '#f4f4f0', to: '#8d919b', angle: 135 }} />)}{children}</Stack>
export function SidebarRow({ icon, title, on, end, onPress, tone, label, about }) { return <Row w="fill" minH={31} gap={10} pad={[10, about ? 5 : 0]} radius="control" bg={on ? GLOSS : undefined} hover={on ? undefined : { bg: 'raised' }} label={label ?? title} onPress={onPress}>{icon && <Icon name={icon} size={16} color={on ? '#ffffff' : 'accent'} stroke={2} />}<Col grow gap={0}><Text lines={1} size="sm" weight={600} color={on ? '#ffffff' : tone ?? 'text'}>{title}</Text>{about && <Text size="xs" lines={1} color="muted">{about}</Text>}</Col>{end}</Row> }
export function RecentPages({ pages, w }) {
  const cols = w > 620 ? 3 : 2, each = Math.floor((w - 16 * (cols - 1)) / cols), high = screen.narrow ? 104 : 128
  return <HomeSection title="Pages"><Grid w="fill" cols={cols} gap={16}>{pages.slice(0, 6).map((p, i) => <Plate key={p.id} w={each} h={high} paint={[1, 0, 2, 3, 4, 1][i]} hover={{ opacity: 0.9 }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Col w={each} h={high} pad={[16, 18]} justify="between"><Row w="fill" gap={8}><Icon name={p.icon ?? 'file'} size={24} stroke={2} color="#ffffff" /><Space /><Text size={screen.narrow ? 26 : 34} weight={700} leading={1} color="#ffffff">{i + 1}</Text></Row><Text size="lg" weight={600} lines={1} upper track={0.6} color="#ffffff">{p.title}</Text></Col></Plate>)}</Grid></HomeSection>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 16 : 40, w = Math.min(1080, screen.width - 2 * pad), high = phone ? 118 : 148
  return <Col w="fill" align="center" pad={[phone ? 20 : 44, pad, 64, pad]}><Col w={w} gap={phone ? 28 : 40}><Col w="fill" gap={16}><Plate w={w} h={high} screws><Row w={w} h={high} pad={[phone ? 34 : 60, 0]} justify="center"><Text size={phone ? 34 : 'hero'} weight={700} upper track={phone ? 0.5 : 2} leading={1} align="center" color="#ffffff">What do you want to make?</Text></Row></Plate>{h.able ? <AskBox words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}</Col><Rest h={h} w={w} /></Col></Col>
}
