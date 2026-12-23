export const page = { title: 'Faults', icon: 'alert', about: 'Each of these is to be found' }
export default function App() {
  return <Col w="fill" gap={12} pad={16}>
    <Draw w={300} h={120} bg="#ffffff">
      <Rect x={10} y={10} w={120} h={30} fill="#222222" /><Label x={20} y={30} color="#333333">Dark on dark</Label>
      <Label x={20} y={70} color="#222222">Good to read</Label>
      <Label x={250} y={90} color="#222222">Beyond the edge</Label>
      <Rect x={140} y={10} w={120} h={30} fill="#ffd9d9" /><Label x={150} y={30} color="#ffffff">Pale on pale</Label>
    </Draw>
    <Entry w={80} label="a" placeholder="What is this field for" />
    <Entry w={60} label="b" value="Name of a person" />
    <Entry w={200} h={16} size={16} pad={4} label="c" value="Low" />
    <Entry w={200} label="d" value="Fine" />
  </Col>
}
