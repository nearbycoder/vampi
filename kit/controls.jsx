import { footRadius } from 'kit/layout'
import { Draggable, DropZone, DragProvider, useDnd, reorderList, moveBetweenLists, computeDropTarget } from 'kit/dnd'
import { Editor, markdownToBlocks, blocksToMarkdown, applyInlineFormat, filterSlashCommands } from 'kit/editor'
import { Canvas, clampZoom, snapToGrid, screenToWorld, worldToScreen, zoomAtPoint, bezierEdgePath, computeBounds } from 'kit/canvas'

export {
  Draggable, DropZone, DragProvider, useDnd, reorderList, moveBetweenLists, computeDropTarget,
  Editor, markdownToBlocks, blocksToMarkdown, applyInlineFormat, filterSlashCommands,
  Canvas, clampZoom, snapToGrid, screenToWorld, worldToScreen, zoomAtPoint, bezierEdgePath, computeBounds,
}
// What a person presses, ticks, picks and types in.

export function Button({ kind = 'plain', size = 'md', icon, iconEnd, onPress, off, wide, label, children, ...rest }) {
  const s = useStyle()
  const skins = {
    primary: { bg: 'accent', color: 'onAccent', hover: { opacity: 0.88 } },
    plain: { bg: 'raised', color: 'text', border: 'line', hover: { border: 'muted' } },
    outline: { color: 'text', border: 'line', hover: { bg: 'raised' } },
    quiet: { color: 'muted', hover: { bg: 'raised', color: 'text' } },
    danger: { bg: 'bad/15', color: 'bad', hover: { bg: 'bad/25' } },
  }
  const high = { sm: s.control.h - 6, md: s.control.h, lg: s.control.h + 10 }[size]
  const words = children !== undefined && children !== null
  return (
    <Row h={screen.narrow ? Math.max(high, 40) : high} minW={words ? undefined : screen.narrow ? Math.max(high, 40) : high} pad={[words ? (size === 'sm' ? s.control.pad - 4 : s.control.pad) : 0, 0]} gap={7}
      justify="center" radius="control" borderW={s.line} w={wide ? 'fill' : 'hug'} opacity={off && kind !== 'primary' ? 0.45 : 1} label={label}
      onPress={off ? undefined : onPress} motion="smooth" {...(off && kind === 'primary' ? { bg: 'muted/15', color: 'muted' } : skins[kind])} {...rest}>
      {icon && <Icon name={icon} size={size === 'lg' ? 18 : 16} />}
      {words && <Text size={size === 'lg' ? 'md' : 'sm'} weight={s.weights.label} lines={1}>{children}</Text>}
      {iconEnd && <Icon name={iconEnd} size={16} />}
    </Row>
  )
}

export function Input({ icon, label, wide = true, w, grow, end, h, clearable, onClear, ...rest }) {
  const s = useStyle()
  const high = h ?? (screen.narrow ? s.control.touch : s.control.h + 2)
  const hasValue = rest.value !== undefined && rest.value !== null && String(rest.value).length > 0
  const showClear = Boolean(clearable) && hasValue && !rest.off
  return (
    <Row w={w ?? (wide && !grow ? 'fill' : undefined)} grow={grow} minH={high} gap={8} pad={[12, rest.lines ? 9 : 0]} bg="surface" border="line" borderW={s.line} radius="control">
      {icon && <Icon name={icon} size={16} color="muted" />}
      <Entry grow label={label ?? rest.placeholder} {...rest} />
      {showClear && (
        <Row w={screen.narrow ? 28 : 22} h={screen.narrow ? 28 : 22} radius="pill" align="center" justify="center" hover={{ bg: 'raised' }}
          label={label ? `Clear ${label}` : 'Clear'} cursor="pointer" onPress={() => { rest.onChange?.(''); onClear?.() }}>
          <Icon name="close" size={13} color="muted" />
        </Row>
      )}
      {end}
    </Row>
  )
}

export function Field({ label, help, error, children, w = 'fill', grow, ...rest }) {
  return (
    <Col w={w} grow={grow} gap={6}>
      {label && <Text size="sm" weight={500}>{label}</Text>}
      {children ?? <Input label={label} {...rest} />}
      {(error || help) && <Text size="sm" color={error ? 'bad' : 'muted'}>{error || help}</Text>}
    </Col>
  )
}

export function Check({ checked, onChange, children, label, round, off, ...rest }) {
  return (
    <Row gap={10} minH={screen.narrow ? 40 : 24} opacity={off ? 0.45 : 1} label={label ?? (typeof children === 'string' ? children : 'Tick')}
      onPress={off ? undefined : () => onChange?.(!checked)} {...rest}>
      <Stack w={18} h={18} radius={round ? 9 : 5} bg={checked ? 'accent' : undefined} border={checked ? 'accent' : 'muted'} borderW={1.5} align="center" justify="center" motion="smooth">
        {checked && <Icon name="check" size={13} color="onAccent" stroke={2.6} />}
      </Stack>
      {children !== undefined && (typeof children === 'string' ? <Text color={checked ? 'muted' : 'text'} strike={false}>{children}</Text> : children)}
    </Row>
  )
}

export function Switch({ checked, onChange, children, label, off }) {
  return (
    <Row gap={12} minH={screen.narrow ? 40 : 24} opacity={off ? 0.45 : 1} label={label ?? (typeof children === 'string' ? children : 'Switch')} onPress={off ? undefined : () => onChange?.(!checked)}>
      <Stack w={40} h={24} radius={12} bg={checked ? 'accent' : 'text/20'} motion="smooth">
        <Col x={checked ? 19 : 3} y={3} w={18} h={18} radius={9} bg={checked ? 'onAccent' : 'text'} motion="spring" />
      </Stack>
      {typeof children === 'string' ? <Text>{children}</Text> : children}
    </Row>
  )
}

const optionOf = o => (o !== null && typeof o === 'object' ? o : { value: o, label: String(o) })

// One of a few, side by side.
export function Choice({ value, options, onChange, wide, size = 'md' }) {
  const s = useStyle(), high = (screen.narrow ? 40 : s.control.h) - (size === 'sm' ? 6 : 0)
  return (
    <Row w={wide ? 'fill' : 'hug'} h={high} pad={3} gap={2} radius="control" bg="surface" border="line" borderW={s.line}>
      {options.map(optionOf).map(o => (
        <Row key={o.value} grow={wide} h="fill" justify="center" gap={6} pad={[10, 0]} radius={Math.max(0, s.radius.control - 3)} bg={o.value === value ? 'raised' : undefined}
          onPress={() => onChange?.(o.value)} label={o.label} motion="smooth">
          {o.icon && <Icon name={o.icon} size={15} color={o.value === value ? 'text' : 'muted'} />}
          {(o.label || !o.icon) && <Text size="sm" weight={500} lines={1} color={o.value === value ? 'text' : 'muted'}>{o.label}</Text>}
        </Row>
      ))}
    </Row>
  )
}

export function Tabs({ value, options, onChange }) {
  return (
    <Row w="fill" gap={20} border="line" borders="b">
      {options.map(optionOf).map(o => (
        <Col key={o.value} gap={8} pad={[8, 0, 0, 0]} align="center" onPress={() => onChange?.(o.value)} label={o.label}>
          <Text weight={500} color={o.value === value ? 'text' : 'muted'}>{o.label}</Text>
          <Col w="fill" h={2} bg={o.value === value ? 'accent' : 'line/0'} />
        </Col>
      ))}
    </Row>
  )
}

// What opens from a control: under it, or from below on a phone. `wide` is how wide the control is.
export function Drop({ title, wide = 0, onClose, children }) {
  const s = useStyle()
  useKey('escape', () => onClose?.())
  if (!screen.phone) return (
    <Layer place="under" onClose={onClose}>
      <Col minW={Math.max(wide, 180)} maxW={Math.max(wide, 360)} bg="raised" border="line" borderW={s.line} radius="control" shadow="pop" frost={28} enter="pop" clip>{children}</Col>
    </Layer>
  )
  return (
    <Layer dim place="bottom" onClose={onClose}>
      <Col w={screen.width} pad={[8, 6, 10, 6]} gap={4} bg="raised" shadow="pop" frost={28} enter="slide" radius={footRadius(s)} clip>
        <Stack w="fill" align="center"><Col w={36} h={4} radius={2} bg="text/20" /></Stack>
        {title && <Text size="sm" weight={600} color="muted" lines={1} pad={[6, 12, 2, 12]}>{title}</Text>}
        {children}
      </Col>
    </Layer>
  )
}

// A line of what opened: `on` is chosen, `lit` is where the keys are.
export function DropRow({ icon, dot, title, about, end, on, lit, danger, off, onPress }) {
  const s = useStyle(), ink = danger ? 'bad' : 'text'
  return (
    <Row w="fill" minH={screen.phone ? 46 : 34} pad={[screen.phone ? 12 : 10, about ? 7 : 4]} gap={10} radius={Math.max(0, s.radius.control - 3)} bg={lit ? 'text/10' : undefined} hover={{ bg: 'text/10' }}
      opacity={off ? 0.45 : 1} label={title} onPress={off ? undefined : onPress}>
      {dot && <Dot tone={dot} size={10} />}
      {icon && <Icon name={icon} size={16} color={danger ? 'bad' : on ? 'text' : 'muted'} />}
      <Col grow gap={1}>
        <Text w="fill" lines={1} weight={on ? 600 : undefined} color={ink}>{title}</Text>
        {about && <Text w="fill" size="sm" lines={1} color="muted">{about}</Text>}
      </Col>
      {end}
      {on && <Icon name="check" size={15} color="text" />}
    </Row>
  )
}

// Up and down go through `n` rows, Enter takes one. Gives the row the keys are on.
function useRows(n, start, take, skip) {
  const [mark, setMark] = useState(-1), at = n ? Math.min(mark < 0 ? start : mark, n - 1) : -1
  const step = by => {
    if (!n) return
    let next = (Math.max(at, by > 0 ? -1 : 0) + by + n) % n
    if (skip) {
      for (let tries = 0; tries < n && skip(next); tries++) next = (next + by + n) % n
      if (skip(next)) return
    }
    setMark(next)
  }
  useKey('up', () => step(-1))
  useKey('down', () => step(1))
  useKey('home', () => {
    if (!n) return
    let next = 0
    if (skip) { while (next < n && skip(next)) next++; if (next >= n) return }
    setMark(next)
  })
  useKey('end', () => {
    if (!n) return
    let next = n - 1
    if (skip) { while (next >= 0 && skip(next)) next--; if (next < 0) return }
    setMark(next)
  })
  useKey('enter', () => { if (at >= 0 && !skip?.(at)) take(at) })
  return [at, setMark]
}

const LONG = 9, MANY = 60
// The options themselves. More than a few can be searched; else typing the first letters goes to one.
function Options({ value, options, onPick, nth, search = options.length > LONG }) {
  const s = useStyle(), [words, setWords] = useState(''), typed = useRef({ at: 0, words: '' })
  const low = words.trim().toLowerCase(), shown = low ? options.filter(o => `${o.label} ${o.about ?? ''}`.toLowerCase().includes(low)) : options
  const start = low ? shown.findIndex(o => !o.off) : shown.findIndex(o => o.value === value && !o.off)
  const [at, setMark] = useRows(shown.length, start, i => onPick(shown[i].value), i => !!shown[i]?.off)
  // What was looked for is not there the next time.
  useEffect(() => () => { setWords(''); setMark(-1) }, [])
  useKey('*', k => {
    if (search || k.length !== 1) return
    const t = typed.current, on = now() - t.at < 900 ? t.words + k : k, same = [...on].every(c => c === k), find = same ? k : on
    typed.current = { at: now(), words: on }
    for (let i = 0; i < shown.length; i++) { const j = (Math.max(at, 0) + i + (same ? 1 : 0)) % shown.length; if (!shown[j].off && shown[j].label.toLowerCase().startsWith(find)) return setMark(j) }
  })
  const high = screen.phone ? 46 : 34, room = Math.min(screen.phone ? screen.height * 0.6 : 320, screen.height * 0.6)
  const row = (o, i) => <DropRow key={'o' + i} icon={o.icon} dot={o.dot} title={o.label} about={o.about} off={o.off} on={o.value === value} lit={i === at} onPress={() => onPick(o.value)} />
  return (
    <Col w="fill" gap={0}>
      {search && (
        <Row w="fill" h={screen.phone ? 46 : 40} pad={[14, 0]} gap={10} border="line" borderW={s.line} borders="b">
          <Icon name="search" size={15} color="muted" />
          <Entry grow value={words} onChange={v => { setWords(v); setMark(-1) }} onEnter={() => at >= 0 && !shown[at]?.off && onPick(shown[at].value)} focus={!screen.phone} label="Search" placeholder="Search" />
        </Row>
      )}
      {shown.length > MANY && !shown.some(o => o.about)
        ? <Col w="fill" pad={5}><List w="fill" h={room} items={shown.length} itemH={high} to={[Math.max(0, at * high - room / 2), nth]} item={i => <Col w="fill" h={high}>{row(shown[i], i)}</Col>} /></Col>
        : <Scroll w="fill" maxH={room} pad={5} gap={1} to={at >= 0 ? ['o' + at, nth] : undefined}>{shown.map(row)}</Scroll>}
      {!shown.length && <Text color="muted" pad={[4, 14, 16, 14]}>Nothing has that in its name.</Text>}
    </Col>
  )
}

// One of many. `options` are words or `{ value, label, icon, dot, about }`.
export function Select({ value, options, onChange, placeholder = 'Choose', w, label, search, off }) {
  const s = useStyle()
  const [open, setOpen] = useState(0), nth = useRef(0)
  const all = options.map(optionOf), now = all.find(o => o.value === value)
  return (
    <Stack w={w ?? 'hug'}>
      <Row w={w ? 'fill' : undefined} h={screen.narrow ? s.control.touch : s.control.h + 2} pad={[12, 0]} gap={8} bg="surface" border={open ? 'muted' : 'line'} borderW={s.line} radius="control" label={label ? `${label}: ${now ? now.label : placeholder}` : now ? now.label : placeholder}
        opacity={off ? 0.45 : 1} hover={{ border: 'muted' }} onPress={off ? undefined : e => { nth.current++; setOpen(open ? 0 : e?.w || 1) }}>
        {now?.dot && <Dot tone={now.dot} size={10} />}
        {now?.icon && <Icon name={now.icon} size={16} color="muted" />}
        <Text grow={!!w} lines={1} color={now ? 'text' : 'muted'}>{now ? now.label : placeholder}</Text>
        <Icon name={open ? 'chevron-up' : 'chevron-down'} size={14} color={open ? 'text' : 'muted'} />
      </Row>
      {open > 0 && <Drop title={label} wide={open} onClose={() => setOpen(0)}><Options nth={nth.current} value={value} options={all} search={search} onPick={v => { onChange?.(v); setOpen(0) }} /></Drop>}
    </Stack>
  )
}

function Items({ items, onPick }) {
  const s = useStyle(), can = items.filter(it => !it.off), [at, setMark] = useRows(can.length, -1, i => onPick(can[i]))
  useEffect(() => () => setMark(-1), [])
  return (
    <Scroll w="fill" maxH={screen.height * 0.7} pad={5} gap={1}>
      {items.map((it, i) => [
        it.danger && i > 0 && !items[i - 1].danger && <Col key={'l' + i} w="fill" pad={[4, 6]}><Col w="fill" h={Math.max(1, s.line)} bg="line" /></Col>,
        <DropRow key={it.label ?? i} icon={it.icon} title={it.label} about={it.about} end={it.end} on={it.on} off={it.off} danger={it.danger} lit={at >= 0 && can[at] === it} onPress={() => onPick(it)} />,
      ])}
    </Scroll>
  )
}

// Things to do. `items` are `{ label, icon, about, danger, on, off, onPress }`; what is not true is left out.
export function Menu({ items, icon = 'more', label = 'More', children }) {
  const [open, setOpen] = useState(false)
  return (
    <Stack w="hug">
      {children ? <Row onPress={() => setOpen(!open)} label={label}>{children}</Row> : <Button kind="quiet" icon={icon} label={label} onPress={() => setOpen(!open)} />}
      {open && <Drop title={label === 'More' ? undefined : label} wide={190} onClose={() => setOpen(false)}><Items items={items.filter(Boolean)} onPick={it => { setOpen(false); it.onPress?.() }} /></Drop>}
    </Stack>
  )
}

export function Slider({ value, min = 0, max = 100, step = 1, onChange, label = 'Slider', color = 'accent' }) {
  const at = max > min ? Math.max(0, Math.min(1, (value - min) / (max - min))) : 0
  const move = e => {
    const raw = min + Math.max(0, Math.min(1, (e.x - 8) / Math.max(1, e.w - 16))) * (max - min)
    onChange?.(Number((Math.round((raw - min) / step) * step + min).toFixed(6)))
  }
  return (
    <Draw w="fill" h={24} label={label} onPress={move} onDrag={move} cursor="pointer">
      {({ w }) => (
        <>
          <Rect x={0} y={10} w={w} h={4} r={2} fill="text/15" />
          <Rect x={0} y={10} w={8 + at * (w - 16)} h={4} r={2} fill={color} />
          <Circle cx={8 + at * (w - 16)} cy={12} r={8} fill="text" />
        </>
      )}
    </Draw>
  )
}

export function Stepper({ value, onChange, min = 0, max = Infinity, step = 1 }) {
  return (
    <Row w="hug" gap={4}>
      <Button size="sm" icon="minus" label="Less" off={value <= min} onPress={() => onChange?.(Math.max(min, value - step))} />
      <Text minW={34} align="center" weight={600}>{value}</Text>
      <Button size="sm" icon="plus" label="More" off={value >= max} onPress={() => onChange?.(Math.min(max, value + step))} />
    </Row>
  )
}

export function Stars({ value = 0, onChange, size = 16, of = 5 }) {
  return (
    <Row w="hug" gap={2}>
      {Array.from({ length: of }, (_, i) => (
        <Icon key={i} name="star" size={size} color={i < value ? 'warn' : 'line'} label={`${i + 1} of ${of}`} onPress={onChange ? () => onChange(i + 1) : undefined} />
      ))}
    </Row>
  )
}

// Requests a photo, barcode, or document scan after a press and hands the result to `onScan`.
export function Camera({ mode = 'photo', onScan, label, icon = 'camera', kind = 'plain', size = 'md', wide, off, children, ...rest }) {
  const last = useRecord('scans', 'last')
  const seen = useRef(last?.seq ?? 0)
  useEffect(() => {
    if (last && last.seq && last.seq !== seen.current && (!last.mode || last.mode === mode)) {
      seen.current = last.seq
      onScan?.(last)
    }
  }, [last?.seq])
  const title = children ?? label ?? (mode === 'barcode' ? 'Scan barcode' : mode === 'document' ? 'Scan document' : 'Take photo')
  return (
    <Button kind={kind} size={size} icon={icon} wide={wide} off={off} label={label ?? (typeof title === 'string' ? title : 'Camera')}
      onPress={() => app.scan(mode)} {...rest}>{title}</Button>
  )
}
