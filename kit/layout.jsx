// The parts pages are laid out with. A style may replace any of them by exporting one with the same name.

// On a phone the longest word of a title has to fit on a line, whatever size the style gives titles. `beside`: what stands next to it.
export function titleSize(s, title, beside = 0) {
  const long = Math.max(1, ...String(title ?? '').split(' ').map(word => word.length))
  return screen.narrow ? Math.min(s.sizes.title, Math.max(24, Math.floor((screen.width - 32 - beside) / (long * 0.72)))) : s.sizes.title
}

// The corners of what comes up from the foot of a phone: rounder than a card by half, square where cards are.
export const footRadius = s => { const r = Math.min(30, Math.round((s.radius.card ?? 0) * 1.5)); return [r, r, 0, 0] }

export function Page({ title, about, actions, children, maxW = 1080, pad, gap = 24, ...rest }) {
  const s = useStyle()
  return (
    <Col w="fill" align="center" pad={pad ?? (screen.narrow ? [16, 20] : [32, 36])} {...rest}>
      <Col w="fill" maxW={maxW} gap={gap}>
        {(title || actions) && (
          <Row w="fill" gap={12} wrap={screen.narrow}>
            <Col grow gap={4} minW={160}>
              {title && <Text size={titleSize(s, title, actions ? 120 : 0)} font="title" weight={s.weights.title} leading={1.15}>{title}</Text>}
              {about && <Text color="muted">{about}</Text>}
            </Col>
            {actions && <Row gap={8}>{actions}</Row>}
          </Row>
        )}
        {children}
      </Col>
    </Col>
  )
}

export function Section({ title, action, children, gap = 12, ...rest }) {
  const s = useStyle()
  return (
    <Col w="fill" gap={gap} {...rest}>
      {(title || action) && (
        <Row w="fill" gap={8}>
          {title && <Text size="lg" weight={s.weights.title} grow>{title}</Text>}
          {action}
        </Row>
      )}
      {children}
    </Col>
  )
}

export function Card({ children, onPress, hover, ...rest }) {
  const { card, line } = useStyle()
  return (
    <Col w="fill" gap={10} pad={card.pad} bg={card.bg} border={card.border} borderW={line} radius="card" shadow={card.shadow}
      onPress={onPress} hover={onPress ? hover ?? { border: 'muted' } : hover} motion={onPress ? 'smooth' : undefined} {...rest}>
      {children}
    </Col>
  )
}

export function Divider({ color = 'line', vertical, ...rest }) {
  return vertical ? <Col w={1} h="fill" bg={color} {...rest} /> : <Col w="fill" h={1} bg={color} {...rest} />
}

export function Empty({ icon = 'inbox', title = 'Nothing here yet', children, action }) {
  return (
    <Col w="fill" align="center" gap={8} pad={[24, 40]}>
      <Icon name={icon} size={26} color="muted" />
      <Text weight={500}>{title}</Text>
      {children && <Text color="muted" size="sm" align="center" maxW={320}>{children}</Text>}
      {action && <Col w="hug" pad={[8, 0, 0, 0]}>{action}</Col>}
    </Col>
  )
}

export function ListRow({ icon, title, about, end, onPress, on, ...rest }) {
  return (
    <Row w="fill" gap={12} pad={[12, 9]} radius="control" bg={on ? 'raised' : undefined} onPress={onPress}
      hover={onPress ? { bg: 'raised' } : undefined} {...rest}>
      {typeof icon === 'string' ? <Icon name={icon} color="muted" /> : icon}
      <Col grow gap={2}>
        {typeof title === 'string' ? <Text weight={500} lines={1}>{title}</Text> : title}
        {about && (typeof about === 'string' ? <Text size="sm" color="muted" lines={1}>{about}</Text> : about)}
      </Col>
      {typeof end === 'string' || typeof end === 'number' ? <Text size="sm" color="muted">{end}</Text> : end}
    </Row>
  )
}

export function Dialog({ open = true, title, children, onClose, actions, w = 420 }) {
  const s = useStyle(), { card, line } = s
  const bottom = screen.narrow || screen.phone
  useKey('escape', () => { if (open) onClose?.() })
  if (!open) return null
  return (
    <Layer dim place={bottom ? 'bottom' : 'center'} onClose={onClose}>
      <Col w={bottom ? screen.width : Math.min(w, Math.max(280, screen.width - 32))} maxH={bottom ? screen.height * 0.88 : undefined} gap={16} pad={22} bg={card.bg} border="line" borderW={line} shadow="pop" frost={28} enter={bottom ? 'slide' : 'rise'}
        radius={bottom ? footRadius(s) : 'card'} clip>
        {bottom && <Stack w="fill" align="center"><Col w={36} h={4} radius={2} bg="text/20" /></Stack>}
        {title && (
          <Row w="fill" gap={8}>
            <Text size="lg" weight={600} grow>{title}</Text>
            {onClose && <Button kind="quiet" size="sm" icon="close" label="Close" onPress={onClose} />}
          </Row>
        )}
        {children}
        {actions && <Row w="fill" gap={8} justify="end">{actions}</Row>}
      </Col>
    </Layer>
  )
}

export function Sheet({ open = true, title, children, onClose, side = 'right', w = 380 }) {
  const s = useStyle()
  const bottom = screen.narrow || screen.phone
  useKey('escape', () => { if (open) onClose?.() })
  if (!open) return null
  return (
    <Layer dim place={bottom ? 'bottom' : side} onClose={onClose}>
      <Scroll w={bottom ? screen.width : w} h={bottom ? undefined : 'fill'} maxH={bottom ? screen.height * 0.85 : undefined}
        gap={16} pad={22} bg="surface" shadow="pop" frost={28} enter="slide" radius={bottom ? footRadius(s) : 0} clip>
        {bottom && <Stack w="fill" align="center"><Col w={36} h={4} radius={2} bg="text/20" /></Stack>}
        <Row w="fill" gap={8}>
          <Text size="lg" weight={600} grow>{title}</Text>
          {onClose && <Button kind="quiet" size="sm" icon="close" label="Close" onPress={onClose} />}
        </Row>
        {children}
      </Scroll>
    </Layer>
  )
}

// Many things of one size in as many columns as fit, of which only those in sight are drawn. `count` things, `item(i, w)` draws one.
export function Tiles({ count, item, w, minW = 240, itemH, gap = 20, rowGap = gap, pad = 0, h = 'fill' }) {
  const wide = w - pad * 2, cols = Math.max(1, Math.floor((wide + gap) / (minW + gap))), each = Math.floor((wide - gap * (cols - 1)) / cols)
  const high = typeof itemH === 'function' ? itemH(each) : itemH
  return (
    <List w={w} h={h} items={Math.ceil(count / cols)} itemH={high + rowGap} item={row => (
      <Row w="fill" h={high + rowGap} gap={gap} pad={[pad, 0]} align="start">
        {Array.from({ length: Math.min(cols, count - row * cols) }, (_, i) => <Col key={i} w={each}>{item(row * cols + i, each)}</Col>)}
      </Row>
    )} />
  )
}

const near = v => Math.round(v * 10) / 10
// A bar with round corners as a part of a path. Many bars of one colour are then one shape, which is far cheaper than a box for each.
export const bar = (x, y, w, h, r) => { const q = near(Math.min(r, h / 2, w / 2)), a = `a${q} ${q} 0 0 1`; return `M${near(x + q)} ${near(y)}h${near(w - 2 * q)}${a} ${q} ${q}v${near(h - 2 * q)}${a} ${-q} ${q}h${near(2 * q - w)}${a} ${-q} ${-q}v${near(2 * q - h)}${a} ${q} ${-q}z` }
