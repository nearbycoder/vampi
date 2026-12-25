// Devices: what is paired with this machine, active page shares, remote access, and what the machine is called.
import { useMachine, SettingsColumn, SettingGroup, SettingRow, SettingStatus, SettingActs, SettingFact, SettingLine, count } from 'screens/settings-parts'

export const page = { title: 'Devices', icon: 'phone', about: 'Pair devices, page shares, remote access' }

const ICONS = { phone: 'phone', tablet: 'tablet', laptop: 'laptop', desktop: 'monitor', browser: 'globe' }

export default function SettingsDevices() {
  const devices = useRecords('devices'), shares = useRecords('shares'), machine = useMachine(), order = d => d.this ? 0 : d.here ? 1 : 2
  return (
    <SettingsColumn title="Devices" about={`Everything lives on ${machine.name}. A paired device can do all that you can.`}>
      <PairDevice machine={machine} />
      <SettingGroup title={count(devices.length, 'device')}>
        {[...devices].sort((a, b) => order(a) - order(b)).map(d => <DeviceRow key={d.id} device={d} />)}
      </SettingGroup>
      <SharedPages shares={shares} />
      <MachineName machine={machine} />
      <RemoteAccess machine={machine} />
    </SettingsColumn>
  )
}

export function DeviceRow({ device: d }) {
  const rows = useRecords('devices'), [open, setOpen] = useState(false), [name, setName] = useState(null)
  const save = () => { if (name?.trim()) rows.put(d.id, { name: name.trim() }); setName(null) }
  const status = <SettingStatus tone={d.this || d.here ? 'good' : 'muted/50'}>{d.this ? 'This device' : d.here ? 'Connected' : d.seen ? `Last here ${d.seen}` : 'Not here yet'}</SettingStatus>
  return (
    <SettingRow icon={ICONS[d.sort] ?? 'monitor'} title={d.name} label={d.name} open={open} onPress={() => setOpen(!open)} end={!screen.narrow && status}
      about={screen.narrow ? <Col gap={4}><Text size="sm" color="muted">{d.app}</Text>{status}</Col> : d.app}>
      <Row w="fill" gap={8}><Input grow value={name ?? d.name} onChange={setName} onEnter={save} label="Name of the device" /><Button onPress={save} off={name === null || !name.trim() || name === d.name}>Rename</Button></Row>
      <Col w="fill" gap={8}><SettingFact label="Paired">{d.paired}</SettingFact>{d.seen && !d.here && <SettingFact label="Last here">{d.seen}</SettingFact>}</Col>
      {d.this ? <Text size="sm" color="muted">To remove this one, use another device.</Text> : (
        <Col w="fill" gap={10}><Text size="sm" color="muted">Removed, it loses access at once and needs a new code to come back.</Text><SettingActs><Trusted do={{ device: d.id, task: 'remove' }} kind="danger" /></SettingActs></Col>
      )}
    </SettingRow>
  )
}

export function PairDevice({ machine: m }) {
  const now = useNow(1000), left = (m.inviting_ms ?? 0) - now
  if (left > 0) return <PairingCode machine={m} left={left} />
  return (
    <SettingGroup>
      <Row w="fill" gap={16} pad={16} wrap={screen.narrow}>
        <Row grow gap={12} minW={220} align="start">
          <Icon name="plus" size={18} color="muted" />
          <Col grow gap={3}><Text weight={500}>Add a phone, tablet or computer</Text><Text size="sm" color="muted">You get a code to scan. It works once, for ten minutes.</Text></Col>
        </Row>
        <Trusted do={{ pair: true }} kind="primary" />
      </Row>
    </SettingGroup>
  )
}

// The client draws the code itself, so no page can read it.
export function PairingCode({ machine: m, left }) {
  const s = useStyle(), secs = Math.floor(left / 1000), clock = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`, side = screen.narrow ? Math.min(260, screen.width - 72) : 216
  return (
    <SettingGroup title="Pair a device" action={<Row gap={8}><Icon name="hourglass" size={14} color={secs < 60 ? 'warn' : 'muted'} /><Text size="sm" weight={500} color={secs < 60 ? 'warn' : 'muted'}>{clock}</Text></Row>}>
      <Row w="fill" gap={screen.narrow ? 20 : 28} pad={screen.narrow ? 20 : 24} align="start" wrap={screen.narrow} justify={screen.narrow ? 'center' : undefined}>
        <Trusted do={{ show: 'pairing' }} w={side} />
        <Col grow gap={18} minW={220}>
          {[['Scan it', "With the camera of the other device. The code opens Vampi there."], ['Or type it', 'In a Vampi app, press Add a machine and enter the code. In a browser, open the address first.']].map(([title, words]) => (
            <Col key={title} w="fill" gap={3}><Text weight={500}>{title}</Text><Text size="sm" color="muted">{words}</Text></Col>
          ))}
          <Row w="fill" gap={8} align="start"><Icon name="shield" size={15} color="muted" /><Text size="sm" color="muted" grow>Whoever uses it can do everything you can here. It works once.</Text></Row>
        </Col>
      </Row>
      {!m.open && <Col w="fill" gap={10} pad={16}><Text size="sm" color="muted">{`${m.name} answers only on the machine itself, so this pairs another browser there. To let in devices on your network, start it with:`}</Text><SettingLine>vampi --listen 0.0.0.0</SettingLine></Col>}
    </SettingGroup>
  )
}

export function SharedPages({ shares }) {
  return (
    <SettingGroup
      title="Shared pages"
      about="Scoped guest links limited to one page and its own records. Guests cannot see other pages, chats, settings, or keys."
      action={<Button size="sm" kind="quiet" icon="users" onPress={() => app.open('share')}>Manage shares</Button>}
    >
      {!shares.length ? (
        <Empty icon="users" title="No active page shares">Share a single page as Read-only or Can edit from any page or the Share screen.</Empty>
      ) : (
        shares.map(s => (
          <SettingRow
            key={s.id}
            icon="users"
            title={s.label || 'Guest'}
            about={s.page_title || s.page}
            under
            end={
              <Row gap={8} wrap>
                <Badge tone={s.mode === 'edit' ? 'accent' : undefined}>{s.mode === 'edit' ? 'Can edit' : 'Read-only'}</Badge>
                <Trusted do={{ revoke_share: s.id }} size="sm" kind="danger" label={`Revoke ${s.label || 'Guest'}`} />
              </Row>
            }
          />
        ))
      )}
    </SettingGroup>
  )
}

export function RemoteAccess({ machine: m }) {
  const addr = String(m.address ?? '')
  const isTailscale = Boolean(m.tailscale || addr.includes('.ts.net') || addr.startsWith('https://'))
  const portMatch = addr.match(/:(\d+)/)
  const port = portMatch ? portMatch[1] : '1897'
  const statusTone = isTailscale || m.open ? 'good' : 'muted/50'
  const statusWords = isTailscale ? 'Tailscale HTTPS active' : m.open ? 'Private network reachable' : 'This machine only'
  return (
    <SettingGroup title="Remote access" about="Reach Vampi from phones and laptops over Tailscale, WireGuard, or a trusted local network without exposing it to the open internet.">
      <SettingRow
        icon="globe"
        title="Network status"
        about={isTailscale ? 'Encrypted over your tailnet.' : m.open ? 'Listening on your private network. Use Tailscale Serve for zero-config HTTPS.' : 'Bind to your private interface or expose over Tailscale Serve.'}
        end={<SettingStatus tone={statusTone}>{statusWords}</SettingStatus>}
        under
      />
      <Col w="fill" gap={10} pad={16}>
        <Text size="xs" color="muted">Listen on your local or Tailscale network and print a pairing link:</Text>
        <SettingLine>{`vampi --listen 0.0.0.0 --port ${port} --pair`}</SettingLine>
        <Text size="xs" color="muted">Publish a private HTTPS URL on your tailnet with Tailscale Serve:</Text>
        <SettingLine>{`tailscale serve --bg ${port}`}</SettingLine>
      </Col>
    </SettingGroup>
  )
}

export function MachineName({ machine: m }) {
  const rows = useRecords('machine'), [name, setName] = useState(null)
  const save = () => { if (name?.trim()) rows.put('here', { name: name.trim() }); setName(null) }
  return (
    <SettingGroup title="This machine">
      <Col w="fill" gap={16} pad={16}>
        <Field label="Name" help="What your devices call it."><Row w="fill" gap={8}><Input grow value={name ?? m.name} onChange={setName} onEnter={save} label="Name of the machine" /><Button onPress={save} off={name === null || !name.trim() || name === m.name}>Rename</Button></Row></Field>
        <Col w="fill" gap={8}>
          <SettingFact label="Address"><Text size="sm" mono select>{m.address ?? ''}</Text></SettingFact>
          <SettingFact label="Reached by">{m.open ? 'Paired devices on your network' : 'This machine only'}</SettingFact>
        </Col>
      </Col>
    </SettingGroup>
  )
}

const NOW = Date.UTC(2026, 11, 23, 9, 41)
export const samples = {
  machine: [{ id: 'here', name: 'Studio', address: 'http://192.168.1.20:1897', open: true, inviting_ms: 0 }],
  devices: [
    { id: 'd1', name: 'MacBook', sort: 'laptop', app: 'Vampi for macOS 0.6', this: true, here: true, paired: '4 November, first' }, { id: 'd2', name: 'Pixel 9', sort: 'phone', app: 'Vampi for Android 0.6', here: true, paired: '6 November, by MacBook' },
    { id: 'd3', name: 'Kitchen tablet', sort: 'tablet', app: 'Safari on iPad', seen: 'yesterday at 19:20', paired: '1 December, by Pixel 9' }, { id: 'd4', name: 'Work computer', sort: 'browser', app: 'Firefox on Windows', seen: '3 weeks ago', paired: '20 November, by MacBook' },
  ],
  shares: [
    { id: 'sh-1', page: 'board', page_title: 'Launch board', label: 'Alex', mode: 'edit' },
    { id: 'sh-2', page: 'reading', page_title: 'Reading list', label: 'Sam', mode: 'read' },
  ],
}
const inviting = f => ({ records: { machine: [{ ...samples.machine[0], inviting_ms: NOW + 522e3, ...f }] } })
export const states = {
  pairing: inviting({}), 'pairing, not on the network': inviting({ open: false, address: 'http://127.0.0.1:1897', inviting_ms: NOW + 41e3 }),
  'one open': { press: ['Kitchen tablet'] }, 'only this one': { records: { devices: samples.devices.slice(0, 1) }, press: ['MacBook'] },
}
