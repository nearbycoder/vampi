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

export function Input({ icon, label, wide = true, w, grow, end, h, ...rest }) {
  const s = useStyle()
  const high = h ?? (screen.narrow ? s.control.touch : s.control.h + 2)
  return (
    <Row w={w ?? (wide && !grow ? 'fill' : undefined)} grow={grow} minH={high} gap={8} pad={[12, rest.lines ? 9 : 0]} bg="surface" border="line" borderW={s.line} radius="control">
      {icon && <Icon name={icon} size={16} color="muted" />}
      <Entry grow label={label ?? rest.placeholder} {...rest} />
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

// One of many. The list hangs under it.
export function Select({ value, options, onChange, placeholder = 'Choose', w, label }) {
  const s = useStyle()
  const [open, setOpen] = useState(false)
  const all = options.map(optionOf), now = all.find(o => o.value === value)
  return (
    <Stack w={w ?? 'hug'}>
      <Row w={w ? 'fill' : undefined} h={screen.narrow ? s.control.touch : s.control.h + 2} pad={[12, 0]} gap={8} bg="surface" border="line" borderW={s.line} radius="control" label={label ?? placeholder}
        hover={{ border: 'muted' }} onPress={() => setOpen(!open)}>
        <Text grow={!!w} lines={1} color={now ? 'text' : 'muted'}>{now ? now.label : placeholder}</Text>
        <Icon name="chevron-down" size={14} color="muted" />
      </Row>
      {open && (
        <Layer place="under" onClose={() => setOpen(false)}>
          <Scroll minW={180} maxH={280} pad={5} gap={1} bg="raised" border="line" borderW={s.line} radius="control" shadow="pop" frost={28} enter="fade">
            {all.map(o => (
              <Row key={o.value} w="fill" minH={screen.narrow ? 42 : 32} pad={[10, 4]} gap={8} radius={6} hover={{ bg: 'line' }} onPress={() => { onChange?.(o.value); setOpen(false) }}>
                <Text grow lines={1}>{o.label}</Text>
                {o.value === value && <Icon name="check" size={14} color="accent" />}
              </Row>
            ))}
          </Scroll>
        </Layer>
      )}
    </Stack>
  )
}

export function Menu({ items, icon = 'more', label = 'More', children }) {
  const s = useStyle()
  const [open, setOpen] = useState(false)
  return (
    <Stack w="hug">
      {children ? <Row onPress={() => setOpen(!open)} label={label}>{children}</Row> : <Button kind="quiet" icon={icon} label={label} onPress={() => setOpen(!open)} />}
      {open && (
        <Layer place="under" onClose={() => setOpen(false)}>
          <Col minW={190} pad={5} gap={1} bg="raised" border="line" borderW={s.line} radius="control" shadow="pop" frost={28} enter="fade">
            {items.filter(Boolean).map((it, i) => (
              <Row key={it.label ?? i} w="fill" minH={screen.narrow ? 42 : 32} pad={[10, 4]} gap={10} radius={6} hover={{ bg: 'line' }} onPress={() => { setOpen(false); it.onPress?.() }}>
                {it.icon && <Icon name={it.icon} size={15} color={it.danger ? 'bad' : 'muted'} />}
                <Text grow color={it.danger ? 'bad' : 'text'}>{it.label}</Text>
              </Row>
            ))}
          </Col>
        </Layer>
      )}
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
