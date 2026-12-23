// A person at the Android app: does the steps of apps/android/test/*.steps on an emulator, against a real server in a folder of its
// own with agents that only pretend (lab/server.mjs). Pictures come to apps/android/build/shots.
//
//   blood build vampi.main -o dist/bin/vampi && scripts/build-android.sh
//   node scripts/test-android.mjs emulator-5554 [walk speed …]      every file without names
//
// It installs the app afresh, so it refuses real phones. In a file, {link} is the link that pairs and {url} the server; `---` ends the
// app and begins again. Every other line is a step of PhoneTest.java.
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { serve } from '../lab/server.mjs'

const [serial, ...names] = process.argv.slice(2)
if (!/^emulator-\d+$/.test(serial ?? '')) { console.error('Give an emulator, such as emulator-5554. A phone may hold someone’s data.'); process.exit(1) }
const root = join(import.meta.dirname, '..'), app = join(root, 'apps/android'), out = join(app, 'build/test'), shots = join(app, 'build/shots')
const home = process.env.VAMPI_ANDROID_HOME ?? join(homedir(), '.cache/vampi-android'), tools = join(home, 'sdk/build-tools/36.0.0'), platform = join(home, 'sdk/platforms/android-36/android.jar')
const env = { ...process.env, JAVA_HOME: join(home, 'jdk'), PATH: `${join(home, 'jdk/bin')}:${process.env.PATH}` }
const run = (program, args, more = {}) => execFileSync(program, args, { env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 1 << 28, ...more })
const adb = (...args) => run('adb', ['-s', serial, ...args])
const mine = (...args) => adb('shell', 'run-as', 'dev.vampi.app', ...args)

rmSync(out, { recursive: true, force: true })
for (const d of [out, join(out, 'classes'), shots]) mkdirSync(d, { recursive: true })
run(join(tools, 'aapt2'), ['link', '-o', join(out, 'test.raw'), '-I', platform, '--manifest', join(app, 'test/AndroidManifest.xml'), '--min-sdk-version', '30', '--target-sdk-version', '35', '--debug-mode'])
run('javac', ['-nowarn', '--release', '17', '-cp', platform, '-d', join(out, 'classes'), join(app, 'test/java/dev/vampi/app/test/PhoneTest.java')])
run(join(tools, 'd8'), ['--min-api', '30', '--lib', platform, '--output', out, ...readdirSync(join(out, 'classes/dev/vampi/app/test')).map(f => join(out, 'classes/dev/vampi/app/test', f))])
run(join(tools, 'aapt'), ['add', 'test.raw', 'classes.dex'], { cwd: out })
run(join(tools, 'zipalign'), ['-f', '4', join(out, 'test.raw'), join(out, 'test.aligned')])
run(join(tools, 'apksigner'), ['sign', '--ks', join(home, 'debug.keystore'), '--ks-pass', 'pass:android', '--out', join(out, 'test.apk'), join(out, 'test.aligned')])

const all = readdirSync(join(app, 'test')).filter(f => f.endsWith('.steps')).map(f => f.slice(0, -6))
const s = await serve({ library: Number(process.env.VAMPI_LIBRARY ?? 0) })
let bad = 0
try {
  // The emulator finds this machine at an address of its own.
  const url = s.url.replace('127.0.0.1', '10.0.2.2')
  spawnSync('adb', ['-s', serial, 'uninstall', 'dev.vampi.app'], { env })
  adb('install', '-r', join(root, 'dist/vampi-android-arm64-debug.apk'))
  adb('install', '-r', join(out, 'test.apk'))
  adb('shell', 'settings', 'put', 'global', 'hide_error_dialogs', '1')
  adb('shell', 'pm', 'grant', 'dev.vampi.app', 'android.permission.POST_NOTIFICATIONS')
  for (const name of names.length ? names : all) {
    const file = existsSync(name) ? name : join(app, 'test', `${name}.steps`)
    const link = `vampi://pair?url=${encodeURIComponent(url)}&code=${s.code}`
    for (const part of readFileSync(file, 'utf8').replaceAll('{link}', link).replaceAll('{url}', url).split(/^---$/m)) {
      const steps = join(out, 'steps')
      writeFileSync(steps, part)
      adb('push', steps, '/data/local/tmp/vampi.steps')
      mine('sh', '-c', "'mkdir -p files && cp /data/local/tmp/vampi.steps files/test.steps'")
      const said = adb('shell', 'am', 'instrument', '-w', '-e', 'steps', '/data/data/dev.vampi.app/files/test.steps', 'dev.vampi.app.test/.PhoneTest')
      console.log(`${name}:${said.replace(/INSTRUMENTATION_\w+: ?\w*=?|\r/g, '')}`)
      if (!said.includes('PASSED')) { bad = 1; break }
    }
    if (bad) break
  }
  for (const f of mine('ls', 'files').split(/\s+/).filter(f => /^test-.*\.png$/.test(f))) {
    writeFileSync(join(shots, f.slice(5)), execFileSync('adb', ['-s', serial, 'exec-out', 'run-as', 'dev.vampi.app', 'cat', `files/${f}`], { env, maxBuffer: 1 << 28 }))
    mine('rm', `files/${f}`)
  }
} finally { await s.end() }
process.exit(bad)
