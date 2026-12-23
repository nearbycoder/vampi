export const page = { title: 'Frame', icon: 'layout', about: 'What stands around every page' }
export const samples = { pages: [{ id: 'board', title: 'Board' }] }
export function Side() { return <Col w={200}>{useRecords('pages').map(p => <Text key={p.id}>{p.title}</Text>)}<Preview page="apps/metronome" w={180} /><Trusted do={{}} label="Allow" kind="primary" /></Col> }
export default function Shell() { return <Row w="fill" h={screen.height} gap={0} align="stretch"><Side /><Outlet w={screen.width - 220} h={screen.height - 20} radius="card" border="line" /></Row> }
