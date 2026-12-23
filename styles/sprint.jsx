// Made for speed: volt on near black, leaning condensed capitals, slashes.
import { Sidebar as Side, Rail as Thin, PhoneTabs as Feet } from 'screens/shell'
import { useHome, AskBox, SetUp, NowList, RecentChats, Start } from 'screens/home'
import { Button as Key } from 'kit/controls'
import { ago } from 'kit/words'

export const style = {
  title: 'Sprint', about: 'Lime on near black, leaning capitals and slashes', dark: true, tags: ['dark', 'sport', 'loud', 'bold'],
  colors: { bg: '#0b0c0a', surface: '#161812', raised: '#23271c', line: '#373d2c', text: '#f6f9ec', muted: '#a9b196', accent: '#cbf526', onAccent: '#0b0c0a', good: '#7fe0a0', warn: '#ffc34d', bad: '#ff8a78' },
  fonts: { body: 'condensed', title: 'condensed' }, sizes: { xs: 12, sm: 15, md: 17, lg: 22, xl: 30, title: 56, hero: 124 }, weights: { title: 800, label: 700 },
  radius: { control: 2, card: 2, pill: 2 }, control: { h: 40, touch: 48, pad: 20 }, card: { bg: 'surface', border: 'surface', pad: 18, shadow: null },
  chart: ['accent', '#f6f9ec', '#7a8f3a', '#5fd1ff', '#ff8a78', '#a9b196'],
}
const SIDE = { dark: false, colors: { bg: '#d4f53c', surface: '#caea3a', raised: '#c1df37', line: '#99b22d', text: '#11140a', muted: '#3c4615', accent: '#11140a', onAccent: '#d4f53c', good: '#1d6541', warn: '#7a4d08', bad: '#9c2418' } }
export function Sidebar(p) { return <Styled with={SIDE}><Col w={p.w} h="fill" gap={0} bg="bg" color="text"><Side {...p} /></Col></Styled> }
export function Rail(p) { return <Styled with={SIDE}><Col w={56} h="fill" gap={0} bg="bg" color="text"><Thin {...p} /></Col></Styled> }
export function PhoneTabs(p) { return <Styled with={SIDE}><Feet {...p} /></Styled> }
const slash = (x, y, w, h, lean = 0.36) => `M${x + h * lean} ${y}h${w}l${-h * lean} ${h}h${-w}z`
export function Button({ kind = 'plain', ...p }) { return <Key kind={kind} {...(kind === 'plain' && !p.off ? { bg: 'raised', border: 'raised', hover: { bg: 'accent', color: 'onAccent' } } : {})} {...p} /> }
export function SidebarRow({ icon, title, on, end, onPress, tone, label, about }) { return <Row w="fill" minH={30} gap={10} pad={[0, about ? 5 : 0]} hover={on ? undefined : { bg: 'surface' }} label={label ?? title} onPress={onPress}><Draw w={12} h={22}><Path d={slash(0, 0, 4, 22)} fill={on ? 'accent' : 'accent/0'} /></Draw>{icon && <Icon name={icon} size={16} color={on ? 'accent' : 'muted'} />}<Col grow gap={0}><Text lines={1} size="sm" italic={on} weight={on ? 700 : 500} color={on ? 'accent' : tone ?? 'text'}>{title}</Text>{about && <Text size="xs" lines={1} color="muted">{about}</Text>}</Col>{end}</Row> }
export function HomeSection({ title, action, children, gap = 14 }) { return <Col w="fill" gap={gap}><Row w="fill" gap={10}><Text size="lg" italic weight={800} upper>{title}</Text><Draw w={34} h={14}><Path d={slash(0, 0, 5, 14) + slash(10, 0, 5, 14) + slash(20, 0, 5, 14)} fill="accent" /></Draw><Space />{action}</Row>{children}</Col> }
export function RecentPages({ pages, w }) {
  const phone = screen.narrow
  return <HomeSection title="Pages"><Col w="fill" gap={6}>{pages.slice(0, 6).map((p, i) => { const h = i ? (phone ? 58 : 64) : phone ? 96 : 118; return <Stack key={p.id} w="fill" h={h} hover={{ opacity: 0.85 }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Draw w={w} h={h}><Path d={slash(0, 0, w - h * 0.36, h)} fill={i ? 'surface' : 'accent'} /></Draw><Row w={w} h={h} gap={phone ? 14 : 22} pad={[h * 0.36 + 12, 0]} color={i ? 'text' : 'onAccent'}><Text size={i ? 28 : phone ? 48 : 76} italic weight={800} leading={1} color={i ? 'accent' : 'onAccent'}>{i + 1}</Text><Text size={i ? 24 : phone ? 30 : 46} italic weight={700} upper lines={1} grow leading={1}>{p.title}</Text>{!phone && <Text size="sm" weight={600}>{ago(p.opened_ms)}</Text>}<Icon name={p.icon ?? 'file'} size={i ? 20 : 30} stroke={2} /></Row></Stack> })}</Col></HomeSection>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 16 : 40, w = Math.min(1080, screen.width - 2 * pad), W = screen.width
  return <Stack w="fill"><Draw w={W} h={phone ? 200 : 330}><Path d={[0, 1, 2].map(i => slash(W - (phone ? 60 : 190) + i * (phone ? 26 : 62), 0, phone ? 14 : 32, phone ? 200 : 330)).join('')} fill={{ from: 'accent', to: 'accent/0', angle: 180 }} /></Draw><Col w="fill" align="center" pad={[phone ? 28 : 46, pad, 64, pad]}><Col w={w} gap={phone ? 30 : 44}><Col w="fill" gap={phone ? 16 : 22}><Text size={phone ? 58 : 'hero'} italic weight={800} upper leading={0.86} track={-1}>{'What do you\nwant to make?'}</Text>{h.able ? <AskBox words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}</Col><Rest h={h} w={w} /></Col></Col></Stack>
}
