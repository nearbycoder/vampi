import { clock, count } from 'kit/words'

// What shows when the machine does not answer: a line above the page, or the whole screen when there is nothing to show,
// plus unresolved offline sync conflicts with Keep Mine / Keep Server / Merge choices.
export const page = { title: 'Not reachable', icon: 'wifi', about: 'Shown when the machine does not answer or edits conflict' }
const T = 1798018860000
export const samples = {
  session: [{ id: 'this', env: 'studio', env_name: 'Studio', url: 'studio.local:1897', link: 'offline', since: T - 5 * 60000, pending: 2 }],
  environments: [{ id: 'studio', name: 'Studio', url: 'studio.local:1897', link: 'offline', current: true }, { id: 'office', name: 'Office server', url: 'vampi.example.com', link: 'online', asks: 2 }],
  conflicts: [],
}

const showVal = v => (v === undefined ? '—' : typeof v === 'string' ? v : JSON.stringify(v))

export function ConflictCard({ conflict }) {
  const s = useStyle()
  const fields = Array.isArray(conflict.fields) && conflict.fields.length ? conflict.fields : Object.keys(conflict.local ?? {})
  const deleted = fields.includes('_deleted') || conflict.remote === null
  return (
    <Card gap={10}>
      <Row w="fill" gap={8}>
        <Dot tone="warn" />
        <Text weight={s.weights.label} grow>{`${conflict.kind}/${conflict.rec_id}`}</Text>
        <Badge tone="warn">{conflict.op === 'del' ? 'Delete conflict' : deleted ? 'Deleted on server' : count(fields.length, 'field')}</Badge>
      </Row>
      <Col w="fill" gap={6}>
        {fields.map(f => (
          <Col key={f} w="fill" gap={3} pad={[8, 10]} radius="control" bg="raised">
            <Text size="xs" weight={600} color="muted">{f === '_deleted' ? 'Record removed on server' : f}</Text>
            <Row w="fill" gap={12} wrap>
              <Col grow gap={1}>
                <Text size="xs" color="muted">Mine</Text>
                <Text size="sm">{f === '_deleted' ? showVal(conflict.local) : showVal(conflict.local?.[f])}</Text>
              </Col>
              <Col grow gap={1}>
                <Text size="xs" color="muted">Server</Text>
                <Text size="sm">{deleted ? 'Deleted' : showVal(conflict.remote?.[f])}</Text>
              </Col>
            </Row>
          </Col>
        ))}
      </Col>
      <Row w="fill" gap={8} wrap>
        <Button size="sm" kind="primary" onPress={() => app.do('resolve_conflict', { id: conflict.id, choice: 'mine' })}>Keep Mine</Button>
        <Button size="sm" onPress={() => app.do('resolve_conflict', { id: conflict.id, choice: 'server' })}>Keep Server</Button>
        {conflict.op !== 'del' && !deleted && (
          <Button size="sm" kind="outline" onPress={() => app.do('resolve_conflict', { id: conflict.id, choice: 'merge' })}>Merge</Button>
        )}
      </Row>
    </Card>
  )
}

export function ConflictList() {
  const conflicts = useRecords('conflicts')
  if (!conflicts.length) return null
  return (
    <Col w="fill" gap={10}>
      <Text size="sm" weight={600} color="warn">{`${count(conflicts.length, 'sync conflict')} to resolve`}</Text>
      {conflicts.map(c => <ConflictCard key={c.id} conflict={c} />)}
    </Col>
  )
}

export function OfflineBar() {
  const here = useRecord('session', 'this')
  const conflicts = useRecords('conflicts')
  const [open, setOpen] = useState(false)
  const offline = here && here.link !== 'online' && here.link !== 'connecting'
  if (!offline && !conflicts.length && !here?.pending) return null
  const gone = here?.link === 'denied'
  return (
    <Col w="fill" gap={0}>
      {offline && (
        <Row w="fill" minH={36} gap={10} pad={[12, 4]} enter="fade">
          <Dot tone={gone ? 'bad' : 'warn'} />
          <Text size="sm" grow>{gone ? `This device was removed from ${here.env_name}.` : here.link === 'reconnecting' ? `Connecting to ${here.env_name} again.` : `${here.env_name} does not answer.`}
            {!gone && here.since ? <Text color="muted"> You see it as it was at {clock(here.since)}.</Text> : null}
            {!gone && here.pending > 0 ? <Text color="muted">{` ${count(here.pending, 'edit')} queued.`}</Text> : null}</Text>
          {gone ? <Button size="sm" onPress={() => app.do('add_environment')}>Pair again</Button> : here.link === 'offline' && <Button size="sm" kind="quiet" onPress={() => app.do('retry')}>Try now</Button>}
        </Row>
      )}
      {conflicts.length > 0 && (
        <Col w="fill" gap={8} pad={[12, 6]} bg="surface" border="line" borders="b">
          <Row w="fill" gap={10}>
            <Dot tone="warn" />
            <Text size="sm" grow>{`${count(conflicts.length, 'offline edit')} conflicted with server changes.`}</Text>
            <Button size="sm" kind="quiet" onPress={() => setOpen(!open)}>{open ? 'Hide' : 'Review'}</Button>
          </Row>
          {open && <ConflictList />}
        </Col>
      )}
    </Col>
  )
}

export default function Offline() {
  const here = useRecord('session', 'this') ?? { env_name: 'Vampi' }, s = useStyle()
  const others = useRecords('environments').filter(e => !e.current && e.link === 'online'), gone = here.link === 'denied'
  const conflicts = useRecords('conflicts')
  return (
    <Col w="fill" minH={screen.height} align="center" justify="center" pad={24}>
      <Col w="fill" maxW={420} gap={24}>
        <Logo size={28} color="muted" />
        <Col w="fill" gap={6}>
          <Text size="xl" font="title" weight={s.weights.title}>{gone ? `This device was removed from ${here.env_name}` : `${here.env_name} does not answer`}</Text>
          <Text color="muted">{gone ? 'To connect again, pair it with a new code from that machine.' : <>{here.why ?? (here.url ? `Nothing answered at ${here.url}.` : 'Nothing answered.')} Check that the machine is on and that Vampi runs on it. This device keeps trying.</>}</Text>
          {!gone && here.pending > 0 && <Text size="sm" color="muted">{`${count(here.pending, 'local change')} saved on this device and waiting to sync.`}</Text>}
        </Col>
        <ConflictList />
        <Row gap={8}>
          {gone ? <Button kind="primary" onPress={() => app.do('add_environment')}>Pair again</Button> : <Button kind="primary" onPress={() => app.do('retry')}>Try now</Button>}
          {others.slice(0, 2).map(e => <Button key={e.id} onPress={() => app.do('switch', { env: e.id })}>Open {e.name}</Button>)}
        </Row>
      </Col>
    </Col>
  )
}

// Further pictures for the lab.
export const states = {
  removed: { records: { session: [{ id: 'this', env_name: 'Studio', link: 'denied' }] } },
  conflicts: {
    records: {
      session: [{ id: 'this', env_name: 'Studio', link: 'online', conflicts: 1 }],
      conflicts: [{ id: 'ob1', kind: 'cards', rec_id: 'c1', op: 'put', base: { title: 'Draft', done: false }, local: { title: 'Local title' }, remote: { id: 'c1', title: 'Server title', done: true }, merged: { title: 'Local title', done: true }, fields: ['title'], at_ms: T }],
    },
  },
}
