// Stands in until the real chat is merged: t3/screens-chat-composer-and-model-picker.
export const page = { title: 'Chat', icon: 'chat', about: 'Stands in for the chat' }
export default function Chat({ about }) { return <Col w="fill" h="fill" pad={20}><Text color="muted">{about ? `Chat beside ${about.title}` : 'Chat'}</Text></Col> }
