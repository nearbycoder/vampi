import { ago, clock, count } from 'kit/words'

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
  const cols = screen.narrow ? 1 : 3
  return (
    <Card gap={12}>
      <Row w="fill" gap={8} wrap>
        <Dot tone="warn" />
        <Text weight={s.weights.label} grow>{`${conflict.kind}/${conflict.rec_id}`}</Text>
        {conflict.at_ms ? <Text size="xs" color="muted">{ago(conflict.at_ms)}</Text> : null}
        <Badge tone="warn">{conflict.op === 'del' ? 'Delete conflict' : deleted ? 'Deleted on server' : count(fields.length, 'field')}</Badge>
      </Row>
      <Col w="fill" gap={8}>
        {fields.map(f => {
          const baseVal = f === '_deleted' ? showVal(conflict.base) : showVal(conflict.base?.[f])
          const yoursVal = f === '_deleted' ? showVal(conflict.local) : showVal(conflict.local?.[f])
          const serverVal = deleted ? 'Deleted' : showVal(conflict.remote?.[f])
          return (
            <Col key={f} w="fill" gap={6} pad={[10, 12]} radius="control" bg="raised" border="line" borderW={s.line}>
              <Text size="xs" weight={600} color="muted">{f === '_deleted' ? 'Record removed on server' : f}</Text>
              <Grid w="fill" cols={cols} gap={8}>
                <Col w="fill" gap={2} pad={[6, 8]} radius="control" bg="surface">
                  <Text size="xs" color="muted">Base</Text>
                  <Text size="sm" color="muted">{baseVal}</Text>
                </Col>
                <Col w="fill" gap={2} pad={[6, 8]} radius="control" bg="accent/10" border="accent/30" borderW={s.line}>
                  <Text size="xs" weight={600} color="accent">Yours</Text>
                  <Text size="sm">{yoursVal}</Text>
                </Col>
                <Col w="fill" gap={2} pad={[6, 8]} radius="control" bg="warn/10" border="warn/30" borderW={s.line}>
                  <Text size="xs" weight={600} color="warn">Server</Text>
                  <Text size="sm">{serverVal}</Text>
                </Col>
              </Grid>
            </Col>
          )
        })}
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
  const pending = Number(here?.pending ?? 0)
  const offline = here && here.link !== 'online' && here.link !== 'connecting'
  if (!offline && !conflicts.length && !pending) return null
  const gone = here?.link === 'denied'
  return (
    <Col w="fill" gap={0}>
      {(offline || pending > 0) && (
        <Row w="fill" minH={36} gap={10} pad={[12, 6]} enter="fade" wrap={screen.narrow}>
          <Dot tone={gone ? 'bad' : offline ? 'warn' : 'accent'} />
          <Text size="sm" grow>
            {gone ? `This device was removed from ${here.env_name}.` : offline ? (here.link === 'reconnecting' ? `Connecting to ${here.env_name} again.` : `${here.env_name} does not answer.`) : `${here.env_name} has queued offline edits.`}
            {!gone && offline && here.since ? <Text color="muted"> You see it as it was at {clock(here.since)}.</Text> : null}
          </Text>
          {!gone && pending > 0 && <Badge tone="warn">{`${count(pending, 'mutation')} pending`}</Badge>}
          {gone ? <Button size="sm" onPress={() => app.do('add_environment')}>Pair again</Button> : (
            <Row gap={6}>
              {pending > 0 && <Button size="sm" kind="primary" icon="refresh" onPress={() => app.do('sync_now')}>Sync now</Button>}
              {here.link === 'offline' && <Button size="sm" kind="quiet" onPress={() => app.do('retry')}>Try now</Button>}
            </Row>
          )}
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
  const pending = Number(here.pending ?? 0), online = here.link === 'online'
  return (
    <Col w="fill" minH={screen.height} align="center" justify="center" pad={screen.narrow ? 16 : 24}>
      <Col w="fill" maxW={screen.narrow ? 420 : 560} gap={20}>
        <Logo size={28} color="muted" />
        <Col w="fill" gap={6}>
          <Text size="xl" font="title" weight={s.weights.title}>{gone ? `This device was removed from ${here.env_name}` : online ? `Sync status for ${here.env_name}` : `${here.env_name} does not answer`}</Text>
          <Text color="muted">{gone ? 'To connect again, pair it with a new code from that machine.' : online ? 'Review queued offline mutations and resolve any conflicting edits below.' : <>{here.why ?? (here.url ? `Nothing answered at ${here.url}.` : 'Nothing answered.')} Check that the machine is on and that Vampi runs on it. This device keeps trying.</>}</Text>
        </Col>
        {!gone && (
          <Card gap={10} pad={14}>
            <Row w="fill" gap={10} wrap>
              <Dot tone={conflicts.length > 0 ? 'warn' : pending > 0 ? 'accent' : online ? 'good' : 'warn'} />
              <Col grow gap={1} minW={160}>
                <Text size="sm" weight={s.weights.label}>Pending outbox</Text>
                <Text size="xs" color="muted">{pending > 0 ? `${count(pending, 'mutation')} saved on this device and waiting to sync.` : 'All local changes are synced.'}</Text>
              </Col>
              <Badge tone={pending > 0 ? 'warn' : 'good'}>{pending > 0 ? `${pending} pending` : 'Synced'}</Badge>
              <Button size="sm" kind="primary" icon="refresh" onPress={() => app.do('sync_now')}>Sync now</Button>
            </Row>
          </Card>
        )}
        <ConflictList />
        <Row gap={8} wrap>
          {gone ? <Button kind="primary" onPress={() => app.do('add_environment')}>Pair again</Button> : !online && <Button kind="plain" onPress={() => app.do('retry')}>Try now</Button>}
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
