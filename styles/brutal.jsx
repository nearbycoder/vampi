// A raw grid. Every thing stands in a cell, every cell has a line, and names are as large as their cell allows.
import { useHome, SetUp, Start } from 'screens/home'
import { usePlaces, useCommands } from 'screens/shell'
import { PageBar, PageMenu } from 'screens/page-bar'
import { EnvironmentMenu } from 'screens/environments'
import { OfflineBar } from 'screens/offline'
import { PageTrouble } from 'screens/notices'
import { TryBar } from 'screens/styles'
import { Question } from 'screens/questions'
import { ago, clock } from 'kit/words'
import Chat from 'screens/chat'

export const style = {
  title: 'Raw grid', about: 'Cells, thick lines and very large words', dark: false,
  colors: { bg: '#e9e9e2', surface: '#ffffff', raised: '#d7ff3e', line: '#000000', text: '#000000', muted: '#3d3d38', accent: '#1414ff', onAccent: '#ffffff', good: '#006b2d', warn: '#7a4a00', bad: '#c40000' },
  fonts: { body: 'grotesk', title: 'black' }, sizes: { xs: 12, sm: 14, md: 15, lg: 18, xl: 26, title: 54, hero: 110 }, weights: { title: 700, label: 700 },
  radius: { control: 0, card: 0, pill: 0 }, control: { h: 38, touch: 48, pad: 14 }, line: 2, card: { bg: 'surface', border: 'line', pad: 16, shadow: null },
  shadow: { card: null, pop: { x: 10, y: 10, blur: 0, color: '#000000' } }, chart: ['#1414ff', '#000000', '#c40000', '#006b2d', '#8a8a80', '#b36b00'], motion: 'none',
}
// The frame's own words grow with the size of text a person chose.
const up = n => Math.round(n * 2 * useStyle().sizes.md / style.sizes.md) / 2
const L = 2, two = n => String(n).padStart(2, '0')
// As large as fits: a letter of this face is about 0.66 of its size wide.
const fit = (words, w, most) => Math.max(18, Math.min(most, Math.floor(w / Math.max(1, words.length * (screen.narrow ? 0.8 : 0.69)))))

function Cell({ n, title, on, end, h = 40, grow, w, onPress, size = 14, tone }) {
  return (
    <Row w={w} grow={grow} h={h} gap={10} pad={[12, 0]} border="line" borderW={L} borders="tr" bg={on ? 'text' : tone} color={on ? 'bg' : 'text'} hover={on ? undefined : { bg: 'raised' }} label={title} onPress={onPress}>
      {n && <Text size="xs" mono weight={700}>{n}</Text>}<Text size={size} weight={700} lines={1} grow>{title}</Text>{end}
    </Row>
  )
}

export function WideFrame({ frame }) {
  useCommands(frame, [{ id: 'side', title: `${frame.slim ? 'Show' : 'Hide'} the index` }])
  const { pages, asks, waits, busy } = usePlaces(), here = useRecord('session', 'this'), at = useNow(20000), W = screen.width, side = frame.slim ? 0 : 250, dock = frame.docked ? Math.min(400, W * 0.42) : 0, small = W < 1100
  const name = frame.title.toUpperCase(), head = 112
  return (
    <Col w="fill" h="fill" gap={0}>
      <Row w="fill" h={head} gap={0} align="stretch">
        <Stack w={side || 180}>
          <Col w="fill" h={head} justify="between" pad={14} bg="accent" color="onAccent" border="line" borderW={L} borders="r" label={`${here?.env_name ?? 'Vampi'}: environments`} onPress={() => frame.setOver(frame.over === 'environments' ? '' : 'environments')}><Row w="fill"><Logo size={26} color="onAccent" /><Space /><Text mono size={up(13)} weight={700}>{clock(at)}</Text></Row><Text weight={700} size={up(16)} lines={1}>{`${here?.env_name ?? 'Vampi'}${here && here.link !== 'online' ? ` / ${here.link}` : ''}`}</Text></Col>
          {frame.over === 'environments' && <EnvironmentMenu onClose={() => frame.setOver('')} />}
        </Stack>
        <Stack grow h={head} clip={!frame.menu}>
          <Row w="fill" h={head} pad={[18, 0]} label={`${frame.title}: page menu`} hover={{ bg: 'raised' }} onPress={() => frame.setMenu(frame.menu ? '' : 'main')}><Text font="black" size={fit(name, W - (side || 180) - (small ? 200 : 300), 104)} leading={1} track={-2} lines={1}>{name}</Text></Row>
          {frame.menu && <PageMenu frame={frame} />}
        </Stack>
        <Col w={small ? 140 : 210} h={head} gap={0} border="line" borderW={L} borders="l">
          <Row w="fill" grow gap={8} pad={[12, 0]} bg={frame.bar ? 'text' : 'raised'} color={frame.bar ? 'bg' : 'text'} label="Change this page" onPress={() => frame.setBar(!frame.bar)}><Text weight={700} grow>Change</Text><Icon name="edit" size={17} stroke={2.2} /></Row>
          <Row w="fill" grow gap={8} pad={[12, 0]} border="line" borderW={L} borders="t" bg={frame.docked ? 'text' : undefined} color={frame.docked ? 'bg' : 'text'} hover={{ bg: frame.docked ? 'text' : 'raised' }} label={frame.docked ? 'Hide the chat' : 'Show the chat'} onPress={frame.toggleChat}><Text weight={700} grow>{frame.at === 'chat' ? 'Home' : 'Chat'}</Text>{busy && <Spinner size={14} color={frame.docked ? 'bg' : 'text'} />}<Icon name={frame.at === 'chat' ? 'home' : 'chat'} size={17} stroke={2.2} /></Row>
        </Col>
      </Row>
      <Row w="fill" h="fill" gap={0} align="stretch" border="line" borderW={L} borders="t">
        {side > 0 && (
          <Col w={side} h="fill" gap={0}>
            <Scroll w="fill" h="fill" gap={0} border="line" borderW={L} borders="r">
              <Cell title="Home" n="00" w="fill" on={frame.at === 'home'} onPress={() => frame.go('home')} />
              {pages.map((p, i) => <Cell key={p.id} n={two(i + 1)} title={p.title} w="fill" on={frame.at === p.id} end={p.broken && <Text weight={700} color="bad">!</Text>} onPress={() => frame.go(p.id)} />)}
              <Col w="fill" h={L} bg="line" />
            </Scroll>
            {asks > 0 && <Row w="fill" h={64} pad={[12, 0]} gap={10} bg="bad" color="#ffffff" border="line" borderW={L} borders="tr" label="Open questions" onPress={() => frame.go('questions')}><Text font="black" size={36} leading={1}>{asks}</Text><Text weight={700} size="sm" leading={1.2}>{asks === 1 ? 'question waits for you' : 'questions wait for you'}</Text></Row>}
          </Col>
        )}
        <Col grow h="fill" gap={0}><OfflineBar /><PageTrouble page={frame.at} /><Outlet w={W - side - dock} h="fill" /><TryBar />{frame.bar && <PageBar frame={frame} onClose={() => frame.setBar(false)} />}</Col>
        {dock > 0 && <Col w={dock} h="fill" bg="surface" border="line" borderW={L} borders="l"><Chat docked chat={frame.chat} about={{ id: frame.at, title: frame.title }} onClose={() => frame.setDock(false)} /></Col>}
      </Row>
      <Row w="fill" h={46} gap={0}>
        {[['Search', () => frame.setOver('search')], ['Library', () => frame.go('library'), 'library'], ['Chats', () => frame.go('chat', {}), 'chat'], ['Styles', () => frame.go('styles'), 'styles'], ['Settings', () => frame.go('settings'), 'settings'], ['Undo', () => app.do('undo')], [frame.slim ? 'Index' : 'No index', () => frame.fold(!frame.slim)]].map(([t, go, id]) => <Cell key={t} grow h={46} title={t} on={id && frame.at === id} tone={id === 'chat' && waits ? 'raised' : undefined} onPress={go} />)}
      </Row>
    </Col>
  )
}

export function PhoneFrame({ frame }) {
  const { pages, asks, waits } = usePlaces(), here = useRecord('session', 'this'), W = screen.width, name = (frame.browse ? 'Index' : frame.title).toUpperCase()
  return (
    <Col w="fill" h="fill" gap={0}>
      <Row w="fill" h={76} gap={0} align="stretch" border="line" borderW={L} borders="b">
        <Stack grow h={74} clip={!frame.menu}><Row w="fill" h={74} pad={[12, 0]} label={`${name}: page menu`} onPress={() => frame.setMenu('main')}><Text font="black" size={fit(name, W - 100, 58)} leading={1} lines={1} track={-1}>{name}</Text></Row>{frame.menu && <PageMenu frame={frame} />}</Stack>
        <Stack w={74} h={74} align="center" justify="center" bg="raised" border="line" borderW={L} borders="l" label="Search" onPress={() => frame.setOver('search')}><Icon name="search" size={24} stroke={2.4} /></Stack>
      </Row>
      {frame.browse ? (
        <Scroll w="fill" h="fill" gap={0}>
          <Stack w="fill"><Row w="fill" h={56} pad={[12, 0]} bg="accent" color="onAccent" label="Environments" onPress={() => frame.setOver('environments')}><Text weight={700} size={up(17)} grow>{here?.env_name ?? 'Vampi'}</Text><Text mono size={up(13)}>{here?.link ?? 'online'}</Text></Row>{frame.over === 'environments' && <EnvironmentMenu onClose={() => frame.setOver('')} />}</Stack>
          {asks > 0 && <Cell h={56} w="fill" size={17} tone="raised" title={asks === 1 ? 'One question waits' : `${asks} questions wait`} n="!" onPress={() => frame.go('questions')} />}
          {pages.map((p, i) => <Cell key={p.id} h={56} w="fill" size={17} n={two(i + 1)} title={p.title} on={frame.at === p.id} onPress={() => frame.go(p.id)} />)}
          <Grid cols={2} gap={0}>{[['Library', 'library'], ['Styles', 'styles'], ['Settings', 'settings']].map(([t, id]) => <Cell key={id} h={56} size={17} title={t} on={frame.at === id} onPress={() => frame.go(id)} />)}<Cell h={56} size={17} title="Undo" onPress={() => app.do('undo')} /></Grid><Col w="fill" h={L} bg="line" />
        </Scroll>
      ) : <><OfflineBar /><PageTrouble page={frame.at} /><Outlet w={W} h="fill" /><TryBar />{frame.bar && <PageBar frame={frame} onClose={() => frame.setBar(false)} />}</>}
      {!frame.bar && <Row w="fill" h={58} gap={0}>{[['Home', () => frame.go('home'), !frame.browse && frame.at === 'home'], ['Index', () => frame.setBrowse(!frame.browse), frame.browse], ['Change', () => { frame.setBrowse(false); frame.setBar(true) }], [waits ? 'Needs you' : 'Chat', () => frame.go('chat', {}), !frame.browse && frame.at === 'chat', waits]].map(([t, go, on, hot]) => <Row key={t} grow h={58} justify="center" border="line" borderW={L} borders="tr" bg={on ? 'text' : hot ? 'raised' : undefined} label={t} onPress={go}><Text size="sm" weight={700} lines={1} color={on ? 'bg' : 'text'}>{t}</Text></Row>)}</Row>}
    </Col>
  )
}

// ---- home: one sheet of cells

export function Home() {
  const { pages, chats, working, asks, trouble, agents, able, words, setWords, send } = useHome(), W = screen.width, phone = screen.narrow, cols = phone ? 1 : W > 900 ? 3 : 2, each = Math.floor(W / cols)
  const cell = { border: 'line', borderW: L, borders: 'br' }
  return (
    <Col w="fill" gap={0}>
      <Row w="fill" gap={0} align="stretch" wrap={phone}>
        {able ? (
          <Col w={phone ? W : asks[0] ? each * (cols - 1) : W} gap={14} pad={phone ? 14 : 20} bg="surface" {...cell}>
            <Text font="black" size={phone ? 34 : 58} leading={0.98} track={-1.5}>SAY WHAT TO MAKE</Text>
            <Row w="fill" gap={0} align="stretch" border="line" borderW={L}><Row grow pad={[14, 12]}><Entry grow lines={3} size={18} weight={500} focus={!phone} label="Ask for anything" placeholder="A page, a change to one, an answer, or something to do" value={words} onChange={setWords} onEnter={send} /></Row><Stack w={phone ? 76 : 130} h="fill" align="center" justify="center" bg={words.trim() ? 'accent' : 'raised'} border="line" borderW={L} borders="l" label="Ask" onPress={send}><Text font="black" size={phone ? 20 : 30} color={words.trim() ? 'onAccent' : 'text'}>ASK</Text></Stack></Row>
          </Col>
        ) : <Col grow pad={20}><SetUp agents={agents} /></Col>}
        {asks[0] && <Col w={phone ? W : W - each * (cols - 1)} pad={phone ? 14 : 20} gap={12} bg="raised" border="line" borderW={L} borders="b"><Question ask={asks[0]} />{asks.length > 1 && <Text weight={700} underline onPress={() => app.open('questions')}>{`All ${asks.length} questions`}</Text>}</Col>}
      </Row>
      {trouble.map(t => <Row key={t.id} w="fill" minH={48} gap={14} pad={[phone ? 14 : 20, 8]} bg="bad" color="#ffffff" border="line" borderW={L} borders="b" label={t.title} onPress={() => app.open('settings', { section: 'automations', item: t.id })}><Text font="black" size={20}>!</Text><Text weight={700} grow>{`${t.title}. ${t.why}`}</Text></Row>)}
      {!pages.length && <Col w="fill" pad={phone ? 14 : 20}><Start onPick={able && setWords} w={W - (phone ? 28 : 40)} /></Col>}
      <Grid cols={cols} gap={0}>
        {pages.map((p, i) => (
          <Col key={p.id} h={phone ? 96 : 172} pad={phone ? 14 : 18} justify="between" {...cell} hover={{ bg: 'raised' }} label={p.title} onPress={() => app.open(p.id)}>
            <Row w="fill"><Text mono weight={700} size={up(13)}>{two(i + 1)}</Text><Space /><Text mono size={up(13)}>{ago(p.opened_ms)}</Text></Row>
            <Col w="fill" gap={4}><Text font="black" size={phone ? 26 : fit(p.title, each - 40, 40)} leading={1} track={-0.6} lines={2}>{p.title}</Text>{!phone && <Text size="sm" lines={1}>{p.about}</Text>}</Col>
          </Col>
        ))}
      </Grid>
      <Grid cols={phone ? 1 : 2} gap={0}>
        {[...working, ...chats].slice(0, 8).map(c => <Row key={c.id} h={52} gap={12} pad={[phone ? 14 : 18, 0]} {...cell} hover={{ bg: 'raised' }} label={c.title} onPress={() => app.open('chat', { chat: c.id })}>{c.status === 'running' ? <Spinner size={16} color="text" /> : <Col w={14} h={14} bg={c.unread ? 'accent' : undefined} border="line" borderW={L} />}<Text weight={700} lines={1} grow>{c.title || 'New chat'}</Text><Text mono size={up(13)}>{c.status === 'running' ? 'works' : ago(c.at_ms)}</Text></Row>)}
      </Grid>
    </Col>
  )
}

// ---- parts

export function Button({ kind = 'plain', size = 'md', icon, iconEnd, onPress, off, wide, label, children, ...rest }) {
  const s = useStyle(), high = { sm: s.control.h - 8, md: s.control.h, lg: s.control.h + 14 }[size], words = children !== undefined && children !== null, b = Math.max(2, s.line)
  const skin = off ? { bg: 'surface', color: 'muted', border: 'muted' } : { primary: { bg: 'accent', color: 'onAccent', border: 'line', hover: { bg: 'text', color: 'bg' } }, plain: { bg: 'surface', color: 'text', border: 'line', hover: { bg: 'raised' } }, outline: { color: 'text', border: 'line', hover: { bg: 'raised' } }, quiet: { color: 'text', hover: { bg: 'raised' } }, danger: { bg: 'bad', color: 'surface', border: 'line', hover: { bg: 'text' } } }[kind]
  return (
    <Row h={screen.narrow ? Math.max(high, 44) : high} minW={words ? undefined : high} pad={[words ? (size === 'sm' ? 10 : 16) : 0, 0]} gap={8} justify="center" w={wide ? 'fill' : 'hug'} borderW={b} label={label} onPress={off ? undefined : onPress} {...skin} {...rest}>
      {icon && <Icon name={icon} size={17} stroke={2.2} />}{words && <Text size={size === 'lg' ? 'lg' : 'sm'} weight={700} lines={1} underline={kind === 'quiet'}>{children}</Text>}{iconEnd && <Icon name={iconEnd} size={17} stroke={2.2} />}
    </Row>
  )
}
export function Check({ checked, onChange, children, label, off, round, ...rest }) {
  return <Row gap={12} minH={screen.narrow ? 44 : 28} label={label ?? (typeof children === 'string' ? children : 'Tick')} onPress={off ? undefined : () => onChange?.(!checked)} {...rest}><Stack w={24} h={24} align="center" justify="center" bg={checked ? 'text' : 'surface'} border="line" borderW={2}>{checked && <Icon name="close" size={18} stroke={3} color="bg" />}</Stack>{typeof children === 'string' ? <Text weight={500} color={checked ? 'muted' : 'text'}>{children}</Text> : children}</Row>
}
export function Switch({ checked, onChange, children, label, off }) {
  return <Row gap={12} minH={screen.narrow ? 44 : 28} label={label ?? (typeof children === 'string' ? children : 'Switch')} onPress={off ? undefined : () => onChange?.(!checked)}><Row gap={0} border="line" borderW={2}><Row h={24} w={40} justify="center" bg={checked ? 'surface' : 'text'}><Text size={12} weight={700} color={checked ? 'muted' : 'bg'}>OFF</Text></Row><Row h={24} w={40} justify="center" bg={checked ? 'accent' : 'surface'}><Text size={12} weight={700} color={checked ? 'onAccent' : 'muted'}>ON</Text></Row></Row>{typeof children === 'string' ? <Text>{children}</Text> : children}</Row>
}
export function Choice({ value, options, onChange, wide }) {
  return <Row w={wide ? 'fill' : 'hug'} h={screen.narrow ? 44 : 36} gap={0} border="line" borderW={2}>{options.map(o => (o !== null && typeof o === 'object' ? o : { value: o, label: String(o) })).map((o, i) => <Row key={o.value} grow={wide} h="fill" gap={7} pad={[14, 0]} justify="center" bg={o.value === value ? 'text' : 'surface'} color={o.value === value ? 'bg' : 'text'} border={i ? 'line' : undefined} borderW={2} borders="l" hover={o.value === value ? undefined : { bg: 'raised' }} label={o.label} onPress={() => onChange?.(o.value)}>{o.icon && <Icon name={o.icon} size={16} />}{(o.label || !o.icon) && <Text size="sm" weight={700} lines={1}>{o.label}</Text>}</Row>)}</Row>
}
export function Section({ title, action, children, gap = 0, ...rest }) {
  return <Col w="fill" gap={gap || 14} {...rest}>{(title || action) && <Row w="fill" gap={8} pad={[0, 0, 6, 0]} border="line" borderW={4} borders="b">{title && <Text font="title" size="xl" grow leading={1.1}>{title}</Text>}{action}</Row>}{children}</Col>
}
export function SettingGroup({ title, about, action, children, plain }) {
  const rows = [children].flat(9).filter(x => x !== null && x !== undefined && x !== false && x !== '')
  if (!rows.length) return null
  return <Col w="fill" gap={0} border="line" borderW={2} bg="surface"><Row w="fill" gap={12} pad={[16, 12]} bg="text" color="bg"><Col grow gap={2}><Text font="title" size={22} leading={1.1}>{title}</Text>{about && <Text size="sm">{about}</Text>}</Col>{action && <Row bg="surface" color="text">{action}</Row>}</Row>{plain ? <Col w="fill" pad={14}>{children}</Col> : rows.map((r, i) => <Col key={r.props?.key ?? i} w="fill" border={i ? 'line' : undefined} borderW={2} borders="t">{r}</Col>)}</Col>
}
export function Prompt({ message, last, onEdit }) {
  return <Row w="fill" gap={10} align="start" pad={14} border="line" borderW={2} bg="raised"><Text select grow weight={700} size="lg" leading={1.3}>{message.text}</Text>{last && <Button kind="outline" size="sm" icon="edit" label="Edit and send again" onPress={onEdit} />}</Row>
}
