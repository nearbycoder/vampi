// A person at the Android app: does the steps of apps/android/test/*.steps on an emulator, against a real server in a folder of its
// own with agents that only pretend (lab/server.mjs). Pictures come to apps/android/build/shots.
//
//   blood build vampi.main -o dist/bin/vampi && scripts/build-android.sh
//   node scripts/test-android.mjs emulator-5554 [apps speed …]      every file without names
//
// It installs the app afresh, so it refuses real phones. In a file, {link} is the link that pairs, {url} the server, {typed} the code for
// hands and {wrong} one that is not, {picture} and {small} two pictures; `---` ends the app and begins again. Every other line is a step of PhoneTest.java.
import { execFile, execFileSync, spawnSync } from 'node:child_process'
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { crc32, deflateSync } from 'node:zlib'
import { copied } from '../lab/fill.mjs'
import { person } from '../lab/person.mjs'
import { serve } from '../lab/server.mjs'

const [serial, ...names] = process.argv.slice(2)
if (!/^emulator-\d+$/.test(serial ?? '')) { console.error('Give an emulator, such as emulator-5554. A phone may hold someone’s data.'); process.exit(1) }
const root = join(import.meta.dirname, '..'), app = join(root, 'apps/android'), out = join(app, 'build/test'), shots = join(app, 'build/shots')
const home = process.env.VAMPI_ANDROID_HOME ?? join(homedir(), '.cache/vampi-android'), tools = join(home, 'sdk/build-tools/36.0.0'), platform = join(home, 'sdk/platforms/android-36/android.jar')
const env = { ...process.env, JAVA_HOME: join(home, 'jdk'), PATH: `${join(home, 'jdk/bin')}:${process.env.PATH}` }
const run = (program, args, more = {}) => execFileSync(program, args, { env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 1 << 28, ...more })
const adb = (...args) => run('adb', ['-s', serial, ...args])
const later = promisify(execFile)
const mine = (...args) => adb('shell', 'run-as', 'dev.vampi.app', ...args)

rmSync(out, { recursive: true, force: true })
for (const d of [out, join(out, 'classes'), shots]) mkdirSync(d, { recursive: true })
run(join(tools, 'aapt2'), ['link', '-o', join(out, 'test.raw'), '-I', platform, '--manifest', join(app, 'test/AndroidManifest.xml'), '--min-sdk-version', '30', '--target-sdk-version', '35', '--debug-mode'])
run('javac', ['-nowarn', '--release', '17', '-cp', platform, '-d', join(out, 'classes'), join(app, 'test/java/dev/vampi/app/test/PhoneTest.java')])
run(join(tools, 'd8'), ['--min-api', '30', '--lib', platform, '--output', out, ...readdirSync(join(out, 'classes/dev/vampi/app/test')).map(f => join(out, 'classes/dev/vampi/app/test', f))])
run(join(tools, 'aapt'), ['add', 'test.raw', 'classes.dex'], { cwd: out })
run(join(tools, 'zipalign'), ['-f', '4', join(out, 'test.raw'), join(out, 'test.aligned')])
run(join(tools, 'apksigner'), ['sign', '--ks', join(home, 'debug.keystore'), '--ks-pass', 'pass:android', '--out', join(out, 'test.apk'), join(out, 'test.aligned')])

// Two pictures for pages: one over the network that is larger than any screen, and one inside its address.
const picture = (w, h, ink) => {
  const row = Buffer.alloc(1 + w * 3), rows = []
  for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) row.set(ink(x / w, y / h), 1 + x * 3); rows.push(Buffer.from(row)) }
  const part = (kind, body) => { const b = Buffer.concat([Buffer.from(kind), body]), n = Buffer.alloc(4), c = Buffer.alloc(4); n.writeUInt32BE(body.length); c.writeUInt32BE(crc32(b)); return Buffer.concat([n, b, c]) }
  const head = Buffer.alloc(13); head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head.set([8, 2, 0, 0, 0], 8)
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), part('IHDR', head), part('IDAT', deflateSync(Buffer.concat(rows))), part('IEND', Buffer.alloc(0))])
}
const large = picture(3600, 2400, (x, y) => (Math.hypot(x * 1.5 - 1.1, y - 0.35) < 0.18 ? [250, 214, 120] : [40 + 150 * y, 60 + 50 * y, 110 - 40 * y]))
const small = `data:image/png;base64,${picture(48, 48, (x, y) => (Math.floor(x * 6) + Math.floor(y * 6)) % 2 ? [198, 27, 54] : [240, 236, 232]).toString('base64')}`
const pictures = createServer((_, answer) => answer.writeHead(200, { 'content-type': 'image/png' }).end(large))
await new Promise(ready => pictures.listen(0, '127.0.0.1', ready))

// The emulator finds this machine at an address of its own.
const seen = url => url.replace('127.0.0.1', '10.0.2.2')
const all = readdirSync(join(app, 'test')).filter(f => f.endsWith('.steps')).map(f => f.slice(0, -6))
const bad = []
spawnSync('adb', ['-s', serial, 'uninstall', 'dev.vampi.app'], { env })
adb('install', '-r', join(root, 'dist/vampi-android-arm64-debug.apk'))
adb('install', '-r', join(out, 'test.apk'))
adb('shell', 'settings', 'put', 'global', 'hide_error_dialogs', '1')
for (const name of names.length ? names : all) {
  // A walk that failed may have left the phone in another shape.
  for (const back of ['wm size reset', 'wm density reset', 'settings put system font_scale 1.0', 'cmd connectivity airplane-mode disable']) adb('shell', ...back.split(' '))
  adb('shell', 'pm', 'clear', 'dev.vampi.app')
  adb('shell', 'pm', 'grant', 'dev.vampi.app', 'android.permission.POST_NOTIFICATIONS')
  const file = readFileSync(name.endsWith('.steps') ? name : join(app, 'test', `${name}.steps`), 'utf8')
  // `# with 300 pages and 50000 records`: what there is from the start.
  const [, pages = 0, records = 0] = /^# with (\d+) pages and (\d+) records/m.exec(file) ?? []
  const s = await serve({ pages: Number(pages), records: Number(records) })
  try {
    const link = `vampi://pair?url=${encodeURIComponent(seen(s.url))}&code=${s.code}`
    const told = { link, url: seen(s.url), typed: s.typed, wrong: s.typed === 'AAAA-BBBB' ? 'BBBB-AAAA' : 'AAAA-BBBB', picture: seen(`http://127.0.0.1:${pictures.address().port}/large.png`), small }
    const text = file.replace(/\{(link|url|typed|wrong|picture|small)\}/g, (_, k) => told[k])
      // What the website copies for these files, as `clip64` and `clipped` take it.
      .replace(/\{copied ([^}]+)\}/g, (_, files) => Buffer.from(copied(...files.split(' '))).toString('base64'))
    for (const part of text.split(/^---$/m)) {
      const steps = join(out, 'steps')
      writeFileSync(steps, part)
      adb('push', steps, '/data/local/tmp/vampi.steps')
      mine('sh', '-c', "'mkdir -p files && cp /data/local/tmp/vampi.steps files/test.steps'")
      // Not in the way of the pictures, which this program gives out itself.
      const { stdout: said } = await later('adb', ['-s', serial, 'shell', 'am', 'instrument', '-w', '-e', 'steps', '/data/data/dev.vampi.app/files/test.steps', 'dev.vampi.app.test/.PhoneTest'], { env, encoding: 'utf8', maxBuffer: 1 << 28 })
      console.log(`${name}:${said.replace(/INSTRUMENTATION_\w+: ?\w*=?|\r/g, '')}`)
      if (!said.includes('PASSED')) { bad.push(name); break }
    }
    // `# the server has KIND WORD …`: asked by another device, once the server was stopped and began again.
    const [, kind, words] = /^# the server has (\S+) (.+)$/m.exec(file) ?? []
    if (kind && !bad.includes(name)) {
      await s.stop(); await s.start('--pair')
      s.token = (await (await s.post('/api/pair', { code: s.code, device: 'A second device' })).json()).token
      const p = await person(s), rows = JSON.stringify(await p.want({ kind })), gone = words.match(/("[^"]*"|[^ "])+/g).filter(w => !rows.includes(w))
      p.close()
      console.log(gone.length ? `BAD the server has no ${gone.join(', ')} in ${kind}: ${rows.slice(0, 600)}` : `ok  the server has ${words} in ${kind}`)
      if (gone.length) bad.push(name)
    }
    for (const f of mine('ls', 'files').split(/\s+/).filter(f => /^test-.*\.png$/.test(f))) {
      writeFileSync(join(shots, f.slice(5)), execFileSync('adb', ['-s', serial, 'exec-out', 'run-as', 'dev.vampi.app', 'cat', `files/${f}`], { env, maxBuffer: 1 << 28 }))
    }
  } finally { await s.end() }
}
pictures.close()
console.log(bad.length ? `Failed: ${bad.join(', ')}` : 'All passed')
process.exit(bad.length ? 1 : 0)
