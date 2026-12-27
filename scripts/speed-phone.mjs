// How fast the shell of both phones is on this computer: our own work, without the platform's text and drawing. With the real server,
// 300 pages of the library, 50,000 records and an agent that only pretends. About a minute. Build the server first: blood build vampi.main --release -o dist/bin/vampi
//   node scripts/speed-phone.mjs [--pages 300] [--skip-build]
import { execFileSync, spawn } from 'node:child_process'
import { chmodSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { serve } from '../lab/server.mjs'

const root = join(import.meta.dirname, '..'), out = join(root, 'dist/phone'), src = join(root, 'apps/android/test/native')
const option = (name, or) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1] : or }
const run = (program, ...args) => execFileSync(program, args, { cwd: root, stdio: ['ignore', 'inherit', 'inherit'], env: { ...process.env, ...more } })
let more = {}
if (!process.argv.includes('--skip-build')) {
  rmSync(out, { recursive: true, force: true })
  mkdirSync(out, { recursive: true })
  // The libraries that the app links on Android: the stand-in is one of them, the others are empty.
  writeFileSync(join(out, 'none.c'), 'int vampi_nothing_here;\n')
  for (const name of ['vampi_host', 'jnigraphics', 'log']) run('cc', '-shared', '-fPIC', '-o', join(out, `lib${name}.so`), join(out, 'none.c'))
  run('cc', '-shared', '-fPIC', '-O2', '-D_GNU_SOURCE', '-Wall', '-o', join(out, 'libandroid.so'), join(src, 'phone.c'), '-lm', '-lpthread')
  // Without a desktop the toolkit measures and draws nothing here. When the library is linked, three functions of the stand-in come first.
  run('cc', '-c', '-fPIC', '-O2', '-o', join(out, 'kit.o'), join(src, 'kit.c'))
  writeFileSync(join(out, 'cc'), `#!/bin/bash\nfor a in "$@"; do [ "$a" = -shared ] && exec clang "${out}/kit.o" -Wl,--allow-multiple-definition "$@"; done\nexec clang "$@"\n`)
  chmodSync(join(out, 'cc'), 0o755)
  mkdirSync(join(root, 'apps/android/build'), { recursive: true })
  // Without the headers of a desktop the toolkit is the plain one that measures and draws nothing.
  const hide = ['/usr/include/xcb', '/usr/include/fontconfig', '/usr/include/webgpu'].filter(existsSync).flatMap(d => ['--tmpfs', d])
  more = { BLOOD_CC: join(out, 'cc'), BLOOD_CACHE_DIR: join(root, 'dist/phone-cache') }
  run('bwrap', '--dev-bind', '/', '/', ...hide, '--bind', out, join(root, 'apps/android/build'), 'blood', 'build', 'apps/android', '--release', '--emit', 'cdylib', '-o', join(out, 'libphone.so'))
  run('cc', '-o', join(out, 'phone'), join(src, 'main.c'), '-L', out, '-Wl,--no-as-needed', '-lphone', '-landroid', '-ljnigraphics', '-llog', '-lvampi_host', `-Wl,-rpath,${out}`)
}
const s = await serve({ pages: +option('pages', 300), records: 50000 })
try {
  const source = "export const page = { title: 'Hundred', icon: 'list', about: 'A hundred rows' }\nexport default function P() { const [n, setN] = useState(0); return <Col pad={20} gap={4}><Button onPress={() => setN(n + 1)}>Next</Button>{Array.from({ length: 24 }, (_, i) => <Row key={i} gap={8} pad={4} bg=\"surface\" radius={6}><Text size={12}>{'Row ' + i}</Text><Text size={12} color=\"muted\">{'of ' + (n + i)}</Text><Text size={12} grow>{'turn ' + n * i}</Text></Row>)}</Col> }"
  const notes = `export const page = { title: 'Notes', icon: 'list', about: 'All of them' }\nexport default function P() { const l = useRecords('notes', { sort: '-at' }); return <Col w="fill" h="fill" pad={20} gap={12}><Text>{l.length + ' notes'}</Text><List w="fill" grow items={l.length} itemH={64} item={i => <Row h={64} w="fill" gap={12} border="line" borders="b"><Icon name="file" size={16} color="muted" /><Col grow gap={2}><Text weight={600} lines={1}>{l[i] ? l[i].text : ''}</Text><Text size="sm" color="muted" lines={1}>{l[i] ? l[i].tag : ''}</Text></Col></Row>} /></Col> }`
  const link = `vampi://pair?url=${encodeURIComponent(s.url)}&code=${s.code}`
  mkdirSync(join(s.dir, 'phone'))
  const code = await new Promise(done => spawn(join(out, 'phone'), [link, join(s.dir, 'phone'), `RUN:call write ${JSON.stringify({ path: 'pages/hundred', source })}ENDRUN`, `RUN:call write ${JSON.stringify({ path: 'pages/notes', source: notes })}ENDRUN`], { stdio: 'inherit', env: { PATH: '/usr/bin', HOME: s.dir } }).once('exit', done))
  process.exitCode = code ?? 1
} finally { await s.end() }
