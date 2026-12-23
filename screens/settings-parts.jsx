// What every section of Settings is built of. A style may replace any of these by exporting one with the same name.
import { titleSize } from 'kit/layout'

// Where in Settings we are. The frame hands its own down; a section drawn by itself keeps one.
export const useSettingsPlace = () => {
  const p = app.params ?? {}, section = p.section ?? '', item = p.item ?? p.agent ?? p.automation ?? ''
  const asked = `${section}/${item}`
  const [place, setPlace] = useState({ asked, section, item })
  useEffect(() => { if (place.asked !== asked) setPlace({ asked, section, item }) }, [asked])
  const at = place.asked === asked ? place : { section, item }
  const go = (to, thing = '') => { setPlace({ asked, section: to, item: thing }); app.open('settings', { section: to, item: thing }) }
  return { section: at.section, item: at.item, go }
}

export const useMachine = () => useRecord('machine', 'here') ?? { name: 'this machine' }

const flat = x => Array.isArray(x) ? x.flatMap(flat) : x === null || x === undefined || x === false || x === true || x === '' ? [] : [x]

// The column a section stands in, under its title.
export function SettingsColumn({ title, about, mark, actions, back, onBack, children }) {
  const s = useStyle()
  return (
    <Col w="fill" align="center" pad={screen.narrow ? [back ? 0 : 20, 16, 48, 16] : [40, 32, 72, 32]}>
      <Col w="fill" maxW={720} gap={screen.narrow ? 28 : 36}>
        <Col w="fill" gap={screen.narrow ? 12 : 16}>
          {back && <SettingsBack onPress={onBack}>{back}</SettingsBack>}
          <Row w="fill" gap={mark ? 16 : 12} align={mark ? 'center' : 'end'}>
            {mark}
            <Col grow gap={mark ? 3 : 6}>
              <Text size={titleSize(s, title, mark ? 72 : 0)} font="title" weight={s.weights.title} leading={1.15}>{title}</Text>
              {typeof about === 'string' ? <Text color="muted" maxW={520}>{about}</Text> : about}
            </Col>
            {actions && <Row gap={4}>{actions}</Row>}
          </Row>
        </Col>
        {children}
      </Col>
    </Col>
  )
}

export function SettingsBack({ children, onPress }) {
  const s = useStyle()
  return (
    <Row w="hug" h={screen.narrow ? s.control.touch : 28} gap={6} onPress={onPress} label={`Back to ${children}`}>
      <Icon name="chevron-left" size={16} color="muted" />
      <Text size="sm" color="muted" hover={{ color: 'text' }}>{children}</Text>
    </Row>
  )
}

// Rows that belong together: a heading, and a surface with a hairline between what stands on it.
export function SettingGroup({ title, about, action, children, plain }) {
  const s = useStyle(), rows = flat(children)
  if (!rows.length) return null
  return (
    <Col w="fill" gap={10}>
      {(title || action) && (
        <Row w="fill" gap={12} align={about && !screen.narrow ? 'end' : 'center'} minH={action ? s.control.h - 6 : undefined}>
          <Col grow gap={3}>
            {title && <Text weight={s.weights.title}>{title}</Text>}
            {about && <Text size="sm" color="muted">{about}</Text>}
          </Col>
          {action}
        </Row>
      )}
      {plain ? children : (
        <Col w="fill" bg={s.card.bg} border={s.card.border} borderW={s.line} radius="card" shadow={s.card.shadow} clip>
          {rows.map((row, i) => <Fragment key={row.props?.key ?? i}>{i > 0 && <Divider />}{row}</Fragment>)}
        </Col>
      )}
    </Col>
  )
}

// One thing that can be set. `end` stands at the right; `under` moves it below the words on a phone. With `onPress` the whole
// row is the button and `children` open beneath it, in line with its words.
export function SettingRow({ icon, title, about, end, under, onPress, open, children, label, more = !!onPress, tone }) {
  const s = useStyle(), side = 16, tall = Math.round(s.control.h * 0.36), low = under && screen.narrow
  return (
    <Col w="fill">
      <Row w="fill" gap={12} pad={[side, tall]} minH={s.control.h + tall} onPress={onPress} hover={onPress ? { bg: 'raised/60' } : undefined} label={onPress ? label ?? (typeof title === 'string' ? title : undefined) : undefined}>
        {typeof icon === 'string' ? <Icon name={icon} size={18} color="muted" /> : icon}
        <Col grow gap={2}>
          {typeof title === 'string' ? <Text weight={s.weights.label}>{title}</Text> : title}
          {about && (typeof about === 'string' ? <Text size="sm" color={tone ?? 'muted'}>{about}</Text> : about)}
          {low && end && <Col w="fill" pad={[8, 0, 2, 0]}>{end}</Col>}
        </Col>
        {!low && (typeof end === 'string' ? <Text size="sm" color="muted" align="end" maxW={280}>{end}</Text> : end)}
        {more && <Icon name={open === undefined ? 'chevron-right' : open ? 'chevron-up' : 'chevron-down'} size={15} color="muted" />}
      </Row>
      {open && children && (
        <Col w="fill" gap={16} pad={[4, side, side + 2, icon && !screen.narrow ? side + (typeof icon === 'string' ? 30 : 44) : side]} enter="fade">{children}</Col>
      )}
    </Col>
  )
}

export function SettingStatus({ tone = 'muted', busy, children, size = 'sm' }) {
  return (
    <Row w="hug" gap={7}>
      {busy ? <Spinner size={13} /> : <Col w={7} h={7} radius={4} bg={tone} />}
      <Text size={size} color={tone === 'bad' ? 'bad' : 'muted'} lines={1}>{children}</Text>
    </Row>
  )
}

// Something the person has to know before the rest.
export function SettingNote({ tone = 'warn', icon = 'alert', title, children, action }) {
  const s = useStyle()
  return (
    <Row w="fill" gap={12} align="start" pad={16} radius="card" bg={tone + '/10'} border={tone + '/35'} borderW={s.line}>
      <Col pad={[0, 1]}><Icon name={icon} size={17} color={tone} /></Col>
      <Col grow gap={4}>
        {title && <Text weight={s.weights.title}>{title}</Text>}
        {typeof children === 'string' ? <Text size="sm" color="muted">{children}</Text> : children}
        {action && <Col w="fill" pad={[8, 0, 0, 0]}><SettingActs>{action}</SettingActs></Col>}
      </Col>
    </Row>
  )
}

export function SettingActs({ children }) { return <Row w="fill" gap={8} wrap>{children}</Row> }

export function SettingFact({ label, children }) {
  const s = useStyle(), said = typeof children === 'string' ? <Text size="sm" grow select>{children}</Text> : <Col grow>{children}</Col>
  if (screen.narrow && s.sizes.sm > 15) return <Col w="fill" gap={2}><Text size="sm" color="muted">{label}</Text>{typeof children === 'string' ? <Text size="sm" select>{children}</Text> : children}</Col> // large letters: one above the other
  return (
    <Row w="fill" gap={12} align="start">
      <Text size="sm" color="muted" w={Math.max(screen.narrow ? 92 : 120, Math.round(s.sizes.sm * 7.25))}>{label}</Text>
      {said}
    </Row>
  )
}

// A line to read exactly, or to take along.
export function SettingLine({ children, copy = true }) {
  const s = useStyle()
  return (
    <Row w="fill" gap={8} pad={[0, 4, 0, 12]} minH={s.control.h + 4} radius="control" bg="bg" border="line" borderW={s.line}>
      <Text grow size="sm" mono select>{children}</Text>
      {copy && <Button kind="quiet" size="sm" icon="copy" label="Copy" onPress={() => { app.copy(children); app.notify('Copied') }} />}
    </Row>
  )
}

export function SettingMeter({ label, value, about, tone }) {
  return (
    <Col w="fill" gap={7}>
      <Row w="fill" gap={8}>
        <Text size="sm" grow lines={1}>{label}</Text>
        <Text size="sm" color="muted" lines={1}>{about}</Text>
      </Row>
      <Progress value={value} h={4} color={tone ?? (value >= 1 ? 'bad' : value > 0.8 ? 'warn' : 'text')} />
    </Col>
  )
}

export function ServiceMark({ icon = 'link', size = 32, off }) {
  const s = useStyle()
  return (
    <Stack w={size} h={size} radius={Math.min(s.radius.control, size / 2)} bg="raised" border="line" borderW={s.line} align="center" justify="center" opacity={off ? 0.55 : 1}>
      <Icon name={icon} size={Math.round(size * 0.5)} color="text" />
    </Stack>
  )
}

// Asks an agent to make something, in the person's own words.
export function SettingAsk({ placeholder, ask = w => w, button = 'Ask' }) {
  const [words, setWords] = useState('')
  const send = () => { if (words.trim()) { app.ask(ask(words.trim())); setWords('') } }
  return (
    <Row w="fill" gap={8}>
      <Input grow value={words} onChange={setWords} onEnter={send} placeholder={placeholder} />
      <Button onPress={send} off={!words.trim()}>{button}</Button>
    </Row>
  )
}

export function SettingMore({ children, onPress }) {
  const s = useStyle()
  return <Row w="fill" h={s.control.h + 8} justify="center" onPress={onPress} hover={{ bg: 'raised/60' }}><Text size="sm" color="muted">{children}</Text></Row>
}

// Without asking, ask first, or off. Stricter is a press. Looser is the person's alone: `onLoosen` shows the Trusted for it.
export const MODES = [{ value: 'auto', label: 'Auto', say: 'Without asking' }, { value: 'ask', label: 'Ask', say: 'Asks you first' }, { value: 'off', label: 'Off', say: 'Not allowed' }]
export function ModePick({ mode, onChange, onLoosen, loosening, label = 'Permission' }) {
  const s = useStyle(), high = screen.narrow ? 36 : Math.max(26, s.control.h - 6)
  return (
    <Row w="hug" h={high} pad={2} gap={1} radius="control" bg="bg" border="line" borderW={s.line}>
      {MODES.map(m => {
        const on = m.value === mode, asked = loosening && m.value === 'auto'
        return (
          <Row key={m.value} h="fill" minW={Math.max(40, Math.ceil(m.label.length * s.sizes.xs * 0.66) + 16)} pad={[8, 0]} justify="center" radius={Math.max(0, s.radius.control - 2)} bg={on ? 'text/15' : undefined} border={asked ? 'accent' : undefined} motion="smooth"
            hover={on ? undefined : { bg: 'raised' }} label={`${label}: ${m.say}`} onPress={() => { if (!on) (m.value === 'auto' ? onLoosen : onChange)?.(m.value) }}>
            <Text size="xs" weight={600} color={on || asked ? 'text' : 'muted'}>{m.label}</Text>
          </Row>
        )
      })}
    </Row>
  )
}

export const sizeWords = b => b >= 1e9 ? (b / 1e9).toFixed(1) + ' GB' : b >= 1e6 ? (b / 1e6).toFixed(b >= 1e7 ? 0 : 1) + ' MB' : Math.max(1, Math.round(b / 1e3)) + ' kB'
export const count = (n, one, many = one + 's') => `${n === 0 ? 'No' : String(n).replace(/\B(?=(\d{3})+$)/g, ',')} ${n === 1 ? one : many}`
