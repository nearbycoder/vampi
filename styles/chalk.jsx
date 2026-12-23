// A school board: chalk on green, a wooden frame, everything written by hand.
import Plain, { HomeSection } from 'screens/home'
import { Button as Key, Input as Line } from 'kit/controls'
import { Card as Slab } from 'kit/layout'

export const style = {
  title: 'Chalkboard', about: 'Chalk on a green board in a wooden frame', dark: true, tags: ['dark', 'craft', 'playful', 'cold'],
  colors: { bg: '#263d33', surface: '#2c463b', raised: '#385647', line: '#7b9788', text: '#f7f3e6', muted: '#c7d5ca', accent: '#f7dc7a', onAccent: '#24382f', good: '#a9e3a4', warn: '#ffc98a', bad: '#ffd6d0' },
  fonts: { body: 'hand', title: 'hand' }, sizes: { xs: 16, sm: 17, md: 18, lg: 26, xl: 32, title: 54, hero: 80 }, weights: { title: 700, label: 600 },
  radius: { control: 10, card: 12, pill: 14 }, control: { h: 38, touch: 48, pad: 18 }, card: { bg: 'surface', border: 'line', pad: 18, shadow: null }, line: 1.6,
  chart: ['accent', '#ffb0a6', '#a9d8f0', '#a9e3a4', '#e3b8ea', '#f7f3e6'],
}
const WOOD = '#a06b3f'
// A line as chalk leaves it: twice, and never quite straight.
const Stroke = ({ w, color = 'text' }) => <Draw w={w} h={12}><Path d={`M2 6Q${w * 0.3} 2 ${w * 0.55} 6T${w - 4} 4`} stroke={color} strokeW={3} /><Path d={`M${w * 0.1} 9Q${w * 0.5} 6 ${w * 0.8} 9`} stroke={color + '/60'} strokeW={2} /></Draw>
const EDGE = [14, 9, 16, 8]
export function Button({ kind = 'plain', ...p }) { return <Key kind={kind} radius={EDGE} borderW={2} {...(kind === 'plain' && !p.off ? { bg: undefined, border: 'text/80', hover: { bg: 'raised' } } : {})} {...p} /> }
export function Card(p) { return <Slab radius={EDGE} bg={undefined} border="text/70" borderW={2} {...p} /> }
export function SidebarRow({ icon, title, on, end, onPress, tone, label, about }) { return <Row w="fill" minH={31} gap={10} pad={[8, about ? 5 : 0]} radius={EDGE} hover={{ bg: 'raised' }} label={label ?? title} onPress={onPress}>{icon && <Icon name={icon} size={17} color={on ? 'accent' : 'muted'} />}<Col grow gap={0}><Text lines={1} size="sm" color={on ? 'accent' : tone ?? 'text'} weight={on ? 700 : 500}>{title}</Text>{about && <Text size="xs" lines={1} color="muted">{about}</Text>}</Col>{end}{on && <Icon name="arrow-left" size={16} color="accent" />}</Row> }
export function PageSheet({ w }) { return <Outlet w={w} h="fill" radius={6} border={WOOD} borderW={9} shadow={{ y: 4, blur: 14, color: '#0c1a1466' }} /> }
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
export function RecentPages({ pages, w }) {
  const cols = w > 620 ? 3 : 2, each = Math.floor((w - 24 * (cols - 1)) / cols)
  return <HomeSection title="Pages"><Grid w="fill" cols={cols} gap={24}>{pages.slice(0, 6).map((p, i) => <Col key={p.id} w={each} gap={8} pad={[14, 16, 14, 16]} radius={i % 2 ? EDGE : [8, 16, 9, 14]} border="text/70" borderW={2} hover={{ bg: 'raised' }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Icon name={p.icon ?? 'file'} size={52} stroke={1.3} color={useStyle().chart[i % 5]} /><Text size="lg" weight={700} lines={1}>{p.title}</Text><Text size="sm" color="muted" lines={2} minH={52}>{p.about}</Text></Col>)}</Grid></HomeSection>
}
export function Home() { const phone = screen.narrow; return <Stack w="fill"><Plain /><Col w={phone ? 200 : 440} x={phone ? 14 : Math.max(40, (screen.width - 1080) / 2)} y={phone ? 56 : 116}><Stroke w={phone ? 200 : 440} color="accent" /></Col></Stack> }
