// A celestial atlas: midnight blue, cream type, hairline circles, and every page a round plate.
import { useHome, AskBox, SetUp, HomeSection, NowList, RecentChats, Start } from 'screens/home'
import { Button as Key, Input as Line } from 'kit/controls'

export const style = {
  title: 'Star atlas', about: 'Midnight blue, cream type and thin circles', dark: true, tags: ['dark', 'cold', 'science', 'elegant'],
  colors: { bg: '#0b1233', surface: '#111b45', raised: '#1c2859', line: '#3a4780', text: '#f3ebd6', muted: '#aab0d0', accent: '#eccb82', onAccent: '#141a3c', good: '#8fd0b0', warn: '#f0bb66', bad: '#ff9b8f' },
  fonts: { body: 'serif', title: 'didone' }, sizes: { xs: 12, sm: 14, md: 16, lg: 20, xl: 26, title: 40, hero: 68 }, weights: { title: 500, label: 500 },
  radius: { control: 99, card: 6, pill: 99 }, control: { h: 36, touch: 46, pad: 18 }, card: { bg: 'surface', border: 'line', pad: 18, shadow: null },
  chart: ['accent', '#8fb7ff', '#ff9b8f', '#8fd0b0', '#c7a6ff', '#f3ebd6'],
}
const STARS = Array.from({ length: 110 }, (_, i) => [(i * 0.6180339) % 1, (i * 0.7548776) % 1, i % 9 === 0])
const dots = (w, h, bright) => STARS.filter(s => s[2] === bright).map(([x, y]) => `M${Math.round(x * w)} ${Math.round(y * h)}h.01`).join('')
// Circles of altitude, lines of hours and one constellation.
const Chart = ({ w, h }) => {
  const x = screen.narrow ? w - 20 : w - 250, y = screen.narrow ? 60 : 190, at = (a, r) => [x + r * Math.cos(a * Math.PI / 180), y + r * Math.sin(a * Math.PI / 180)].map(n => Math.round(n)).join(' ')
  return <Draw w={w} h={h}><Path d={dots(w, h, false)} stroke="text/50" strokeW={1.6} /><Path d={dots(w, h, true)} stroke="text" strokeW={3} />{[70, 130, 190, 250, 310].map(r => <Circle key={r} cx={x} cy={y} r={r} stroke={r === 190 ? 'accent/70' : 'line'} strokeW={r === 190 ? 1.4 : 1} />)}<Path d={Array.from({ length: 24 }, (_, i) => `M${at(i * 15, 70)}L${at(i * 15, 310)}`).join('')} stroke="line/60" strokeW={1} /><Path d={Array.from({ length: 120 }, (_, i) => `M${at(i * 3, 190)}L${at(i * 3, i % 5 ? 194 : 200)}`).join('')} stroke="accent/80" strokeW={1} /><Path d={`M${at(200, 160)}L${at(225, 110)}L${at(260, 150)}L${at(300, 95)}L${at(330, 170)}`} stroke="text" strokeW={1.2} dash={[1, 5]} /><Path d={[[200, 160], [225, 110], [260, 150], [300, 95], [330, 170]].map(p => `M${at(...p)}h.01`).join('')} stroke="accent" strokeW={7} /></Draw>
}
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
export function Button({ kind = 'plain', ...p }) { return <Key kind={kind} {...(kind === 'plain' && !p.off ? { bg: undefined, border: 'accent/70' } : {})} {...p} /> }
// A small picture of a page, or its sign until that is there.
const Shot = ({ p, w, h, ...rest }) => <Preview page={p.path} w={w} h={h} view={screen.narrow ? [390, Math.round(390 * h / w)] : [960, Math.round(960 * h / w)]} label={p.title} {...rest}><Stack w={w} h={h} bg="raised" align="center" justify="center"><Icon name={p.icon ?? 'file'} size={Math.min(34, Math.round(h * 0.34))} color="muted" stroke={1.4} /></Stack></Preview>
export function RecentPages({ pages, w }) {
  const cols = w > 620 ? 3 : 2, d = Math.min(168, Math.floor((w - 20 * (cols - 1)) / cols) - 14)
  return <HomeSection title="Pages"><Grid w="fill" cols={cols} gap={[20, 28]}>{pages.slice(0, 6).map(p => <Col key={p.id} w="fill" align="center" gap={12} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Stack w={d + 12} h={d + 12} radius={d} border="line" align="center" justify="center" hover={{ border: 'accent' }}><Shot p={p} w={d} h={d} radius={d / 2} border="accent" borderW={1.4} /></Stack><Text font="title" size="lg" italic lines={1}>{p.title}</Text></Col>)}</Grid></HomeSection>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 18 : 48, w = Math.min(1080, screen.width - 2 * pad)
  return <Stack w="fill"><Chart w={screen.width} h={phone ? 420 : 560} /><Col w="fill" align="center" pad={[phone ? 72 : 84, pad, 64, pad]}><Col w={w} gap={phone ? 34 : 60}><Col w={phone ? 'fill' : Math.min(600, w * 0.6)} gap={20}><Text size={phone ? 38 : 'hero'} font="title" weight={500} leading={1.04}>What do you want to make?</Text>{h.able ? <AskBox words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}</Col><Rest h={h} w={w} /></Col></Col></Stack>
}
