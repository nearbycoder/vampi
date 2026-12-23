export const page = { title: 'Token reader', icon: 'key', about: 'Opens a JWT, says what it claims, and checks its seal', style: {
  dark: true, colors: { bg: '#24101f', surface: '#31182b', raised: '#432439', line: '#5d3a50', text: '#fdeee4', muted: '#c4a2b3', accent: '#ff8f6b', onAccent: '#2a0d12', good: '#8fe3c0', warn: '#ffd27a', bad: '#ff7d8c' },
  fonts: { body: 'geo', title: 'geo' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 24, title: 32, hero: 50 }, radius: { control: 10, card: 14 } } }
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', INK = ['#ff8f6b', '#ffd27a', '#8fe3c0']
const bytes = s => { const o = []; for (const ch of s) { const c = ch.codePointAt(0); if (c < 128) o.push(c); else if (c < 2048) o.push(192 | c >> 6, 128 | c & 63); else if (c < 65536) o.push(224 | c >> 12, 128 | c >> 6 & 63, 128 | c & 63); else o.push(240 | c >> 18, 128 | c >> 12 & 63, 128 | c >> 6 & 63, 128 | c & 63) } return o }
const chars = b => { let s = ''; for (let i = 0; i < b.length;) { const c = b[i++], k = c < 128 ? 0 : c < 224 ? 1 : c < 240 ? 2 : 3; let v = k ? c & 63 >> k : c; for (let j = 0; j < k; j++) v = v << 6 | (b[i++] ?? 0) & 63; s += v < 0x110000 ? String.fromCodePoint(v) : '?' } return s }
const enc = b => { let s = ''; for (let i = 0; i < b.length; i += 3) { const v = b[i] << 16 | (b[i + 1] ?? 0) << 8 | (b[i + 2] ?? 0); for (let k = 0; k < Math.min(4, b.length - i + 1); k++) s += ABC[v >> 18 - 6 * k & 63] } return s }
const dec = s => { const o = []; let v = 0, n = 0; for (const c of s.replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_')) { const d = ABC.indexOf(c); if (d < 0) return null; v = (v << 6 | d) & 0xffff; n += 6; if (n >= 8) { n -= 8; o.push(v >> n & 255) } } return o }
const P = []; for (let i = 2; P.length < 64; i++) if (P.every(p => i % p)) P.push(i)
const part = v => Math.floor((v - Math.floor(v)) * 4294967296) | 0, K = P.map(p => part(Math.cbrt(p))), H0 = P.slice(0, 8).map(p => part(Math.sqrt(p))), turn = (x, n) => x >>> n | x << 32 - n
function sha(b) {
  const m = [...b, 128], h = [...H0], L = b.length * 8; while (m.length % 64 !== 56) m.push(0); m.push(0, 0, 0, 0, L >>> 24, L >>> 16 & 255, L >>> 8 & 255, L & 255)
  for (let at = 0; at < m.length; at += 64) {
    const w = []; for (let i = 0; i < 64; i++) { if (i < 16) { const q = at + i * 4; w.push(m[q] << 24 | m[q + 1] << 16 | m[q + 2] << 8 | m[q + 3]) } else { const x = w[i - 15], y = w[i - 2]; w.push(w[i - 16] + (turn(x, 7) ^ turn(x, 18) ^ x >>> 3) + w[i - 7] + (turn(y, 17) ^ turn(y, 19) ^ y >>> 10) | 0) } }
    let [a, c, d, e, f, g, j, k] = h
    for (let i = 0; i < 64; i++) { const t = k + (turn(f, 6) ^ turn(f, 11) ^ turn(f, 25)) + (f & g ^ ~f & j) + K[i] + w[i] | 0, u = (turn(a, 2) ^ turn(a, 13) ^ turn(a, 22)) + (a & c ^ a & d ^ c & d) | 0; k = j; j = g; g = f; f = e + t | 0; e = d; d = c; c = a; a = t + u | 0 }
    [a, c, d, e, f, g, j, k].forEach((v, i) => { h[i] = h[i] + v | 0 })
  } return h.flatMap(v => [v >>> 24, v >>> 16 & 255, v >>> 8 & 255, v & 255])
}
function seal(text, secret) { let k = bytes(secret); if (k.length > 64) k = sha(k); k = Array.from({ length: 64 }, (_, i) => k[i] ?? 0); return enc(sha([...k.map(v => v ^ 92), ...sha([...k.map(v => v ^ 54), ...bytes(text)])])) }
const example = () => { const t = Math.floor(now() / 1000), s = [{ alg: 'HS256', typ: 'JWT' }, { sub: 'mira.lund', name: 'Mira Lund', scope: 'orders:read orders:refund', iss: 'login.harbour.test', iat: t - 1260, exp: t + 2340 }].map(o => enc(bytes(JSON.stringify(o)))).join('.'); return `${s}.${seal(s, 'harbour-lamp')}` }
const open = s => { const b = dec(s); if (!b) return null; try { const v = JSON.parse(chars(b)); return v && typeof v === 'object' ? v : null } catch (e) { return null } }
const NAMES = { iss: 'Given out by', sub: 'About', aud: 'Meant for', exp: 'Runs out', nbf: 'Not before', iat: 'Made', jti: 'Its own number', scope: 'May do', alg: 'Sealed with', typ: 'Kind', kid: 'Key', name: 'Name', email: 'Mail', role: 'Role', roles: 'Roles' }
const two = v => String(v).padStart(2, '0'), when = s => { const d = new Date(s * 1000); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())} ${two(d.getHours())}:${two(d.getMinutes())}` }, long = s => { const a = Math.abs(s); return a < 90 ? `${Math.round(a)} seconds` : a < 5400 ? `${Math.round(a / 60)} minutes` : a < 172800 ? `${Math.round(a / 3600)} hours` : a < 6.3e7 ? `${Math.round(a / 86400)} days` : `${(a / 31557600).toFixed(1)} years` }

export default function TokenReader() {
  const n = screen.narrow, t = Math.floor(useNow(1000) / 1000), first = useMemo(example, [])
  const [text, setText] = useState(null) // stays on this device, as a token is a key
  const [secret, setSecret] = useState('')
  const raw = (text ?? first).trim().replace(/^bearer\s+/i, ''), bits = raw.split('.'), head = open(bits[0] ?? ''), body = open(bits[1] ?? ''), ok = head && body && bits.length === 3, key = text === null && !secret ? 'harbour-lamp' : secret
  const good = ok && head.alg === 'HS256' && key ? seal(`${bits[0]}.${bits[1]}`, key) === bits[2] : null, left = typeof body?.exp === 'number' ? body.exp - t : null, early = typeof body?.nbf === 'number' && body.nbf > t, none = String(head?.alg).toLowerCase() === 'none'
  const say = !raw ? ['muted', 'Put in a token'] : !ok ? ['bad', bits.length !== 3 ? `A token has three parts; this has ${bits.length}` : `The ${head ? 'middle' : 'first'} part cannot be read`] : early ? ['warn', `Not valid for another ${long(body.nbf - t)}`] : left === null ? ['warn', 'It never runs out'] : left > 0 ? ['good', `Good for ${long(left)} more`] : ['bad', `Ran out ${long(left)} ago`]
  const shown = v => typeof v === 'string' ? v : Array.isArray(v) && v.every(x => typeof x !== 'object') ? v.join(', ') : JSON.stringify(v), from = body?.iat ?? body?.nbf, share = left !== null && typeof from === 'number' && body.exp > from ? Math.max(0, Math.min(1, (t - from) / (body.exp - from))) : null
  const Claims = ({ o, ink }) => <Col w="fill" gap={0}>{Object.entries(o).map(([k, v]) => <Row key={k} w="fill" minH={42} gap={14} border="line" borders="b" pad={[0, 8]} align="start" label={`Copy ${k}`} onPress={() => app.copy(shown(v))}><Text w={46} mono size={14} color={ink}>{k}</Text><Text w={n ? 92 : 120} color="muted">{NAMES[k] ?? ''}</Text><Text grow weight={600}>{['exp', 'iat', 'nbf'].includes(k) && typeof v === 'number' ? when(v) : shown(v)}</Text></Row>)}</Col>
  return (
    <Row w="fill" minH={screen.height} pad={n ? 16 : [48, 44]} gap={n ? 24 : 60} align="start" wrap={n}>
      <Col w={n ? '100%' : 500} gap={18}>
        <Text size={n ? 28 : 38} weight={600} leading={1.1} color={say[0]}>{say[1]}</Text>
        {share !== null && <Col w="fill" gap={6}><Row w="fill" h={8} radius={4} bg="raised" clip><Col w={`${share * 100}%`} h={8} bg={left > 0 ? 'good' : 'bad'} /></Row><Row w="fill"><Text grow size="sm" color="muted">{when(from)}</Text><Text size="sm" color="muted">{when(body.exp)}</Text></Row></Col>}
        <Text w="fill" mono size={n ? 15 : 19} leading={1.55}>{bits.map((b, i) => <Text key={i} mono size={n ? 15 : 19} color={INK[i] ?? 'bad'}>{i ? '.' : ''}{b}</Text>)}</Text>
        <Entry w="fill" lines={3} font="mono" size={12} label="A token" placeholder="Paste another token here" value={text ?? ''} onChange={setText} bg="surface" radius={10} pad={12} />
        <Row w="fill" gap={8}><Text grow size="sm" color="muted">It stays on this device and is not saved with your pages.</Text>{text !== null && <Button size="sm" kind="outline" onPress={() => { setText(null); setSecret('') }}>Example</Button>}</Row>
      </Col>
      <Col w={n ? '100%' : undefined} grow={!n} gap={26}>
        {body && <Col w="fill" gap={4}><Text size="lg" weight={600} color={INK[1]}>What it claims</Text><Claims o={body} ink={INK[1]} /></Col>}
        {head && <Col w="fill" gap={4}><Text size="lg" weight={600} color={INK[0]}>How it is made</Text><Claims o={head} ink={INK[0]} /></Col>}
        <Col w="fill" gap={10}><Text size="lg" weight={600} color={INK[2]}>Its seal</Text>
          {ok && head.alg === 'HS256' ? <><Input value={secret} onChange={setSecret} icon="lock" placeholder={text === null ? 'harbour-lamp' : 'The shared secret'} /><Text weight={600} color={good === null ? 'muted' : good ? 'good' : 'bad'}>{good === null ? 'Anyone can read a token. Only the secret shows that nobody changed it.' : good ? 'The seal fits: nobody has changed it.' : 'The seal does not fit this secret.'}</Text></> : <Text color={none ? 'bad' : 'muted'} leading={1.5}>{!ok ? 'There is no seal to check yet.' : none ? 'It has no seal at all. Never trust it.' : `${head.alg} needs a public key, so it is not checked here. Only HS256 is.`}</Text>}</Col>
      </Col>
    </Row>
  )
}
