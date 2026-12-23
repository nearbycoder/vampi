// The person's day is the way around: a band of sky from midnight to midnight, and everything stands at the hour it was last used.
import { useHome, SetUp } from 'screens/home'
import { usePlaces, useCommands } from 'screens/shell'
import { PageBar, PageMenu } from 'screens/page-bar'
import { EnvironmentMenu } from 'screens/environments'
import { OfflineBar } from 'screens/offline'
import { PageTrouble } from 'screens/notices'
import { TryBar } from 'screens/styles'
import { Question } from 'screens/questions'
import { clock, count, date, daysAgo } from 'kit/words'
import Chat from 'screens/chat'

export const style = {
  title: 'Timeline', about: 'A band of sky for the day, everything at its hour', dark: false,
  colors: { bg: '#f8f9fd', surface: '#ffffff', raised: '#e8ecf7', line: '#d0d7ea', text: '#161f45', muted: '#535d86', accent: '#2b3f8f', onAccent: '#ffffff', good: '#23704a', warn: '#8c5200', bad: '#b3282d' },
  fonts: { body: 'grotesk', title: 'didone' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 25, title: 38, hero: 72 }, weights: { title: 500, label: 500 },
  radius: { control: 8, card: 10, pill: 99 }, control: { h: 36, touch: 46, pad: 15 }, card: { bg: 'surface', border: 'line', pad: 18, shadow: null },
  shadow: { card: null, pop: { y: 14, blur: 44, color: '#161f4540' } }, chart: ['accent', '#cf7a3c', '#4d8fc4', '#5f9b6a', '#8a5fae', '#535d86'], motion: 'smooth',
}
// The frame's own words grow with the size of text a person chose.
const up = n => Math.round(n * 2 * useStyle().sizes.md / style.sizes.md) / 2
const PLACES = [['home', 'home', 'Home'], ['chat', 'chat', 'Chats'], ['library', 'grid', 'Library'], ['styles', 'palette', 'Styles'], ['settings', 'settings', 'Settings']]
const HOUR = 36e5, SUN = '#d9702f', DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const SKY = [[0, '#18224f'], [5, '#3b4c8f'], [7, '#efb295'], [9, '#bfdcf3'], [13, '#d8ecfb'], [17, '#c6def3'], [19, '#f0ac83'], [21, '#56589c'], [24, '#18224f']]
const hourOf = ms => { const d = new Date(ms); return d.getHours() + d.getMinutes() / 60 }, dawn = ms => { const d = new Date(ms); return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() }
const dayName = ms => { const n = daysAgo(ms); return n < 1 ? 'Today' : n === 1 ? 'Yesterday' : n < 7 ? DAYS[new Date(ms).getDay()] : date(ms) }
// The colour over the hour, between the two it lies between.
function sky(ms) { const h = hourOf(ms), i = SKY.findIndex(s => s[0] > h), [a, from] = SKY[i - 1], [b, to] = SKY[i], k = (h - a) / (b - a), part = (c, n) => parseInt(c.slice(n, n + 2), 16); return '#' + [1, 3, 5].map(n => Math.round(part(from, n) + (part(to, n) - part(from, n)) * k).toString(16).padStart(2, '0')).join('') }

// Pages and chats as moments, the last one first. The page that is open is always now.
function useMoments(frame, at) {
  const p = usePlaces(), open = frame?.at
  const pages = p.pages.map(x => ({ id: x.id, icon: x.icon ?? 'file', title: x.title, about: x.about, bad: x.broken, t: x.id === open ? at : x.opened_ms || 0, on: x.id === open, go: () => (frame ? frame.go(x.id) : app.open(x.id)) })), place = PLACES.find(x => x[0] === open)
  if (open && !pages.some(x => x.on)) pages.push({ id: open, icon: place?.[1] ?? 'file', title: frame.title, t: at, on: true, go: () => {} })
  const chats = p.chats.map(c => ({ id: c.id, chat: true, icon: c.waits ? 'help' : 'chat', title: c.title || 'New chat', about: c.waits ? 'Needs you' : c.status === 'running' ? c.activity || 'Working' : c.unread ? 'A new answer' : '', hot: c.waits, busy: c.status === 'running' && !c.waits, t: c.at_ms || 0, go: () => (frame ? frame.openChat(c.id) : app.open('chat', { chat: c.id })) })), last = (a, b) => b.t - a.t
  return { ...p, pages: pages.sort(last), chats: chats.sort(last), all: [...pages, ...chats].sort(last) }
}

const Chip = ({ m, w, ...rest }) => <Row w={w} h={32} gap={8} pad={[10, 0]} radius={8} bg={m.on ? 'accent' : m.hot ? '#ffe3b8' : 'surface'} hover={{ bg: m.on ? 'accent' : 'raised' }} shadow={{ y: 1, blur: 3, color: '#161f4533' }} label={`${m.title}, ${m.on ? 'now' : clock(m.t)}`} tip={m.title} onPress={m.go} {...rest}>{m.busy ? <Spinner size={13} color="accent" /> : <Icon name={m.icon} size={14} color={m.on ? 'onAccent' : m.bad ? 'bad' : m.hot ? 'warn' : m.chat ? SUN : 'accent'} />}<Text size="sm" weight={500} lines={1} grow color={m.on ? 'onAccent' : 'text'}>{m.title}</Text></Row>
const Knob = ({ icon, label, on, onPress }) => { const n = screen.narrow ? 44 : 32; return <Stack w={n} h={n} radius={8} align="center" justify="center" bg={on ? 'raised' : undefined} hover={{ bg: 'raised' }} label={label} tip={label} onPress={onPress}><Icon name={icon} size={17} color={on ? 'accent' : 'text'} /></Stack> }
function Env({ frame }) { const here = useRecord('session', 'this'); return <Stack w="hug"><Row h={screen.narrow ? 44 : 32} gap={8} pad={[10, 0]} radius={8} hover={{ bg: 'raised' }} label={`${here?.env_name ?? 'Vampi'}: environments`} onPress={() => frame.setOver(frame.over === 'environments' ? '' : 'environments')}><Logo size={16} /><Text size={up(14)} weight={600} lines={1}>{here?.env_name ?? 'Vampi'}</Text>{here && here.link !== 'online' && <Dot tone="warn" size={8} />}</Row>{frame.over === 'environments' && <EnvironmentMenu onClose={() => frame.setOver('')} />}</Stack> }
const Title = ({ frame, size }) => <Stack w="hug"><Row h={screen.narrow ? 44 : 34} gap={8} pad={[10, 0]} radius={8} hover={{ bg: 'raised' }} label={`${frame.title}: page menu`} onPress={() => frame.setMenu(frame.menu ? '' : 'main')}><Text font="didone" size={size} weight={500} lines={1}>{frame.title}</Text><Icon name="chevron-down" size={14} color="muted" /></Row>{frame.menu && <PageMenu frame={frame} />}</Stack>

// The band: an hour is as wide as PX, now stands at `nx`. Pull it to see earlier hours.
const PX = 58, BAND = 84
function Band({ frame, at, w, nx }) {
  const { pages, chats, asks } = useMoments(frame, at), [back, setBack] = useState(0), [held, setHeld] = useState(null), { words, setWords, send } = useHome()
  const X = t => nx - (at - t) / HOUR * PX + back, first = dawn(at - (nx + back) / PX * HOUR), days = Math.ceil((dawn(at) - first) / 864e5) + 2, hours = [], lay = (list, wide) => { let edge = 1e9; return list.map(m => { const x = Math.min(X(m.t) - wide, edge - wide - 5); edge = x; return { m, x } }).filter(o => o.x > (back ? -wide : 104) && o.x < w) }
  for (let k = 0; k < days; k++) for (let h = 0; h < 24; h++) { const t = first + k * 864e5 + h * HOUR, x = X(t); if (x > -30 && x < w) hours.push({ t, x, h }) }
  const over = lay(pages, 138), low = lay(chats, 164), left = pages.length + chats.length - over.length - low.length
  return (
    <Stack w={w} h={BAND + 26} clip bg="surface" onWheel={e => setBack(b => Math.max(0, b - e.dx - e.dy))}>
      {Array.from({ length: days }, (_, k) => SKY.slice(0, -1).map(([h, from], i) => { const x = X(first + k * 864e5 + h * HOUR), wide = (SKY[i + 1][0] - h) * PX; return x + wide < 0 || x > w ? null : <Col key={`${k}-${h}`} x={x} y={0} w={wide + 1} h={BAND} bg={{ from, to: SKY[i + 1][1], angle: 90 }} /> }))}
      <Draw x={0} y={0} w={w} h={BAND + 26}>
        {hours.map(o => <Fragment key={o.t}><Line x1={o.x} y1={BAND} x2={o.x} y2={BAND + (o.h % 6 ? 5 : 9)} stroke="muted" />{o.h % 2 === 0 && o.x < w - up(42) && <Label x={o.x + 5} y={BAND + 18} size="xs" font="grotesk" weight={o.h ? 400 : 600} color={o.h ? 'muted' : 'text'}>{o.h ? `${o.h}:00` : dayName(o.t)}</Label>}</Fragment>)}
        {[...chats, ...pages].map(m => <Circle key={m.id} cx={X(m.t)} cy={BAND + 1} r={3.5} fill={m.chat ? SUN : 'accent'} />)}
      </Draw>
      <Stack x={0} y={0} w={w} h={BAND + 26} cursor="grab" label="Pull the day along" onDrag={e => { if (e.phase === 'start') { setHeld(back); return } setBack(Math.max(0, (held ?? back) + e.dx)); if (e.phase === 'end') setHeld(null) }} />
      {X(at) < w && <><Col x={X(at)} y={0} w={w - X(at) + 1} h={BAND} bg="#ffffffb8" /><Col x={X(at) - 1} y={0} w={2} h={BAND + 26} bg={SUN} /></>}
      {over.map(o => <Chip key={o.m.id} m={o.m} x={o.x} y={7} w={138} />)}{low.map(o => <Chip key={o.m.id} m={o.m} x={o.x} y={45} w={164} />)}
      {back > 0 ? <Row x={w - 96} y={BAND - 39} w={84} h={32} radius={8} justify="center" bg="accent" label="Back to now" onPress={() => setBack(0)}><Text size="sm" weight={600} color="onAccent">Now</Text></Row> : <>
        <Row x={nx + 14} y={7} w={w - nx - 26} h={32} gap={4} pad={[0, 2, 0, 12]} radius={8} bg="surface" border="line"><Entry grow lines={1} size={13} pad={0} label="Ask for something new" placeholder="What is next?" value={words} onChange={setWords} onEnter={send} /><Stack w={28} h={28} align="center" justify="center" radius={6} hover={{ bg: 'raised' }} label="Ask" onPress={send}><Icon name="arrow-right" size={15} color="accent" /></Stack></Row>
        {asks > 0 ? <Row x={nx + 14} y={45} w={w - nx - 26} h={32} gap={8} pad={[12, 0]} radius={8} bg="accent" label="Open questions" onPress={() => frame.go('questions')}><Icon name="help" size={15} color="onAccent" /><Text size="sm" weight={600} color="onAccent" lines={1}>{asks === 1 ? 'One question waits' : `${asks} questions wait`}</Text></Row> : <Row x={nx + 14} y={45} w={w - nx - 26} h={32} pad={[12, 0]}><Text size="sm" color="text">Nothing waits for you</Text></Row>}
      </>}
      {left > 0 && !back && <Col x={10} y={7} w={84} h={70} gap={2} pad={[10, 0]} justify="center" radius={8} bg="surface" hover={{ bg: 'raised' }} label={`Earlier, ${left} more`} onPress={() => frame.setBrowse(true)}><Text size="sm" weight={600}>Earlier</Text><Text size="xs" color="muted">{`${left} more`}</Text></Col>}
    </Stack>
  )
}

export function WideFrame({ frame }) {
  const W = screen.width, H = screen.height, at = useNow(20000), { pages, busy } = useMoments(frame, at), top = 44 + BAND + 27, dock = frame.docked ? Math.min(400, W * 0.38) : 0, high = frame.room(H - top), step = n => { const i = pages.findIndex(p => p.on), to = pages[i + n] ?? pages[n > 0 ? 0 : pages.length - 1]; if (to && !to.on) to.go() }
  useCommands(frame, [{ id: 'left', title: 'Earlier', icon: 'arrow-left', keys: 'mod+left', also: 'before past page', run: () => step(1) }, { id: 'right', title: 'Later', icon: 'arrow-right', keys: 'mod+right', also: 'next page', run: () => step(-1) }, { id: 'side', title: frame.browse ? 'Back to the page' : 'All days', icon: 'calendar', keys: 'mod+b', also: 'overview history', run: () => frame.setBrowse(!frame.browse) }]); useKey('escape', () => frame.browse && frame.setBrowse(false))
  const head = (
    <Row w="fill" h={44} gap={2} pad={[8, 0]} bg="surface">
      <Env frame={frame} /><Row gap={2} pad={[6, 0]}>{PLACES.map(([id, icon, title]) => <Knob key={id} icon={icon} label={title} on={frame.at === id && !frame.browse} onPress={() => frame.go(id, {})} />)}<Knob icon="calendar" label="All days" on={frame.browse} onPress={() => frame.setBrowse(!frame.browse)} /></Row>
      <Row grow justify="center"><Title frame={frame} size={20} /></Row>
      {busy && <Row pad={[8, 0]}><Spinner size={15} color="accent" /></Row>}<Knob icon="search" label="Search" onPress={() => frame.setOver('search')} /><Knob icon="edit" label="Change this page" on={frame.bar} onPress={() => { frame.setBrowse(false); frame.setBar(!frame.bar) }} />{frame.at !== 'chat' && <Knob icon="chat" label={frame.docked ? 'Hide the chat' : 'Chat beside the page'} on={frame.docked} onPress={frame.toggleChat} />}<Knob icon="undo" label="Undo the last change" onPress={() => app.do('undo')} /><Knob icon="plus" label="New chat" onPress={frame.newChat} />
      <Row w={64} justify="end" pad={[6, 0]}><Text font="didone" size={19} weight={500}>{clock(at)}</Text></Row>
    </Row>
  )
  return (
    <Col w="fill" h="fill" gap={0} bg="bg">
      {head}
      {frame.browse ? <Days frame={frame} at={at} /> : <>
        <Band frame={frame} at={at} w={W} nx={W - Math.min(300, Math.round(W * 0.27))} /><Col w="fill" h={1} bg="line" />
        <Row w="fill" h="fill" gap={0} align="stretch">
          <Col grow h="fill" gap={0}><OfflineBar /><PageTrouble page={frame.at} /><Outlet w={W - dock} h={high} /><TryBar />{frame.bar && <Col w="fill" pad={[0, 14, 14, 14]}><PageBar frame={frame} onClose={() => frame.setBar(false)} /></Col>}</Col>
          {dock > 0 && <Col w={dock} h="fill" bg="surface" border="line" borders="l" enter="slide"><Chat docked chat={frame.chat} about={{ id: frame.at, title: frame.title }} onClose={() => frame.setDock(false)} /></Col>}
        </Row></>}
    </Col>
  )
}

const byDay = all => { const days = []; all.filter(m => m.t).forEach(m => { const d = dawn(m.t), last = days[days.length - 1]; if (last?.d === d) last.list.push(m); else days.push({ d, list: [m] }) }); return days }

// Every day that something was used, one under the other, each with its own sky.
function Days({ frame, at }) {
  const { all } = useMoments(frame, at), W = screen.width, side = 150, w = W - side - 28, never = all.filter(m => !m.t), wide = 158
  return (
    <Scroll w="fill" h="fill" gap={10} pad={[0, 28, 40, 0]}>
      <Row w="fill" h={30} gap={0}><Space w={side} /><Draw w={w} h={30}>{[0, 3, 6, 9, 12, 15, 18, 21].map(h => <Label key={h} x={h / 24 * w + 1} y={21} size="xs" font="grotesk" color="muted">{`${h}:00`}</Label>)}</Draw></Row>
      {byDay(all).slice(0, 21).map(({ d, list }) => {
        const ends = [], spots = list.slice(0, 16).reverse().map(m => { const x = Math.min(w - wide - 6, hourOf(m.t) / 24 * w), k = ends.findIndex(e => e < x), lane = k < 0 ? ends.length : k; ends[lane] = x + wide + 5; return { m, x, lane } }), h = Math.max(58, ends.length * 37 + 9)
        return (
          <Row key={d} w="fill" gap={0} align="start">
            <Col w={side} pad={[6, 0, 0, 20]} gap={0}><Text font="didone" size={22} weight={500} lines={1}>{dayName(d)}</Text><Text size="sm" color="muted">{dayName(d) === date(d) ? count(list.length, 'thing') : date(d)}</Text></Col>
            <Stack w={w} h={h} radius={10} clip>
              {SKY.slice(0, -1).map(([a, from], i) => <Col key={a} x={a / 24 * w} y={0} w={(SKY[i + 1][0] - a) / 24 * w + 1} h={h} bg={{ from, to: SKY[i + 1][1], angle: 90 }} />)}
              {d === dawn(at) && <><Col x={hourOf(at) / 24 * w} y={0} w={w} h={h} bg="#ffffffb8" /><Col x={hourOf(at) / 24 * w - 1} y={0} w={2} h={h} bg={SUN} /></>}
              {spots.map(o => <Chip key={o.m.id} m={o.m.on ? { ...o.m, go: () => frame.setBrowse(false) } : o.m} x={o.x} y={7 + o.lane * 37} w={wide} />)}
            </Stack>
          </Row>
        )
      })}
      {never.length > 0 && <Row w="fill" gap={0} align="start"><Col w={side} pad={[6, 0, 0, 20]}><Text font="didone" size={22} weight={500}>Not yet used</Text></Col><Row w={w} wrap gap={6}>{never.slice(0, 30).map(m => <Chip key={m.id} m={m} w={wide} />)}</Row></Row>}
    </Scroll>
  )
}

// On a phone the band lies at the foot with the last things used; pressed, the days stand upright and run back from now.
export function PhoneFrame({ frame }) {
  const W = screen.width, H = screen.height, at = useNow(20000), { all, asks, waits } = useMoments(frame, at), foot = 72, high = frame.room(H - 52 - foot), last = all.filter(m => !m.on && m.t).slice(0, Math.max(2, Math.floor((W - 206) / 48))).reverse(), from = last[0]?.t ?? at - HOUR
  return (
    <Col w="fill" h="fill" gap={0} bg="surface">
      <Row w="fill" h={52} gap={0} pad={[4, 0]}>{frame.browse ? <Env frame={frame} /> : <Title frame={frame} size={21} />}<Space />{frame.browse ? <Knob icon="undo" label="Undo the last change" onPress={() => app.do('undo')} /> : <Knob icon="edit" label="Change this page" on={frame.bar} onPress={() => frame.setBar(!frame.bar)} />}<Knob icon="search" label="Search" onPress={() => frame.setOver('search')} /></Row>
      {frame.browse ? <Upright frame={frame} at={at} all={all} asks={asks} waits={waits} /> : <><OfflineBar /><PageTrouble page={frame.at} /><Outlet w={W} h={high} /><TryBar /></>}
      {frame.bar && !frame.browse ? <PageBar frame={frame} onClose={() => frame.setBar(false)} /> : (
        <Stack w="fill" h={foot} clip>
          <Col x={0} y={0} w={W - 62} h={foot} bg={{ from: sky(from), to: sky(at), angle: 90 }} /><Col x={W - 62} y={0} w={62} h={foot} bg="surface" /><Col x={W - 63} y={0} w={2} h={foot} bg={SUN} />
          <Row x={8} y={0} w={W - 74} h={foot} gap={4}>
            <Row h={46} w={98} gap={7} justify="center" radius={10} bg={frame.browse ? 'accent' : 'surface'} label={frame.browse ? 'Back to the page' : 'Pages and all days'} onPress={() => frame.setBrowse(!frame.browse)}><Icon name={frame.browse ? 'close' : asks ? 'help' : 'calendar'} size={17} color={frame.browse ? 'onAccent' : asks ? 'warn' : 'accent'} /><Text size={up(14)} weight={600} color={frame.browse ? 'onAccent' : 'text'}>{frame.browse ? 'Close' : 'Days'}</Text></Row><Space />
            {last.map(m => <Stack key={m.id} w={44} h={46} radius={10} align="center" justify="center" bg={m.hot ? '#ffe3b8' : 'surface'} label={`${m.title}, ${clock(m.t)}`} onPress={m.go}>{m.busy ? <Spinner size={17} color="accent" /> : <Icon name={m.icon} size={18} color={m.hot ? 'warn' : m.chat ? SUN : 'accent'} />}</Stack>)}
          </Row>
          <Stack x={W - 61} y={0} w={61} h={foot} align="center" justify="center" label="New chat" onPress={frame.newChat}><Icon name="plus" size={22} color="accent" /></Stack>
        </Stack>
      )}
    </Col>
  )
}

function Upright({ frame, at, all, asks, waits }) {
  const days = byDay(all)
  return (
    <Scroll w="fill" h="fill" gap={0} pad={[4, 0, 24, 0]}>
      <Row w="fill" gap={0} pad={[6, 0, 10, 6]}>{PLACES.map(([id, icon, title]) => <Col key={id} grow h={60} gap={5} align="center" justify="center" radius={10} bg={frame.at === id ? 'raised' : undefined} label={title} onPress={() => frame.go(id, {})}><Icon name={icon} size={20} color={id === 'chat' && waits ? 'warn' : 'accent'} /><Text size="xs" weight={500}>{title}</Text></Col>)}</Row>
      {asks > 0 && <Row w="fill" h={50} gap={12} pad={[16, 0]} bg="accent" label="Open questions" onPress={() => frame.go('questions')}><Icon name="help" size={19} color="onAccent" /><Text size={up(16)} weight={600} color="onAccent">{asks === 1 ? 'One question waits' : `${asks} questions wait`}</Text></Row>}
      {days.map(({ d, list }) => <Fragment key={d}>
        <Row w="fill" h={44} gap={0}><Col w={62} h={44} bg={sky(list[0].t)} /><Row grow pad={[14, 0]} align="center" gap={10}><Text font="didone" size={21} weight={500}>{dayName(d)}</Text>{dayName(d) !== date(d) && <Text size="sm" color="muted">{date(d)}</Text>}</Row></Row>
        {list.slice(0, 12).map((m, i) => <Row key={m.id} w="fill" h={54} gap={0} label={m.title} onPress={m.on ? () => frame.setBrowse(false) : m.go}><Stack w={62} h={54} align="center" justify="center" bg={{ from: sky(m.t), to: sky(list[i + 1]?.t ?? m.t), angle: 180 }}><Row w="hug" h={24} pad={[6, 0]} radius={6} bg={m.on ? 'accent' : 'surface'}><Text size="xs" weight={600} color={m.on ? 'onAccent' : 'text'}>{m.on ? 'Now' : clock(m.t)}</Text></Row></Stack><Row grow h={54} gap={12} pad={[14, 0]} border="line" borders="b"><Icon name={m.icon} size={18} color={m.hot ? 'warn' : m.bad ? 'bad' : m.chat ? SUN : 'accent'} /><Col grow gap={0}><Text size={up(16)} weight={500} lines={1}>{m.title}</Text>{m.chat && m.about ? <Text size="sm" color={m.hot ? 'warn' : 'muted'} lines={1}>{m.about}</Text> : null}</Col></Row></Row>)}
      </Fragment>)}
      {all.filter(m => !m.t).slice(0, 20).map(m => <Row key={m.id} w="fill" h={52} gap={12} pad={[20, 0]} label={m.title} onPress={m.go}><Icon name={m.icon} size={18} color="accent" /><Text size={up(16)} grow lines={1}>{m.title}</Text><Text size="sm" color="muted">Not yet used</Text></Row>)}
    </Scroll>
  )
}

// Home is today run backwards: now is at the top with room to ask, pages stand left of the hours and chats right of them.
export function Home() {
  const { working, asks, trouble, agents, able, words, setWords, send } = useHome(), at = useNow(20000), { all } = useMoments(null, at), phone = screen.width < 720, W = Math.min(1040, screen.width - (phone ? 0 : 56)), mid = phone ? 62 : 84, half = phone ? W - mid : (W - mid) / 2
  const card = m => <Row w="fill" minH={56} gap={13} pad={[14, 8]} radius={10} bg={phone ? undefined : 'surface'} border={phone ? undefined : 'line'} hover={{ bg: 'raised' }} label={m.title} onPress={m.go}>{m.busy ? <Spinner size={18} color="accent" /> : <Icon name={m.icon} size={19} color={m.hot ? 'warn' : m.bad ? 'bad' : m.chat ? SUN : 'accent'} />}<Col grow gap={1}><Text weight={600} lines={1}>{m.title}</Text>{m.about && <Text size="sm" color={m.hot ? 'warn' : 'muted'} lines={1}>{m.about}</Text>}</Col></Row>
  const list = all.filter(m => m.t).slice(0, 18)
  const face = <Row gap={18} align="end"><Text font="didone" size={phone ? 58 : 76} weight={400} leading={1}>{clock(at)}</Text><Col w="hug" gap={2} pad={[0, 0, phone ? 6 : 9, 0]}><Text font="didone" size={phone ? 19 : 23}>{DAYS[new Date(at).getDay()]}</Text><Text color="muted" size="sm">{`${date(at)}${working.length ? `, ${count(working.length, 'chat')} at work` : ''}`}</Text></Col></Row>
  const ask = able ? <Row w="fill" minH={56} gap={8} pad={[8, 8, 8, 18]} radius={10} bg="surface" border="accent" align={words.length > 60 ? 'end' : 'center'}><Entry grow lines={words.length > 60 ? 3 : 1} pad={[8, 0]} size={17} focus={!phone} label="Ask for anything" placeholder="What do you want to make?" value={words} onChange={setWords} onEnter={send} /><Button kind="primary" onPress={send}>Ask</Button></Row> : <SetUp agents={agents} />
  return (
    <Col w="fill" align="center" pad={[phone ? 20 : 34, 0, 48, 0]}><Col w={W} gap={0}>
      <Col w="fill" gap={18} pad={phone ? [0, 16, 22, 16] : [0, 0, 26, 0]}>
        {phone ? <>{face}{ask}</> : <Row w="fill" gap={40}>{face}<Col grow>{ask}</Col></Row>}
        {asks[0] && <Col w="fill" gap={12} pad={18} radius={10} bg="#fff1d9"><Question ask={asks[0]} />{asks.length > 1 && <Button size="sm" kind="quiet" onPress={() => app.open('questions')}>{`All ${asks.length} questions`}</Button>}</Col>}
        {trouble.map(t => <Row key={t.id} w="fill" minH={44} gap={12} pad={[14, 6]} radius={10} border="bad" label={t.title} onPress={() => app.open('settings', { section: 'automations', item: t.id })}><Icon name="alert" size={18} color="bad" /><Text weight={500} grow lines={1}>{t.title}</Text><Text size="sm" color="bad" lines={1}>Failed</Text></Row>)}
      </Col>
      {!phone && list.length > 0 && <Row w="fill" h={34} gap={0}><Row w={half} justify="end" pad={[14, 0]}><Text color="muted" size="sm">Pages</Text></Row><Col w={mid} h={34} radius={[10, 10, 0, 0]} bg={sky(at)} /><Space w={14} /><Text color="muted" size="sm">Chats</Text></Row>}
      {list.map((m, i) => {
        const day = i > 0 && dawn(list[i - 1].t) !== dawn(m.t), next = list[i + 1], h = 68 + (day ? 40 : 0)
        const hours = <Stack w={mid} h={h} align="center" justify="end" pad={[0, 0, 20, 0]} bg={{ from: sky(m.t), to: sky(next?.t ?? m.t), angle: 180 }}><Row w="hug" h={26} pad={[8, 0]} radius={6} bg="surface"><Text size="sm" weight={600}>{clock(m.t)}</Text></Row></Stack>
        const side = <Col w={half} h={h} justify="end" pad={phone ? [0, 0, 6, 0] : [0, 14, 6, 14]}>{card(m)}</Col>, name = day && <Row x={phone ? mid + 14 : 14} y={8} w="hug" h={30}><Text font="didone" size={21} weight={500}>{dayName(m.t)}</Text></Row>
        return <Stack key={m.id} w="fill" h={h}><Row w="fill" h={h} gap={0}>{phone || m.chat ? <>{!phone && <Space w={half} />}{hours}{side}</> : <>{side}{hours}<Space w={half} /></>}</Row>{name}</Stack>
      })}
      {!list.length && <Row pad={16}><Text color="muted">What you use stands here at its hour.</Text></Row>}
      <Row w="fill" justify="center" pad={[22, 0, 0, 0]} gap={8}><Button icon="grid" onPress={() => app.open('library')}>Library</Button><Button icon="chat" kind="quiet" onPress={() => app.open('chat', {})}>All chats</Button></Row>
    </Col></Col>
  )
}
