import { clock } from 'kit/words'

// What shows when the machine does not answer: a line above the page, or the whole screen when there is nothing to show.
export const page = { title: 'Not reachable', icon: 'wifi', about: 'Shown when the machine does not answer' }
const T = 1798018860000
export const samples = {
  session: [{ id: 'this', env: 'studio', env_name: 'Studio', url: 'studio.local:1897', link: 'offline', since: T - 5 * 60000 }],
  environments: [{ id: 'studio', name: 'Studio', url: 'studio.local:1897', link: 'offline', current: true }, { id: 'office', name: 'Office server', url: 'vampi.example.com', link: 'online', asks: 2 }],
}

export function OfflineBar() {
  const here = useRecord('session', 'this')
  if (!here || here.link === 'online' || here.link === 'connecting') return null
  const gone = here.link === 'denied'
  return (
    <Row w="fill" minH={36} gap={10} pad={[12, 4]} enter="fade">
      <Dot tone={gone ? 'bad' : 'warn'} />
      <Text size="sm" grow>{gone ? `This device was removed from ${here.env_name}.` : here.link === 'reconnecting' ? `Connecting to ${here.env_name} again.` : `${here.env_name} does not answer.`}
        {!gone && here.since ? <Text color="muted"> You see it as it was at {clock(here.since)}.</Text> : null}</Text>
      {gone ? <Button size="sm" onPress={() => app.do('add_environment')}>Pair again</Button> : here.link === 'offline' && <Button size="sm" kind="quiet" onPress={() => app.do('retry')}>Try now</Button>}
    </Row>
  )
}

export default function Offline() {
  const here = useRecord('session', 'this') ?? { env_name: 'Vampi' }, s = useStyle()
  const others = useRecords('environments').filter(e => !e.current && e.link === 'online'), gone = here.link === 'denied'
  return (
    <Col w="fill" minH={screen.height} align="center" justify="center" pad={24}>
      <Col w="fill" maxW={380} gap={24}>
        <Logo size={28} color="muted" />
        <Col w="fill" gap={6}>
          <Text size="xl" font="title" weight={s.weights.title}>{gone ? `This device was removed from ${here.env_name}` : `${here.env_name} does not answer`}</Text>
          <Text color="muted">{gone ? 'To connect again, pair it with a new code from that machine.' : <>{here.why ?? (here.url ? `Nothing answered at ${here.url}.` : 'Nothing answered.')} Check that the machine is on and that Vampi runs on it. This device keeps trying.</>}</Text>
        </Col>
        <Row gap={8}>
          {gone ? <Button kind="primary" onPress={() => app.do('add_environment')}>Pair again</Button> : <Button kind="primary" onPress={() => app.do('retry')}>Try now</Button>}
          {others.slice(0, 2).map(e => <Button key={e.id} onPress={() => app.do('switch', { env: e.id })}>Open {e.name}</Button>)}
        </Row>
      </Col>
    </Col>
  )
}

// Further pictures for the lab.
export const states = { removed: { records: { session: [{ id: 'this', env_name: 'Studio', link: 'denied' }] } } }
