// First-class drag-and-drop: smooth list reordering, cross-column drops, ghost indicator, and keyboard reorder.

const STORES = new Map()

// Pure helper: reorder an array from `fromIndex` to `toIndex`, returning a new array.
export function reorderList(list, fromIndex, toIndex) {
  if (!Array.isArray(list) || list.length <= 1) return Array.isArray(list) ? list.slice() : []
  const from = Math.max(0, Math.min(list.length - 1, fromIndex))
  const to = Math.max(0, Math.min(list.length - 1, toIndex))
  if (from === to) return list.slice()
  const next = list.slice()
  const [moved] = next.splice(from, 1)
  next.splice(to, 0, moved)
  return next
}

// Pure helper: move an item within a column or across columns in a `{ [zoneId]: items[] }` map.
export function moveBetweenLists(lists, fromZone, toZone, fromIndex, toIndex) {
  const src = Array.isArray(lists?.[fromZone]) ? lists[fromZone].slice() : []
  if (fromIndex < 0 || fromIndex >= src.length) return { ...lists }
  if (fromZone === toZone) {
    return { ...lists, [fromZone]: reorderList(src, fromIndex, toIndex) }
  }
  const dst = Array.isArray(lists?.[toZone]) ? lists[toZone].slice() : []
  const [moved] = src.splice(fromIndex, 1)
  const insertAt = Math.max(0, Math.min(dst.length, toIndex ?? dst.length))
  dst.splice(insertAt, 0, moved)
  return { ...lists, [fromZone]: src, [toZone]: dst }
}

// Pure helper: compute target zone index and slot index from drag deltas and hover state.
export function computeDropTarget({
  dx = 0,
  dy = 0,
  index = 0,
  count = 1,
  zoneIndex = 0,
  zoneCount = 1,
  itemH = 56,
  colW = 240,
  hoveredZoneIndex = null,
  hoveredIndex = null,
}) {
  const stepY = Math.max(24, itemH || 56)
  const stepX = Math.max(120, colW || 240)
  let targetZoneIndex = zoneIndex
  if (hoveredZoneIndex !== null && hoveredZoneIndex >= 0 && hoveredZoneIndex < zoneCount) {
    targetZoneIndex = hoveredZoneIndex
  } else if (zoneCount > 1 && Math.abs(dx) >= stepX * 0.45) {
    const colShift = Math.round(dx / stepX)
    targetZoneIndex = Math.max(0, Math.min(zoneCount - 1, zoneIndex + colShift))
  }
  const sameZone = targetZoneIndex === zoneIndex
  let targetIndex
  if (hoveredIndex !== null && hoveredIndex !== undefined) {
    targetIndex = Math.max(0, hoveredIndex)
  } else if (sameZone) {
    const rowShift = Math.round(dy / stepY)
    targetIndex = Math.max(0, Math.min(Math.max(0, count - 1), index + rowShift))
  } else {
    targetIndex = Math.max(0, index + Math.round(dy / stepY))
  }
  return { zoneIndex: targetZoneIndex, index: targetIndex }
}

// Pure helper: build an accessible ARIA announcement string for an in-progress drag.
export function dragAnnouncement(active, overZone, overIndex) {
  if (!active) return ''
  const item = active.label || active.id
  const target = overZone ? `${overZone} #${(overIndex ?? 0) + 1}` : 'a drop zone'
  return `Dragging ${item} — drop on ${target} or press Escape to cancel`
}

function DropIndicator() {
  return (
    <Row w="fill" gap={0} align="center" motion="smooth" enter="fade" label="Drop position">
      <Col w={6} h={6} radius={3} bg="accent" />
      <Col grow h={2} radius={2} bg="accent" />
      <Col w={6} h={6} radius={3} bg="accent" />
    </Row>
  )
}

function makeStore(group) {
  const store = {
    group,
    active: null,
    overZone: null,
    overIndex: null,
    hoveredZone: null,
    selected: null,
    cancelled: false,
    zones: [],
    onDrop: null,
    onReorder: null,
    listeners: new Set(),
    notify() {
      for (const fn of store.listeners) fn()
    },
    subscribe(fn) {
      store.listeners.add(fn)
      return () => store.listeners.delete(fn)
    },
    registerZone(entry) {
      const i = store.zones.findIndex(z => z.id === entry.id)
      if (i >= 0) store.zones[i] = { ...store.zones[i], ...entry }
      else store.zones.push({ ...entry, seq: store.zones.length })
      store.zones.sort((a, b) => {
        const ao = a.order ?? a.seq
        const bo = b.order ?? b.seq
        return ao - bo
      })
    },
    unregisterZone(id) {
      const i = store.zones.findIndex(z => z.id === id)
      if (i >= 0) store.zones.splice(i, 1)
    },
    select(entry) {
      store.selected = entry ? { ...entry } : null
      store.notify()
    },
    clearSelection() {
      if (!store.selected) return
      store.selected = null
      store.notify()
    },
    startDrag(entry) {
      store.cancelled = false
      store.active = { ...entry, dx: 0, dy: 0, x: 0, y: 0 }
      store.overZone = entry.zone
      store.overIndex = entry.index
      store.hoveredZone = null
      store.selected = { id: entry.id, zone: entry.zone, index: entry.index, item: entry.item, label: entry.label }
      store.notify()
    },
    setOver(zoneId, index) {
      if (!store.active) return
      store.hoveredZone = zoneId
      store.overZone = zoneId
      if (index !== undefined && index !== null) store.overIndex = index
      store.notify()
    },
    moveDrag(dx, dy, x = 0, y = 0, w, h) {
      if (!store.active) return
      const a = store.active
      const itemH = a.itemH || h || 56
      const colW = a.colW || (w ? Math.max(180, w + 16) : 240)
      const zoneIndex = Math.max(0, store.zones.findIndex(z => z.id === a.zone))
      const hoveredZoneIndex = store.hoveredZone ? store.zones.findIndex(z => z.id === store.hoveredZone) : -1
      const currentZone = store.zones[zoneIndex]
      const target = computeDropTarget({
        dx,
        dy,
        index: a.index,
        count: currentZone?.count ?? 1,
        zoneIndex,
        zoneCount: Math.max(1, store.zones.length),
        itemH,
        colW,
        hoveredZoneIndex: hoveredZoneIndex >= 0 ? hoveredZoneIndex : null,
      })
      const targetZoneObj = store.zones[target.zoneIndex]
      const targetZoneId = targetZoneObj ? targetZoneObj.id : a.zone
      const maxIdx = targetZoneId === a.zone ? Math.max(0, (targetZoneObj?.count ?? 1) - 1) : (targetZoneObj?.count ?? 0)
      const clampedIdx = Math.max(0, Math.min(maxIdx, target.index))
      store.active = { ...a, dx, dy, x, y }
      store.overZone = targetZoneId
      store.overIndex = clampedIdx
      store.notify()
    },
    commitDrop(payload) {
      const targetZone = store.zones.find(z => z.id === payload.toZone)
      if (targetZone?.accepts && !targetZone.accepts(payload.item, payload)) return false
      if (payload.fromZone === payload.toZone && payload.fromIndex === payload.toIndex) return false
      targetZone?.onDrop?.(payload)
      store.onDrop?.(payload)
      if (payload.fromZone === payload.toZone) store.onReorder?.(payload)
      return true
    },
    endDrag() {
      if (store.cancelled) {
        store.cancelled = false
        return
      }
      if (!store.active) return
      const a = store.active
      const toZone = store.overZone ?? a.zone
      const targetZone = store.zones.find(z => z.id === toZone)
      const toIndex = store.overIndex ?? (toZone === a.zone ? a.index : targetZone?.count ?? 0)
      const payload = {
        id: a.id,
        item: a.item,
        label: a.label,
        fromZone: a.zone,
        toZone,
        fromIndex: a.index,
        toIndex,
      }
      store.active = null
      store.overZone = null
      store.overIndex = null
      store.hoveredZone = null
      const moved = store.commitDrop(payload)
      if (moved && store.selected && store.selected.id === a.id) {
        store.selected = { ...store.selected, zone: toZone, index: toIndex }
      }
      store.notify()
    },
    cancelDrag() {
      if (!store.active) return
      store.cancelled = true
      store.active = null
      store.overZone = null
      store.overIndex = null
      store.hoveredZone = null
      store.notify()
    },
    moveByKey(dir) {
      const sel = store.selected
      if (!sel) return false
      const zIdx = store.zones.findIndex(z => z.id === sel.zone)
      if (zIdx < 0) return false
      const curZone = store.zones[zIdx]
      let toZone = sel.zone
      let toIndex = sel.index
      if (dir === 'up') {
        if (sel.index <= 0) return false
        toIndex = sel.index - 1
      } else if (dir === 'down') {
        const max = Math.max(0, (curZone.count ?? 1) - 1)
        if (sel.index >= max) return false
        toIndex = sel.index + 1
      } else if (dir === 'left') {
        if (zIdx <= 0) return false
        const prev = store.zones[zIdx - 1]
        toZone = prev.id
        toIndex = Math.min(sel.index, prev.count ?? 0)
      } else if (dir === 'right') {
        if (zIdx >= store.zones.length - 1) return false
        const next = store.zones[zIdx + 1]
        toZone = next.id
        toIndex = Math.min(sel.index, next.count ?? 0)
      } else {
        return false
      }
      const payload = {
        id: sel.id,
        item: sel.item,
        label: sel.label,
        fromZone: sel.zone,
        toZone,
        fromIndex: sel.index,
        toIndex,
        via: 'keyboard',
      }
      const moved = store.commitDrop(payload)
      if (moved) {
        store.selected = { ...sel, zone: toZone, index: toIndex }
        store.notify()
      }
      return moved
    },
  }
  return store
}

function getStore(group = 'default') {
  let store = STORES.get(group)
  if (!store) STORES.set(group, store = makeStore(group))
  return store
}

export function useDnd(group = 'default') {
  const store = getStore(group)
  const [, setTick] = useState(0)
  useEffect(() => store.subscribe(() => setTick(n => n + 1)), [group])
  return {
    active: store.active,
    overZone: store.overZone,
    overIndex: store.overIndex,
    selected: store.selected,
    isDragging: !!store.active,
    zones: store.zones,
    select: store.select,
    clearSelection: store.clearSelection,
    startDrag: store.startDrag,
    moveDrag: store.moveDrag,
    endDrag: store.endDrag,
    cancelDrag: store.cancelDrag,
    setOver: store.setOver,
    moveByKey: store.moveByKey,
  }
}

export function DragProvider({ group = 'default', onDrop, onReorder, keyboard = true, showGhost = true, children, ...rest }) {
  const store = getStore(group)
  store.onDrop = onDrop
  store.onReorder = onReorder
  const dnd = useDnd(group)

  useKey('mod+up', () => { if (keyboard) store.moveByKey('up') })
  useKey('mod+down', () => { if (keyboard) store.moveByKey('down') })
  useKey('mod+left', () => { if (keyboard) store.moveByKey('left') })
  useKey('mod+right', () => { if (keyboard) store.moveByKey('right') })
  useKey('escape', () => { store.cancelDrag(); store.clearSelection() })

  const active = dnd.active
  const announcement = dragAnnouncement(active, dnd.overZone, dnd.overIndex)
  return (
    <Col w="fill" gap={8} {...rest}>
      {showGhost && active && (
        <Row w="fill" pad={[12, 8]} gap={10} bg="raised" border="accent" borderW={1.5} radius="control" shadow="card" enter="pop" label={announcement}>
          <Icon name="move" size={15} color="accent" />
          <Col grow gap={1}>
            <Text size="sm" weight={600} lines={1}>{`Moving "${active.label || active.id}"`}</Text>
            <Text size="xs" color="muted" lines={1}>{announcement}</Text>
          </Col>
          {dnd.overZone && <Badge tone="accent">{`-> ${dnd.overZone} #${(dnd.overIndex ?? 0) + 1}`}</Badge>}
          <Button size="sm" kind="quiet" label="Cancel drag" onPress={() => store.cancelDrag()}>Cancel</Button>
        </Row>
      )}
      {children}
    </Col>
  )
}

export function DropZone({ id, group = 'default', order, count = 0, accepts, onDrop, label, emptyLabel = 'Drop here', gap = 8, pad = 10, children, ...rest }) {
  const store = getStore(group)
  store.registerZone({ id, order, count, onDrop, accepts })
  useEffect(() => () => store.unregisterZone(id), [group, id])
  const dnd = useDnd(group)
  const s = useStyle()

  const active = dnd.active
  const canDrop = !accepts || !active || accepts(active.item, active)
  const isOver = !!active && dnd.overZone === id && canDrop
  const showEndIndicator = isOver && (dnd.overIndex ?? 0) >= count

  return (
    <Col
      w="fill"
      minH={72}
      gap={gap}
      pad={pad}
      radius="card"
      bg={isOver ? 'accent/10' : active && canDrop ? 'surface' : undefined}
      border={isOver ? 'accent' : active && canDrop ? 'muted' : 'line'}
      borderW={isOver ? Math.max(2, s.line) : s.line}
      motion="smooth"
      label={label ?? `Drop zone ${id}`}
      onHover={e => {
        if (active && canDrop && e.in) store.setOver(id, dnd.overZone === id ? dnd.overIndex : count)
      }}
      onPress={dnd.selected && dnd.selected.zone !== id && canDrop ? () => {
        const sel = dnd.selected
        const payload = { id: sel.id, item: sel.item, label: sel.label, fromZone: sel.zone, toZone: id, fromIndex: sel.index, toIndex: count, via: 'press' }
        if (store.commitDrop(payload)) store.select({ ...sel, zone: id, index: count })
      } : undefined}
      {...rest}
    >
      {children}
      {showEndIndicator && <DropIndicator />}
      {count === 0 && (
        <Row w="fill" h={44} justify="center" radius="control" border="line" borderW={1} bg={isOver ? 'accent/15' : 'surface/50'}>
          <Text size="sm" color={isOver ? 'accent' : 'muted'}>{isOver ? `Drop into ${label || id}` : emptyLabel}</Text>
        </Row>
      )}
    </Col>
  )
}

export function Draggable({ id, zone, index = 0, item, label, group = 'default', itemH = 56, colW = 240, disabled = false, showHandle = true, onPress, children, ...rest }) {
  const store = getStore(group)
  const dnd = useDnd(group)
  const s = useStyle()

  const isDragging = dnd.active?.id === id
  const isSelected = dnd.selected?.id === id
  const isDropBefore = !!dnd.active && dnd.active.id !== id && dnd.overZone === zone && dnd.overIndex === index

  const handleDrag = e => {
    if (disabled) return
    if (e.phase === 'start') {
      store.startDrag({ id, zone, index, item, label: label ?? String(id), itemH, colW })
    } else if (e.phase === 'move') {
      if (store.cancelled) return
      if (!store.active) store.startDrag({ id, zone, index, item, label: label ?? String(id), itemH, colW })
      store.moveDrag(e.dx, e.dy, e.x, e.y, e.w, e.h)
    } else if (e.phase === 'end') {
      store.endDrag()
    }
  }

  const dragLabel = isDragging
    ? dragAnnouncement(dnd.active, dnd.overZone, dnd.overIndex)
    : (label ? `Drag ${label}` : `Drag ${id}`)

  return (
    <Col w="fill" gap={4}>
      {isDropBefore && <DropIndicator />}
      <Row
        w="fill"
        gap={8}
        pad={showHandle ? [8, 6] : 0}
        radius="control"
        bg={isDragging ? 'raised' : undefined}
        border={isDragging || isSelected ? 'accent' : undefined}
        borderW={isDragging || isSelected ? Math.max(1.5, s.line) : undefined}
        opacity={isDragging ? 0.45 : disabled ? 0.5 : 1}
        cursor={disabled ? undefined : 'grab'}
        label={dragLabel}
        motion="smooth"
        onDrag={disabled ? undefined : handleDrag}
        onPress={disabled ? undefined : () => {
          store.select({ id, zone, index, item, label: label ?? String(id) })
          onPress?.()
        }}
        {...rest}
      >
        {showHandle && (
          <Col w="hug" pad={[2, 4]} align="center" justify="center">
            <Icon name="move" size={14} color={isDragging || isSelected ? 'accent' : 'muted'} />
          </Col>
        )}
        <Col grow gap={0}>{children}</Col>
      </Row>
    </Col>
  )
}
