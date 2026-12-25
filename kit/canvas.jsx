// Infinite spatial canvas & node graph: pan/zoom (0.25x-3x), snap-to-grid draggable nodes, cubic bezier edges, and minimap.

export const MIN_ZOOM = 0.25
export const MAX_ZOOM = 3

export function clampZoom(z) {
  return Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Number(z) || 1))
}

export function snapToGrid(value, grid = 20) {
  if (!grid || grid <= 0) return Math.round(value)
  return Math.round(value / grid) * grid
}

export function screenToWorld(sx, sy, viewport) {
  const z = clampZoom(viewport?.zoom ?? 1)
  return {
    x: (sx - (viewport?.x ?? 0)) / z,
    y: (sy - (viewport?.y ?? 0)) / z,
  }
}

export function worldToScreen(wx, wy, viewport) {
  const z = clampZoom(viewport?.zoom ?? 1)
  return {
    x: wx * z + (viewport?.x ?? 0),
    y: wy * z + (viewport?.y ?? 0),
  }
}

export function zoomAtPoint(viewport, factor, cx, cy) {
  const prevZoom = clampZoom(viewport.zoom)
  const nextZoom = clampZoom(prevZoom * factor)
  if (nextZoom === prevZoom) return { ...viewport, zoom: prevZoom }
  const wx = (cx - viewport.x) / prevZoom
  const wy = (cy - viewport.y) / prevZoom
  return {
    x: cx - wx * nextZoom,
    y: cy - wy * nextZoom,
    zoom: nextZoom,
  }
}

export function nodePortPosition(node, side = 'out') {
  const w = node.w ?? 180
  const h = node.h ?? 74
  return {
    x: side === 'in' ? node.x : node.x + w,
    y: node.y + h / 2,
  }
}

// Smooth cubic bezier connector SVG path between (x1, y1) and (x2, y2).
export function bezierEdgePath(x1, y1, x2, y2) {
  const dx = Math.abs(x2 - x1)
  const bend = Math.max(44, Math.min(220, dx * 0.48 + Math.abs(y2 - y1) * 0.12))
  const c1x = x1 + bend
  const c2x = x2 - bend
  const r = n => Math.round(n * 10) / 10
  return `M${r(x1)} ${r(y1)} C${r(c1x)} ${r(y1)} ${r(c2x)} ${r(y2)} ${r(x2)} ${r(y2)}`
}

export function arrowHeadPath(x, y, size = 7) {
  const r = n => Math.round(n * 10) / 10
  return `M${r(x - size)} ${r(y - size * 0.65)} L${r(x)} ${r(y)} L${r(x - size)} ${r(y + size * 0.65)}`
}

export function computeBounds(nodes) {
  if (!Array.isArray(nodes) || nodes.length === 0) {
    return { minX: -120, minY: -80, maxX: 480, maxY: 320, width: 600, height: 400 }
  }
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
  for (const n of nodes) {
    const w = n.w ?? 180, h = n.h ?? 74
    if (n.x < minX) minX = n.x
    if (n.y < minY) minY = n.y
    if (n.x + w > maxX) maxX = n.x + w
    if (n.y + h > maxY) maxY = n.y + h
  }
  const pad = 80
  return {
    minX: minX - pad,
    minY: minY - pad,
    maxX: maxX + pad,
    maxY: maxY + pad,
    width: Math.max(240, maxX - minX + pad * 2),
    height: Math.max(180, maxY - minY + pad * 2),
  }
}

// Pure helper: arrange nodes into a clean evenly-spaced grid, optionally snapped to `grid`.
export function autoArrangeGrid(nodes, { cols, gapX = 60, gapY = 56, startX = 40, startY = 40, grid = 20, snap = true } = {}) {
  if (!Array.isArray(nodes) || nodes.length === 0) return []
  const colCount = Math.max(1, cols ?? Math.ceil(Math.sqrt(nodes.length)))
  let maxW = 180
  let maxH = 74
  for (const n of nodes) {
    const nw = n.w ?? 180
    const nh = n.h ?? 74
    if (nw > maxW) maxW = nw
    if (nh > maxH) maxH = nh
  }
  const stepX = maxW + gapX
  const stepY = maxH + gapY
  return nodes.map((n, i) => {
    const col = i % colCount
    const row = Math.floor(i / colCount)
    const rawX = startX + col * stepX
    const rawY = startY + row * stepY
    const x = snap ? snapToGrid(rawX, grid) : Math.round(rawX)
    const y = snap ? snapToGrid(rawY, grid) : Math.round(rawY)
    return { ...n, x, y }
  })
}

function buildGridPath(w, h, viewport, grid) {
  const step = Math.max(12, grid * viewport.zoom)
  if (step < 10) return ''
  const ox = ((viewport.x % step) + step) % step
  const oy = ((viewport.y % step) + step) % step
  const segs = []
  let count = 0
  for (let x = ox; x <= w && count < 120; x += step, count++) {
    const rx = Math.round(x * 10) / 10
    segs.push(`M${rx} 0V${Math.round(h)}`)
  }
  for (let y = oy; y <= h && count < 240; y += step, count++) {
    const ry = Math.round(y * 10) / 10
    segs.push(`M0 ${ry}H${Math.round(w)}`)
  }
  return segs.join('')
}

function Minimap({ nodes, edges, viewport, viewW, viewH, selectedId, onPanTo }) {
  const mapW = 160, mapH = 104
  const bounds = computeBounds(nodes)
  const scale = Math.min(mapW / bounds.width, mapH / bounds.height)
  const offX = (mapW - bounds.width * scale) / 2 - bounds.minX * scale
  const offY = (mapH - bounds.height * scale) / 2 - bounds.minY * scale
  const mx = wx => wx * scale + offX
  const my = wy => wy * scale + offY

  const topLeft = screenToWorld(0, 0, viewport)
  const botRight = screenToWorld(viewW, viewH, viewport)
  const vx = mx(topLeft.x)
  const vy = my(topLeft.y)
  const vw = Math.max(10, (botRight.x - topLeft.x) * scale)
  const vh = Math.max(8, (botRight.y - topLeft.y) * scale)

  const byId = new Map(nodes.map(n => [n.id, n]))
  const jump = e => {
    const wx = (e.x - offX) / scale
    const wy = (e.y - offY) / scale
    onPanTo(viewW / 2 - wx * viewport.zoom, viewH / 2 - wy * viewport.zoom)
  }

  return (
    <Col w={mapW + 8} h={mapH + 8} pad={4} bg="surface/90" border="line" borderW={1} radius="control" shadow="card" clip>
      <Draw w={mapW} h={mapH} label="Canvas minimap" cursor="pointer" onPress={jump} onDrag={jump}>
        <Rect x={0} y={0} w={mapW} h={mapH} fill="bg/60" r={4} />
        {edges.map(edge => {
          const a = byId.get(edge.from), b = byId.get(edge.to)
          if (!a || !b) return null
          const p1 = nodePortPosition(a, 'out'), p2 = nodePortPosition(b, 'in')
          return <Line key={edge.id ?? `${edge.from}-${edge.to}`} x1={mx(p1.x)} y1={my(p1.y)} x2={mx(p2.x)} y2={my(p2.y)} stroke="muted/60" strokeW={1} />
        })}
        {nodes.map(n => (
          <Rect
            key={n.id}
            x={mx(n.x)}
            y={my(n.y)}
            w={Math.max(6, (n.w ?? 180) * scale)}
            h={Math.max(4, (n.h ?? 74) * scale)}
            r={2}
            fill={n.id === selectedId ? 'accent' : n.color ?? 'text/70'}
          />
        ))}
        <Rect x={vx} y={vy} w={vw} h={vh} r={2} fill="accent/15" stroke="accent" strokeW={1.2} />
      </Draw>
    </Col>
  )
}

export function Canvas({
  nodes = [],
  edges = [],
  selectedId: controlledSelected,
  onSelect,
  onNodeMove,
  onNodesChange,
  onAddNode,
  onConnect,
  onEdgeRemove,
  onNodeRemove,
  onDeleteNode,
  grid = 20,
  snap: initialSnap = true,
  w = 'fill',
  h = 520,
  showMinimap = true,
  showGrid = true,
  renderNode,
  ...rest
}) {
  const s = useStyle()
  const [viewport, setViewport] = useState({ x: 40, y: 40, zoom: 1 })
  const [localSelected, setLocalSelected] = useState(null)
  const [connectingFrom, setConnectingFrom] = useState(null)
  const [snapOn, setSnapOn] = useState(initialSnap)
  const panOrigin = useRef(null)
  const dragOrigin = useRef(null)
  const sizeRef = useRef({ w: typeof w === 'number' ? w : Math.min(960, screen.width - 48), h: typeof h === 'number' ? h : 520 })

  const selectedId = controlledSelected !== undefined ? controlledSelected : localSelected
  const setSelected = id => {
    if (controlledSelected === undefined) setLocalSelected(id)
    onSelect?.(id)
  }
  const deleteHandler = onDeleteNode ?? onNodeRemove

  const byId = new Map(nodes.map(n => [n.id, n]))

  const handlePan = e => {
    if (e.phase === 'start') {
      panOrigin.current = { x: viewport.x, y: viewport.y }
    } else if (e.phase === 'move') {
      const base = panOrigin.current ?? { x: viewport.x, y: viewport.y }
      setViewport({ ...viewport, x: base.x + e.dx, y: base.y + e.dy })
    } else if (e.phase === 'end') {
      panOrigin.current = null
    }
  }

  const handleWheel = e => {
    const cx = e.x ?? sizeRef.current.w / 2
    const cy = e.y ?? sizeRef.current.h / 2
    if (e.zoom && e.zoom !== 1) {
      setViewport(v => zoomAtPoint(v, e.zoom, cx, cy))
    } else if (e.dy) {
      const factor = Math.exp(-e.dy * 0.0025)
      setViewport(v => zoomAtPoint(v, factor, cx, cy))
    } else if (e.dx) {
      setViewport(v => ({ ...v, x: v.x - e.dx }))
    }
  }

  const zoomStep = factor => {
    setViewport(v => zoomAtPoint(v, factor, sizeRef.current.w / 2, sizeRef.current.h / 2))
  }

  const resetView = () => {
    setViewport({ x: 40, y: 40, zoom: 1 })
  }

  const handleAutoArrange = () => {
    if (!nodes.length) return
    const arranged = autoArrangeGrid(nodes, { grid, snap: snapOn })
    if (onNodesChange) {
      onNodesChange(arranged)
    } else if (onNodeMove) {
      for (const n of arranged) onNodeMove(n.id, n.x, n.y)
    }
  }

  useKey(['+', '='], () => zoomStep(1.25))
  useKey(['-', '_'], () => zoomStep(0.8))
  useKey('0', () => resetView())
  useKey(['delete', 'backspace'], () => {
    if (selectedId && deleteHandler) {
      deleteHandler(selectedId)
      setSelected(null)
    }
  })

  const fitView = () => {
    const bounds = computeBounds(nodes)
    const vw = Math.max(240, sizeRef.current.w)
    const vh = Math.max(200, sizeRef.current.h)
    const z = clampZoom(Math.min(vw / bounds.width, vh / bounds.height, 1.25))
    const cx = (bounds.minX + bounds.maxX) / 2
    const cy = (bounds.minY + bounds.maxY) / 2
    setViewport({ x: vw / 2 - cx * z, y: vh / 2 - cy * z, zoom: z })
  }

  const handleNodeDrag = (node, e) => {
    if (e.phase === 'start') {
      dragOrigin.current = { id: node.id, x: node.x, y: node.y }
      setSelected(node.id)
      return
    }
    if (e.phase === 'move' || e.phase === 'end') {
      const base = dragOrigin.current?.id === node.id ? dragOrigin.current : { x: node.x, y: node.y }
      const rawX = base.x + e.dx / viewport.zoom
      const rawY = base.y + e.dy / viewport.zoom
      const nx = snapOn ? snapToGrid(rawX, grid) : Math.round(rawX)
      const ny = snapOn ? snapToGrid(rawY, grid) : Math.round(rawY)
      if (e.phase === 'end') dragOrigin.current = null
      onNodeMove?.(node.id, nx, ny)
      if (onNodesChange) {
        onNodesChange(nodes.map(n => (n.id === node.id ? { ...n, x: nx, y: ny } : n)))
      }
    }
  }

  const handleAdd = () => {
    const center = screenToWorld(sizeRef.current.w / 2, sizeRef.current.h / 2, viewport)
    const x = snapOn ? snapToGrid(center.x - 90, grid) : Math.round(center.x - 90)
    const y = snapOn ? snapToGrid(center.y - 36, grid) : Math.round(center.y - 36)
    onAddNode?.({ x, y })
  }

  const finishConnect = targetId => {
    if (connectingFrom && connectingFrom !== targetId) {
      onConnect?.({ from: connectingFrom, to: targetId })
    }
    setConnectingFrom(null)
  }

  const canvasH = typeof h === 'number' ? h : 520

  return (
    <Stack
      w={w}
      h={h}
      bg="bg"
      border="line"
      borderW={s.line}
      radius="card"
      clip
      onWheel={handleWheel}
      {...rest}
    >
      {/* Pan surface + grid + cubic bezier edge layer */}
      <Draw
        x={0}
        y={0}
        w="fill"
        h={canvasH}
        label="Spatial canvas"
        cursor="grab"
        onDrag={handlePan}
        onPress={() => { setSelected(null); setConnectingFrom(null) }}
        onWheel={handleWheel}
      >
        {({ w: dw, h: dh }) => {
          sizeRef.current = { w: dw, h: dh }
          const gridD = showGrid ? buildGridPath(dw, dh, viewport, grid) : ''
          return (
            <>
              {gridD && <Path d={gridD} stroke="line/45" strokeW={1} />}
              {edges.map(edge => {
                const a = byId.get(edge.from), b = byId.get(edge.to)
                if (!a || !b) return null
                const p1 = worldToScreen(nodePortPosition(a, 'out').x, nodePortPosition(a, 'out').y, viewport)
                const p2 = worldToScreen(nodePortPosition(b, 'in').x, nodePortPosition(b, 'in').y, viewport)
                const d = bezierEdgePath(p1.x, p1.y, p2.x, p2.y)
                const isHot = edge.from === selectedId || edge.to === selectedId
                const stroke = edge.color ?? (isHot ? 'accent' : 'muted')
                return (
                  <Fragment key={edge.id ?? `${edge.from}-${edge.to}`}>
                    <Path
                      d={d}
                      stroke={stroke}
                      strokeW={Math.max(1.5, (isHot ? 2.4 : 1.8) * Math.min(1.4, viewport.zoom))}
                      onPress={onEdgeRemove ? () => onEdgeRemove(edge) : undefined}
                    />
                    <Path d={arrowHeadPath(p2.x, p2.y, Math.max(5, 7 * Math.min(1.3, viewport.zoom)))} stroke={stroke} strokeW={1.8} />
                    {edge.label && (
                      <Label x={(p1.x + p2.x) / 2} y={(p1.y + p2.y) / 2 - 8} size={11} color="muted" anchor="center">
                        {edge.label}
                      </Label>
                    )}
                  </Fragment>
                )
              })}
            </>
          )
        }}
      </Draw>

      {/* Draggable nodes positioned in screen coordinates */}
      {nodes.map(node => {
        const pos = worldToScreen(node.x, node.y, viewport)
        const nw = Math.max(96, Math.round((node.w ?? 180) * viewport.zoom))
        const nh = Math.max(44, Math.round((node.h ?? 74) * viewport.zoom))
        const isSelected = node.id === selectedId
        const isConnectSource = connectingFrom === node.id
        const isConnectTarget = connectingFrom && connectingFrom !== node.id
        return (
          <Stack key={node.id} x={Math.round(pos.x)} y={Math.round(pos.y)} w={nw} h={nh}>
            <Col
              x={0}
              y={0}
              w={nw}
              h={nh}
              pad={Math.max(6, Math.round(10 * viewport.zoom))}
              gap={4}
              bg="surface"
              border={isSelected || isConnectSource ? 'accent' : isConnectTarget ? 'good' : 'line'}
              borderW={isSelected || isConnectSource || isConnectTarget ? 2 : Math.max(1, s.line)}
              radius="control"
              shadow="card"
              cursor="grab"
              label={node.title ? `Node ${node.title}` : `Node ${node.id}`}
              onPress={() => {
                if (isConnectTarget) finishConnect(node.id)
                else setSelected(node.id)
              }}
              onDrag={e => handleNodeDrag(node, e)}
            >
              {renderNode ? renderNode(node, { selected: isSelected, zoom: viewport.zoom }) : (
                <>
                  <Row w="fill" gap={6} align="center">
                    <Icon name={node.icon ?? 'box'} size={Math.max(11, Math.round(14 * viewport.zoom))} color={node.color ?? (isSelected ? 'accent' : 'muted')} />
                    <Text size={Math.max(11, Math.round(13 * viewport.zoom))} weight={600} lines={1} grow>{node.title || node.id}</Text>
                  </Row>
                  {node.about && viewport.zoom >= 0.55 && (
                    <Text size={Math.max(10, Math.round(11 * viewport.zoom))} color="muted" lines={2}>{node.about}</Text>
                  )}
                </>
              )}
            </Col>
            {/* Input port (left) */}
            <Col
              x={-6}
              y={Math.round(nh / 2 - 6)}
              w={12}
              h={12}
              radius={6}
              bg={isConnectTarget ? 'good' : 'raised'}
              border={isConnectTarget ? 'good' : 'muted'}
              borderW={1.5}
              label={`Connect into ${node.title || node.id}`}
              cursor="pointer"
              onPress={() => isConnectTarget ? finishConnect(node.id) : setSelected(node.id)}
            />
            {/* Output port (right) */}
            <Col
              x={nw - 6}
              y={Math.round(nh / 2 - 6)}
              w={12}
              h={12}
              radius={6}
              bg={isConnectSource ? 'accent' : 'raised'}
              border={isConnectSource ? 'accent' : 'muted'}
              borderW={1.5}
              label={`Connect from ${node.title || node.id}`}
              cursor="pointer"
              onPress={() => setConnectingFrom(isConnectSource ? null : node.id)}
            />
          </Stack>
        )
      })}

      {/* Floating top-left controls */}
      <Row x={12} y={12} w="hug" pad={4} gap={4} bg="surface/90" border="line" borderW={s.line} radius="control" shadow="card">
        <Button size="sm" kind="quiet" icon="minus" label="Zoom out" tip="Zoom out (-)" onPress={() => zoomStep(0.8)} />
        <Button size="sm" kind={Math.round(viewport.zoom * 100) === 100 ? 'quiet' : 'plain'} label="Reset zoom" tip="Reset zoom to 100% (0)" onPress={() => setViewport(v => ({ ...v, zoom: 1 }))}>
          {`${Math.round(viewport.zoom * 100)}%`}
        </Button>
        <Button size="sm" kind="quiet" icon="plus" label="Zoom in" tip="Zoom in (+)" onPress={() => zoomStep(1.25)} />
        <Button size="sm" kind="quiet" icon="maximize" label="Fit view" tip="Fit all nodes" onPress={fitView} />
        {(onNodesChange || onNodeMove) && (
          <Button size="sm" kind="quiet" icon="layout" label="Auto-arrange grid" tip="Auto-arrange nodes in a grid" off={!nodes.length} onPress={handleAutoArrange} />
        )}
        <Button size="sm" kind={snapOn ? 'plain' : 'quiet'} icon="grid" label="Toggle snap to grid" tip={snapOn ? 'Snap to grid: on' : 'Snap to grid: off'} onPress={() => setSnapOn(!snapOn)} />
        {onAddNode && <Button size="sm" kind="primary" icon="plus" onPress={handleAdd}>Node</Button>}
        {selectedId && deleteHandler && (
          <Button size="sm" kind="danger" icon="trash" label="Remove selected node" tip="Delete selected node (Del)" onPress={() => { deleteHandler(selectedId); setSelected(null) }} />
        )}
      </Row>

      {/* Active connection hint */}
      {connectingFrom && (
        <Row x={12} y={56} w="hug" pad={[10, 6]} gap={8} bg="raised" border="accent" borderW={1} radius="control" shadow="card">
          <Icon name="link" size={14} color="accent" />
          <Text size="xs" weight={500}>{`Click another node's left port to connect from ${byId.get(connectingFrom)?.title ?? connectingFrom}`}</Text>
          <Button size="sm" kind="quiet" icon="close" label="Cancel connect" onPress={() => setConnectingFrom(null)} />
        </Row>
      )}

      {/* Corner minimap */}
      {showMinimap && (
        <Col x={Math.max(12, sizeRef.current.w - 180)} y={Math.max(12, canvasH - 124)} w="hug">
          <Minimap
            nodes={nodes}
            edges={edges}
            viewport={viewport}
            viewW={sizeRef.current.w}
            viewH={canvasH}
            selectedId={selectedId}
            onPanTo={(nx, ny) => setViewport(v => ({ ...v, x: nx, y: ny }))}
          />
        </Col>
      )}
    </Stack>
  )
}
