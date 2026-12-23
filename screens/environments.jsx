// The machines this device is connected to: the name on top of the frame, the menu under it, and a page of them.
import { footRadius } from 'kit/layout'

export const page = { title: 'Environments', icon: 'server', about: 'The machines this device is connected to' }
export const samples = {
  session: [{ id: 'this', env: 'studio', env_name: 'Studio', url: 'studio.local:1897', link: 'online' }],
  environments: [
    { id: 'studio', name: 'Studio', url: 'studio.local:1897', link: 'online', current: true, asks: 1 },
    { id: 'office', name: 'Office server', url: 'vampi.example.com', link: 'online', asks: 0 },
    { id: 'laptop', name: 'Laptop', url: '192.168.1.24:1897', link: 'offline', asks: 0 },
  ],
}

const LINKS = { online: ['good', 'Connected'], connecting: ['warn', 'Connecting'], reconnecting: ['warn', 'Reconnecting'], offline: ['muted', 'Not reachable'], denied: ['bad', 'This device was removed'] }
export const linkOf = link => { const [tone, words] = LINKS[link] ?? LINKS.offline; return { tone, words } }

export function EnvironmentName({ onPress }) {
  const s = useStyle(), here = useRecord('session', 'this'), link = linkOf(here?.link ?? 'online')
  return (
    <Row w="hug" maxW="fill" h={screen.narrow ? 44 : 32} gap={9} pad={[screen.narrow ? 0 : 8, 0]} radius="control" hover={{ bg: 'raised' }} label={`${here?.env_name ?? 'Vampi'}, ${link.words}: environments`} onPress={onPress}>
      <Logo size={18} />
      <Text size={screen.narrow ? 'lg' : 'sm'} weight={s.weights.title} lines={1}>{here?.env_name ?? 'Vampi'}</Text>
      {here && here.link !== 'online' && <Dot tone={link.tone} />}
      <Icon name="chevron-down" size={13} color="muted" />
    </Row>
  )
}

export function EnvironmentMenu({ onClose }) {
  const s = useStyle(), all = useRecords('environments')
  const phone = screen.narrow
  return (
    <Layer place={phone ? 'bottom' : 'under'} dim={phone} onClose={onClose}>
      <Col w={phone ? screen.width : 300} gap={2} pad={phone ? [12, 12, 24, 12] : 5} bg="raised" color="text" border="line" borderW={s.line} radius={phone ? footRadius(s) : 'card'} shadow="pop" frost={28} enter={phone ? 'rise' : 'fade'}>
        <Row h={phone ? 32 : 26} pad={[10, 0]}><Text size="xs" weight={500} color="muted">Environments</Text></Row>
        {all.map(e => <EnvironmentRow key={e.id} env={e} compact onPress={() => { app.do('switch', { env: e.id }); onClose() }} />)}
        <Divider />
        <Row w="fill" h={phone ? 48 : 34} gap={10} pad={[10, 0]} radius="control" hover={{ bg: 'line' }} onPress={() => { app.do('add_environment'); onClose() }}>
          <Icon name="plus" size={16} color="muted" /><Text size="sm">Add an environment</Text>
        </Row>
      </Col>
    </Layer>
  )
}

export function EnvironmentRow({ env, compact, onPress, end }) {
  const link = linkOf(env.link)
  return (
    <Row w="fill" minH={compact ? 46 : 60} gap={10} pad={[10, 6]} radius="control" hover={{ bg: compact ? 'line' : 'raised' }} label={`${env.name}, ${link.words}`} onPress={onPress}>
      <Row w={16} justify="center"><Dot tone={link.tone} /></Row>
      <Col grow gap={1}>
        <Text size={compact ? 'sm' : 'md'} weight={500} lines={1}>{env.name}</Text>
        <Text size={compact ? 'xs' : 'sm'} color="muted" lines={1}>{env.link === 'online' ? env.url : `${env.url}, ${link.words.toLowerCase()}`}</Text>
      </Col>
      {env.asks > 0 && !env.current && <Badge tone="warn">{env.asks}</Badge>}
      {end ?? (env.current && <Icon name="check" size={15} color="accent" />)}
    </Row>
  )
}

export default function Environments() {
  const all = useRecords('environments')
  const [leaving, setLeaving] = useState(null)
  const env = all.get(leaving)
  return (
    <Page title="Environments" about="The machines this device is connected to. Each has its own pages, chats and agents." maxW={720}
      actions={<Button icon="plus" onPress={() => app.do('add_environment')}>Add</Button>}>
      <Card pad={6} gap={2}>
        {all.map(e => (
          <EnvironmentRow key={e.id} env={e} onPress={() => app.do('switch', { env: e.id })}
            end={<Row gap={8}>{e.current && <Text size="sm" color="muted">On screen</Text>}<Button size="sm" onPress={() => setLeaving(e.id)}>Remove</Button></Row>} />
        ))}
        {all.length === 0 && <Empty icon="server" title="No environment yet">Add the machine that runs Vampi.</Empty>}
      </Card>
      {env && (
        <Dialog title={`Remove ${env.name}?`} onClose={() => setLeaving(null)} actions={<><Button kind="quiet" onPress={() => setLeaving(null)}>Keep it</Button><Trusted do={{ forget: env.id }} kind="danger" label="Remove from this device" /></>}>
          <Text color="muted">Nothing on {env.name} is deleted. To connect again you need a new pairing code from it.</Text>
        </Dialog>
      )}
    </Page>
  )
}

// Further pictures for the lab.
export const states = { remove: { press: ['Remove'] }, none: { records: { environments: [] } } }
