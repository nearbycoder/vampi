// The first moment, before the machine has answered.
export const page = { title: 'Connecting', icon: 'hourglass', about: 'Shown until the machine answers' }
export const samples = { session: [{ id: 'this', env: 'studio', env_name: 'Studio', url: 'studio.local:1897', link: 'connecting' }] }

export default function Waiting() {
  const here = useRecord('session', 'this') ?? { env_name: 'Vampi' }
  const [late, setLate] = useState(false)
  useInterval(() => setLate(true), late ? null : 2500)
  return (
    <Col w="fill" minH={screen.height} align="center" justify="center" gap={20} pad={24}>
      <Logo size={36} />
      <Row w="hug" gap={8}><Spinner size={14} /><Text size="sm" color="muted">Connecting to {here.env_name}</Text></Row>
      {late && <Row w="hug" gap={8} enter="fade"><Text size="sm" color="muted">This takes longer than usual.</Text><Button size="sm" kind="quiet" onPress={() => app.do('retry')}>Try again</Button></Row>}
    </Col>
  )
}
