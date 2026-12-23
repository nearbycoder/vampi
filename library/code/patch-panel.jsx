export const page = { title: 'Patch panel', icon: 'server', about: 'Which service sits on which port of which machine', style: {
  dark: true, colors: { bg: '#3b3f45', surface: '#15171a', raised: '#24282d', line: '#4e545c', text: '#f3f4f2', muted: '#aab1b8', accent: '#ffc53d', onAccent: '#1d1600', bad: '#ff6b5e', good: '#7ee08a' },
  fonts: { body: 'condensed', title: 'condensed' }, sizes: { xs: 13, sm: 14, md: 16, lg: 19, xl: 25, title: 34, hero: 60 }, radius: { control: 3, card: 4 } } }
export const samples = { './plugs': [['laptop', 5173, 'web, live reload'], ['laptop', 8080, 'api'], ['laptop', 5432, 'postgres'], ['laptop', 6379, 'redis'], ['laptop', 9229, 'debugger'], ['staging', 443, 'nginx'], ['staging', 8080, 'api'], ['staging', 9090, 'prometheus'], ['staging', 3000, 'grafana'], ['database', 5432, 'postgres'], ['database', 6432, 'pool'], ['database', 9187, 'postgres figures']].map(([host, port, name]) => ({ host, port, name, on: name !== 'debugger' })) }
const KNOWN = { 20: 'FTP data', 21: 'FTP', 22: 'SSH', 23: 'Telnet', 25: 'SMTP', 53: 'DNS', 67: 'DHCP', 80: 'HTTP', 110: 'POP3', 123: 'NTP', 143: 'IMAP', 161: 'SNMP', 389: 'LDAP', 443: 'HTTPS', 445: 'SMB', 465: 'SMTPS', 514: 'Syslog', 587: 'Mail submission', 636: 'LDAPS', 853: 'DNS over TLS', 873: 'rsync', 993: 'IMAPS', 1433: 'SQL Server', 1521: 'Oracle', 1883: 'MQTT', 2049: 'NFS', 2181: 'ZooKeeper', 2375: 'Docker', 3000: 'Grafana, many dev servers', 3306: 'MySQL', 3389: 'Remote Desktop', 4222: 'NATS', 4317: 'OpenTelemetry', 5000: 'Flask, registries', 5173: 'Vite', 5432: 'PostgreSQL', 5672: 'RabbitMQ', 6379: 'Redis', 6443: 'Kubernetes', 8000: 'Many dev servers', 8080: 'HTTP, second choice', 8443: 'HTTPS, second choice', 9000: 'MinIO, PHP', 9090: 'Prometheus', 9092: 'Kafka', 9200: 'Elasticsearch', 11211: 'Memcached', 27017: 'MongoDB' }
const WIRE = ['#ff6b5e', '#ffc53d', '#5db7ff', '#7ee08a', '#d49bff', '#ff9d4d', '#8be0dc'], wire = s => WIRE[[...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 5) % 7], range = p => p < 1024 ? 'needs root on most systems' : p < 49152 ? 'is free for any program' : 'is lent out by the system'

export default function PatchPanel() {
  const n = screen.narrow, plugs = useRecords('./plugs')
  const [at, setAt] = useState('s3')
  const [host, setHost] = useSaved('host', 'laptop')
  const [port, setPort] = useState('')
  const [name, setName] = useState('')
  const hosts = [...new Set(plugs.map(p => p.host))], here = plugs.get(at), want = /^\d+$/.test(port.trim()) ? +port : null, ok = want !== null && want > 0 && want < 65536
  const taken = ok && plugs.find(p => p.host === host.trim() && p.port === want), across = n ? 4 : 8
  const near = (from, h) => { let p = from; while (plugs.some(x => x.host === h && x.port === p) || KNOWN[p] && p !== from) p++; return p }
  const add = () => { if (!ok || taken || !host.trim()) return; setAt(plugs.add({ host: host.trim(), port: want, name: name.trim() || KNOWN[want] || 'no name', on: true })); setPort(''); setName('') }
  const Panel = ({ h }) => { const l = plugs.filter(p => p.host === h).sort((a, b) => a.port - b.port), jacks = Math.max(across, Math.ceil((l.length + 1) / across) * across); return (
    <Row w="fill" bg="surface" radius="card" border="#090a0b" borderW={2} pad={n ? [8, 12] : [16, 14]} gap={n ? 8 : 18} align="stretch">
      <Col w={n ? 14 : 18} justify="between">{[0, 1].map(k => <Draw key={k} w={14} h={14}><Circle cx={7} cy={7} r={6} fill="#5b626b" /><Line x1={4} x2={10} y1={10} y2={4} stroke="#1b1d20" strokeW={2} /></Draw>)}</Col>
      <Col grow gap={10}>
        <Row w="fill" gap={10}><Text grow size="lg" weight={600} lines={1}>{h}</Text><Text size="sm" color="muted">{l.filter(p => p.on).length} of {l.length} listening</Text></Row>
        <Grid cols={across} gap={n ? 6 : 10}>{Array.from({ length: jacks }, (_, i) => { const p = l[i], c = p && wire(p.name), me = p && p.id === at; return (
          <Col key={p?.id ?? 'e' + i} gap={4} align="center" label={p ? `${p.name} on ${p.port}` : 'Free jack'} onPress={() => { if (p) setAt(p.id); else { setHost(h); setPort(String(near(3000, h))); setAt('') } }}>
            <Draw w="fill" h={n ? 62 : 70}>{({ w: W, h: H }) => { const x = W / 2; return (<>
              <Rect x={x - 27} y={5} w={54} h={44} r={3} fill="#050506" stroke={me ? 'accent' : 'line'} strokeW={me ? 3 : 1.5} /><Path d={[-15, -9, -3, 3, 9, 15].map(k => `M${x + k} 10v9`).join('')} stroke="#a98f4d" strokeW={2} cap="butt" />
              {p && <><Path d={`M${x} 38C${x} ${H - 6} ${x + (i % 2 ? 8 : -8)} ${H - 8} ${x + (i % 2 ? 10 : -10)} ${H + 6}`} stroke={c} strokeW={9} opacity={p.on ? 1 : 0.35} /><Rect x={x - 17} y={20} w={34} h={25} r={3} fill={p.on ? '#e6eaed' : '#6b737b'} /><Rect x={x - 6} y={26} w={12} h={13} r={1} fill={c} /></>}
              <Circle cx={x + 20} cy={13} r={3.5} fill={p?.on ? 'good' : '#3a3f45'} /></>) }}</Draw>
            <Text w="100%" align="center" size={n ? 16 : 19} weight={600} lines={1} color={me ? 'accent' : p ? 'text' : 'line'}>{p ? p.port : 'free'}</Text><Text w="100%" align="center" size={13} color="muted" lines={1}>{p?.name ?? ' '}</Text>
          </Col>) })}</Grid>
      </Col>
      {!n && <Col w={18} justify="between">{[0, 1].map(k => <Draw key={k} w={14} h={14}><Circle cx={7} cy={7} r={6} fill="#5b626b" /><Line x1={4} x2={10} y1={5} y2={9} stroke="#1b1d20" strokeW={2} /></Draw>)}</Col>}
    </Row>) }
  return (
    <Row w="fill" minH={screen.height} pad={n ? 10 : 28} gap={n ? 16 : 28} align="start" wrap={n}>
      <Col w={n ? '100%' : undefined} grow={!n} gap={8}>{hosts.map(h => <Panel key={h} h={h} />)}{!hosts.length && <Empty icon="server" title="No machine has a plug yet">Type a machine and a port, and plug it in.</Empty>}</Col>
      <Col w={n ? '100%' : 290} gap={18}>
        {here ? <Col w="fill" gap={8}><Text size={n ? 52 : 76} weight={700} leading={0.9} color="accent">{here.port}</Text><Entry w="fill" label="Name" size="xl" weight={600} value={here.name} onChange={v => plugs.put(at, { name: v })} pad={0} /><Text color="muted">{KNOWN[here.port] ? `Usually ${KNOWN[here.port]}. ` : ''}This port {range(here.port)}.</Text>
          {plugs.filter(p => p.port === here.port && p.id !== at).map(p => <Text key={p.id} color="muted">Also on {p.host}, as {p.name}.</Text>)}<Row gap={14} pad={[0, 6]}><Switch checked={here.on} onChange={v => plugs.put(at, { on: v })}>Listening</Switch><Button kind="quiet" icon="trash" label="Remove this plug" onPress={() => plugs.remove(at)} /></Row>
          <Row w="fill" gap={8}><Text grow mono size={13} lines={1}>{`lsof -i :${here.port}`}</Text><Icon name="copy" size={15} color="muted" label="Copy the command" onPress={() => app.copy(`lsof -i :${here.port}`)} /></Row></Col> : <Text size="lg" color="muted">Press a plug to read it, or a free jack to use it.</Text>}
        <Col w="fill" gap={10} border="line" borders="t" pad={[0, 18]}>
          <Input label="Machine" placeholder="Machine" value={host} onChange={setHost} /><Row w="fill" gap={8}><Input w={96} label="Port" placeholder="Port" value={port} onChange={setPort} onEnter={add} /><Input label="Service" placeholder={ok && KNOWN[want] || 'Service'} value={name} onChange={setName} onEnter={add} /></Row>
          <Text size="sm" color={taken || port && !ok ? 'bad' : 'muted'}>{taken ? `${taken.name} is on it. ${near(want + 1, host.trim())} is free.` : port && !ok ? 'A port is a number from 1 to 65535.' : ok ? `${KNOWN[want] ? `Usually ${KNOWN[want]}. ` : ''}It ${range(want)}.` : 'Type any port to see what it is for.'}</Text>
          <Button kind="primary" off={!ok || !!taken || !host.trim()} onPress={add}>Plug it in</Button></Col>
      </Col>
    </Row>
  )
}
