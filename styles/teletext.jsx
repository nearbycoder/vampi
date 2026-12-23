// Pages of a television: eight pure colours on black, one blocky face, a number for everything.
import { useHome, AskBox, SetUp, NowList, RecentChats, Start } from 'screens/home'
import { Button as Key, Input as Line } from 'kit/controls'
import { ago, clock } from 'kit/words'

export const style = {
  title: 'Teletext', about: 'Eight pure colours on black, and a number for every page', dark: true, tags: ['dark', 'computer', 'loud', 'colourful'],
  colors: { bg: '#000000', surface: '#0a0a14', raised: '#1c1c30', line: '#3a3a5c', text: '#ffffff', muted: '#a9b4c8', accent: '#ffff00', onAccent: '#000000', good: '#00ff66', warn: '#ffff00', bad: '#ff7a7a' },
  fonts: { body: 'terminal', title: 'terminal' }, sizes: { xs: 17, sm: 19, md: 21, lg: 26, xl: 32, title: 48, hero: 76 }, weights: { title: 400, label: 400 },
  radius: { control: 0, card: 0, pill: 0 }, control: { h: 36, touch: 46, pad: 14 }, card: { bg: 'surface', border: 'surface', pad: 16, shadow: null },
  chart: ['#00ffff', '#ffff00', '#ff00ff', '#00ff66', '#ff5a5a', '#ffffff'], motion: 'none',
}
const INKS = ['#00ffff', '#ffff00', '#00ff66', '#ff8cff', '#ffffff', '#ff8a8a'], BLUE = '#0000c8'
// Pictures were made of blocks, two across and three down in every letter.
const Blocks = ({ rows, size, color }) => <Draw w={rows[0].length * size} h={rows.length * size}><Path d={rows.flatMap((r, y) => [...r].map((c, x) => c === '#' ? `M${x * size} ${y * size}h${size - 1}v${size - 1}h-${size - 1}z` : '')).join('')} fill={color} /></Draw>
const MARK = ['##......##', '###....###', '.##....##.', '.###..###.', '..##..##..', '..######..', '...####...', '....##....']
export function Button({ kind = 'plain', ...p }) { return <Key kind={kind} {...(kind === 'plain' && !p.off ? { bg: '#0000c8', color: '#ffffff', border: '#0000c8', hover: { bg: 'accent', color: 'onAccent' } } : {})} {...p} /> }
export function SidebarRow({ title, on, end, onPress, tone, label, about }) { return <Row w="fill" minH={27} gap={8} pad={[8, 0]} bg={on ? BLUE : undefined} hover={on ? undefined : { bg: 'raised' }} label={label ?? title} onPress={onPress}><Col grow gap={0}><Text lines={1} size="sm" color={on ? '#ffff00' : tone ?? '#7dfcff'}>{title}</Text>{about && <Text size="xs" lines={1} color="muted">{about}</Text>}</Col>{end}</Row> }
export function HomeSection({ title, action, children, gap = 8 }) { return <Col w="fill" gap={gap}><Row w="fill" h={30} pad={[10, 0]} bg={BLUE}><Text size="md" color="#ffff00" upper grow>{title}</Text>{action && <Styled with={{ colors: { muted: '#ffffff' } }}>{action}</Styled>}</Row>{children}</Col> }
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
export function RecentPages({ pages, w }) {
  return <HomeSection title="Pages"><Col w="fill" gap={0}>{pages.slice(0, 9).map((p, i) => <Row key={p.id} w="fill" h={screen.narrow ? 44 : 40} gap={14} pad={[10, 0]} hover={{ bg: 'raised' }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Text size="lg" lines={1} color={INKS[i % 6]} grow>{p.title}</Text>{!screen.narrow && <Text size="sm" color="muted" lines={1} align="end" w={90}>{ago(p.opened_ms)}</Text>}<Text size="lg" color="#ffffff">{101 + i}</Text></Row>)}</Col></HomeSection>
}
// The four coloured keys of the remote control.
const Keys = () => <Row w="fill" gap={0}>{[['Styles', '#ff0000', '#ffffff', 'styles'], ['Chats', '#00d84f', '#000000', 'chat'], ['Settings', '#ffff00', '#000000', 'settings'], ['Questions', '#00e5ff', '#000000', 'questions']].map(([name, bg, color, to]) => <Row key={name} grow h={38} justify="center" bg={bg === '#ff0000' ? '#c80000' : bg} label={name} onPress={() => app.open(to)}><Text size={screen.narrow ? 'sm' : 'md'} color={color}>{name}</Text></Row>)}</Row>
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 12 : 40, w = Math.min(1040, screen.width - 2 * pad), name = useRecord('session', 'this')?.env_name ?? 'Vampi'
  return <Col w="fill" align="center" pad={[phone ? 14 : 28, pad, 48, pad]}><Col w={w} gap={phone ? 22 : 28}><Row w="fill" gap={16}><Text size="md">P100</Text><Text size="md" color="#00ff66" grow lines={1}>{name}</Text><Text size="md">{today()}</Text>{!phone && <Text size="md" color="#ffff00">{clock(now())}</Text>}</Row>
    <Row w="fill" gap={phone ? 14 : 28} pad={phone ? 14 : [24, 22]} bg={BLUE}>{!phone && <Blocks rows={MARK} size={11} color="#ff5a5a" />}<Text grow size={phone ? 40 : 'hero'} leading={0.92} color="#ffff00">What do you want to make?</Text></Row>
    {h.able ? <AskBox words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}<Rest h={h} w={w} /><Keys /></Col></Col>
}
