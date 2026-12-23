export const page = { title: 'Drops', icon: 'list', about: 'For the lab' }
const FEW = ['As it is', 'Large', 'Larger', 'Small']
const RICH = [{ value: 'a', label: 'Everyone', icon: 'users', about: 'All six people on the team' }, { value: 'b', label: 'Only me', icon: 'user', about: 'Nobody else sees it' }, { value: 'c', label: 'Design', icon: 'palette', about: 'Elena and Tom' }]
const LONG = Array.from({ length: 40 }, (_, i) => ({ value: i, label: ['Amber', 'Basalt', 'Cedar', 'Dune', 'Elm', 'Fern', 'Garnet', 'Hazel'][i % 8] + ' ' + (i + 1) }))
const HUGE = Array.from({ length: 900 }, (_, i) => 'Row ' + (i + 1))
export default function App() {
  const [a, setA] = useState('Large'), [b, setB] = useState('b'), [c, setC] = useState(22), [d, setD] = useState('Row 500'), [said, say] = useState('nothing')
  return <Page title="Drops"><Row gap={12} wrap>
    <Select label="Size" value={a} options={FEW} onChange={setA} /><Select w={220} label="Who" value={b} options={RICH} onChange={setB} /><Select w={200} label="Stone" value={c} options={LONG} onChange={setC} /><Select label="Huge" value={d} options={HUGE} onChange={setD} />
    <Menu label="Do" items={[{ label: 'Rename', icon: 'edit', onPress: () => say('rename') }, { label: 'Copy page', icon: 'copy', onPress: () => say('copy') }, { label: 'Move', icon: 'folder', off: true }, { label: 'Delete', icon: 'trash', danger: true, onPress: () => say('delete') }]} /></Row>
    <Text>{'Said ' + said + ', ' + a + ', ' + b + ', ' + c + ', ' + d}</Text><Space h={420} /><Select label="Low" value={a} options={FEW} onChange={setA} /></Page>
}
