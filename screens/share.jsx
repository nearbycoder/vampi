import { ago, count } from 'kit/words'

// Scoped Single-Page Multiplayer & Sharing: create 130-bit guest invite links with QR codes,
// toggle Read-only vs Can-edit, see live collaborator presence avatars, and revoke access instantly.
export const page = { title: 'Share', icon: 'users', about: 'Share a single page with scoped guest links and live presence' }

const T = 1798018860000
const HOUR = 3600_000
const DAY = 24 * HOUR

export const samples = {
  pages: [
    { id: 'board', path: 'pages/board', title: 'Launch board', icon: 'board', order: 1 },
    { id: 'reading', path: 'pages/reading', title: 'Reading list', icon: 'book', order: 2 },
  ],
  shares: [
    { id: 'sh-1', page: 'board', page_title: 'Launch board', label: 'Alex', mode: 'edit', created_ms: T - 15 * 60000, expired: false },
    { id: 'sh-2', page: 'board', page_title: 'Launch board', label: 'Sam', mode: 'read', created_ms: T - 3 * HOUR, expires_ms: T + 21 * HOUR, expired: false },
  ],
  presence: [
    { id: 'd1:c1', page: 'board', device: 'd1', name: 'You', color: '#2e90fa', x: 180, y: 120, selection: 'card-4', at_ms: T - 2000 },
    { id: 'share:sh-1:g1', page: 'board', device: 'share:sh-1', name: 'Alex', color: '#12b76a', x: 420, y: 260, selection: 'card-7', at_ms: T - 1000 },
  ],
  share_invite: [
    { id: 'sh-1', page: 'board', title: 'Launch board', label: 'Alex', mode: 'edit', link: 'http://192.168.1.20:1897/#share=vs_AAAAAAAAAAAAAAAAAAAAAAAAAA&page=board', qr: [[1, 1, 1, 0, 1], [1, 0, 1, 1, 0], [1, 1, 1, 0, 1], [0, 1, 0, 1, 0], [1, 0, 1, 1, 1]], created_ms: T - 15 * 60000 },
  ],
}

// Renders a QR matrix (rows of 0 and 1 from coven/qr.blood) cleanly as SVG paths.
export function QrCode({ rows, size = 148 }) {
  if (!Array.isArray(rows) || rows.length === 0) return null
  const n = rows.length
  const quiet = 2
  const total = n + quiet * 2
  const cell = size / total
  let d = ''
  for (let y = 0; y < n; y++) {
    const row = rows[y] ?? []
    for (let x = 0; x < row.length; x++) {
      if (row[x]) {
        const px = ((x + quiet) * cell).toFixed(2)
        const py = ((y + quiet) * cell).toFixed(2)
        const c = (cell + 0.08).toFixed(2)
        d += `M${px} ${py}h${c}v${c}h-${c}z`
      }
    }
  }
  return (
    <Col w={size} h={size} radius="control" bg="#ffffff" border="line" clip>
      <Draw w={size} h={size} bg="#ffffff">
        <Path d={d} fill="#111111" />
      </Draw>
    </Col>
  )
}

export function PresenceStrip({ presence }) {
  const s = useStyle()
  if (!presence.length) {
    return (
      <Row w="fill" gap={8} pad={[12, 14]} radius="control" bg="surface" border="line" borderW={s.line}>
        <Dot tone="muted" size={8} />
        <Text size="sm" color="muted">No active collaborators on this page right now.</Text>
      </Row>
    )
  }
  return (
    <Row w="fill" gap={10} pad={[10, 14]} radius="control" bg="surface" border="line" borderW={s.line} wrap>
      <Row gap={6}>
        <Dot tone="good" size={8} />
        <Text size="xs" weight={s.weights.label} color="muted">{`${count(presence.length, 'person', 'people')} live`}</Text>
      </Row>
      <Row gap={8} wrap grow>
        {presence.map(p => (
          <Row key={p.id} w="hug" gap={6} pad={[4, 10, 4, 4]} radius="pill" bg="bg" border="line" borderW={s.line}>
            <Avatar name={p.name || '?'} size={22} color={p.color || 'accent'} />
            <Text size="xs" weight={500} lines={1}>{p.name || 'Guest'}</Text>
            {p.selection ? <Text size="xs" color="muted" lines={1}>{`· ${p.selection}`}</Text> : null}
          </Row>
        ))}
      </Row>
    </Row>
  )
}

export function InviteCard({ invite }) {
  const s = useStyle(), phone = screen.narrow
  const [copied, setCopied] = useState(false)
  useEffect(() => { setCopied(false) }, [invite?.link])
  if (!invite?.link) return null
  const copy = () => {
    app.copy(invite.link)
    app.notify(`Copied invite link for ${invite.label || 'Guest'}`)
    setCopied(true)
  }
  return (
    <Card gap={16} pad={18}>
      <Row w="fill" gap={8}>
        <Icon name="link" size={16} color="accent" />
        <Text weight={s.weights.title} grow>{`Invite link for ${invite.label || 'Guest'}`}</Text>
        <Badge tone={invite.mode === 'edit' ? 'accent' : undefined}>{invite.mode === 'edit' ? 'Can edit' : 'Read-only'}</Badge>
      </Row>
      <Row w="fill" gap={20} align="start" wrap={phone}>
        {invite.qr?.length > 0 && <QrCode rows={invite.qr} size={phone ? 160 : 136} />}
        <Col grow gap={10} minW={220}>
          <Text size="xs" color="muted" leading={1.5}>Scoped strictly to this page and its `./*` records. Guests cannot see other pages, chats, settings, agents, or secrets.</Text>
          <Col w="fill" pad={10} radius="control" bg="bg" border="line" borderW={s.line}>
            <Text size="xs" font="mono" select lines={3}>{invite.link}</Text>
          </Col>
          <Row gap={8} wrap>
            <Button size="sm" kind={copied ? 'plain' : 'primary'} icon={copied ? 'check' : 'copy'} onPress={copy}>
              {copied ? 'Copied link' : 'Copy invite link'}
            </Button>
            {copied && <Badge tone="good" icon="check">Copied link</Badge>}
          </Row>
        </Col>
      </Row>
    </Card>
  )
}

export function CollaboratorRow({ share, shares, live }) {
  const s = useStyle(), phone = screen.narrow
  const toggleMode = next => shares.put(share.id, { mode: next })
  return (
    <Row w="fill" gap={12} pad={[12, 14]} border="line" borders="t" wrap={phone}>
      <Row grow gap={10} minW={180}>
        <Avatar name={share.label || 'G'} size={32} color={live?.color || 'accent'} />
        <Col grow gap={2}>
          <Row gap={6}>
            <Text size="sm" weight={s.weights.title} lines={1}>{share.label || 'Guest'}</Text>
            {live && <Badge tone="good">Live</Badge>}
            {share.expired && <Badge tone="bad">Expired</Badge>}
          </Row>
          <Text size="xs" color="muted" lines={1}>
            {`${share.page_title || share.page} · shared ${ago(share.created_ms)}${share.expires_ms ? ` · expires ${ago(share.expires_ms)}` : ''}`}
          </Text>
        </Col>
      </Row>
      <Row gap={8}>
        <Choice size="sm" value={share.mode} onChange={toggleMode} options={[{ value: 'read', label: 'Read-only' }, { value: 'edit', label: 'Can edit' }]} />
        <Trusted do={{ revoke_share: share.id }} size="sm" kind="danger" label="Revoke" />
      </Row>
    </Row>
  )
}

export const EXPIRY_OPTIONS = [
  { value: 'never', label: 'Never' },
  { value: '24h', label: '24 hours' },
  { value: '7d', label: '7 days' },
  { value: '30d', label: '30 days' },
]

export default function ShareScreen() {
  const s = useStyle(), phone = screen.narrow
  const pages = useRecords('pages', { sort: 'order' }).filter(p => !p.ships)
  const [picked, setPicked] = useState(app.params?.page || '')
  const target = picked || pages[0]?.id || ''
  const [label, setLabel] = useState('')
  const [mode, setMode] = useState('read')
  const [expiry, setExpiry] = useState('never')

  const shares = useRecords('shares')
  const pageShares = target ? shares.filter(x => x.page === target) : shares
  const presence = useRecords('presence', target ? { where: { page: target } } : {})
  const invite = useRecords('share_invite')[0]

  const expiresMs = useMemo(() => {
    const t = now()
    if (expiry === '24h') return t + DAY
    if (expiry === '7d') return t + 7 * DAY
    if (expiry === '30d') return t + 30 * DAY
    return undefined
  }, [expiry])

  const activeByShare = new Map()
  for (const p of presence) {
    if (String(p.device ?? '').startsWith('share:')) activeByShare.set(String(p.device).slice(6), p)
  }

  return (
    <Page title="Share page" about="Invite guests to collaborate on one page with strict isolation and live presence" maxW={820}>
      {pages.length === 0 ? (
        <Empty icon="users" title="No pages to share yet">Create a page or install one from the Gallery first.</Empty>
      ) : (
        <Col w="fill" gap={20}>
          <Field label="Shared page">
            <Select value={target} onChange={setPicked} options={pages.map(p => ({ value: p.id, label: p.title || p.id }))} />
          </Field>

          <PresenceStrip presence={presence} />

          <Card gap={16} pad={18}>
            <Text weight={s.weights.title}>New invite link</Text>
            <Row w="fill" gap={12} wrap={phone} align="end">
              <Field label="Collaborator" grow>
                <Input label="Collaborator name" placeholder="Alex" value={label} onChange={setLabel} />
              </Field>
              <Field label="Access" w={phone ? 'fill' : 210}>
                <Choice wide value={mode} onChange={setMode} options={[{ value: 'read', label: 'Read-only' }, { value: 'edit', label: 'Can edit' }]} />
              </Field>
            </Row>
            <Field label="Expires">
              <Choice size="sm" wide={phone} value={expiry} onChange={setExpiry} options={EXPIRY_OPTIONS} />
            </Field>
            <Row w="fill" gap={10} wrap={phone}>
              <Trusted
                key={`${target}-${label}-${mode}-${expiry}`}
                do={{ share: target, label: label.trim() || 'Guest', mode, expires_ms: expiresMs }}
                kind="primary"
                off={!target}
                label="Generate invite link"
              />
              <Text size="xs" color="muted" grow>Creates a 130-bit token stored only in private server metadata, bound strictly to `{target || 'page'}/*`.</Text>
            </Row>
          </Card>

          {invite && (!target || invite.page === target) && <InviteCard invite={invite} />}

          <Section title={`Active collaborators (${pageShares.length})`}>
            {pageShares.length === 0 ? (
              <Card pad={18}><Text size="sm" color="muted">Nobody has an invite link for this page yet.</Text></Card>
            ) : (
              <Col w="fill" gap={0} radius="card" bg="surface" border="line" borderW={s.line} clip>
                {pageShares.map(sh => (
                  <CollaboratorRow key={sh.id} share={sh} shares={shares} live={activeByShare.get(sh.id)} />
                ))}
              </Col>
            )}
          </Section>
        </Col>
      )}
    </Page>
  )
}

export const states = {
  empty: { records: { shares: [], presence: [], share_invite: [] } },
}
