// The desktop app on a display of its own that nobody sees, with a pointer and a keyboard. Nothing of the person who runs it is
// seen or touched: HOME, the settings, the message bus and the display are all made for it in a temporary folder.
//
//   const d = await display(); const a = await d.app({ dir: 'one' }); await a.told(); await a.press('Connect'); await d.whole('x.png'); d.end()
//
// Build the app first: scripts/desktop.sh build. Linux with KWin only.
import { execFileSync, spawn } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { connect } from 'node:net'
import { createInterface } from 'node:readline'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

export const ROOT = fileURLToPath(new URL('../../..', import.meta.url)).replace(/\/$/, ''), sleep = ms => new Promise(d => setTimeout(d, ms))
export const APP = process.env.VAMPI_APP ?? join(ROOT, 'dist/desktop/bin/vampi')
/** The numbers of keys on a US keyboard. */
const KEYS = { esc: 1, back: 14, tab: 15, enter: 28, ctrl: 29, shift: 42, alt: 56, space: 57, f1: 59, f11: 87, home: 102, up: 103, pageup: 104, left: 105, right: 106, end: 107, down: 108, pagedown: 109, delete: 111 }
for (const [from, row] of [[2, '1234567890-='], [16, 'qwertyuiop[]'], [30, "asdfghjkl;'`"], [43, '\\zxcvbnm,./']]) [...row].forEach((c, i) => KEYS[c] = from + i)
const SHIFTED = Object.fromEntries([...'!@#$%^&*()_+{}:"~|<>?'].map((c, i) => [c, '1234567890-=[];\'`\\,./'[i]]))

export async function display({ width = 1280, height = 860, scale = 1 } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'vampi-desk-')), run = join(dir, 'run'), socket = 'desk'
  for (const d of ['run', 'config', 'home']) mkdirSync(join(dir, d), { mode: 0o700 })
  const env = { PATH: '/usr/bin:/bin', HOME: join(dir, 'home'), XDG_RUNTIME_DIR: run, XDG_CONFIG_HOME: join(dir, 'config'), LANG: 'de_DE.UTF-8', TZ: 'Europe/Berlin' }
  // A bus that starts nothing by itself.
  writeFileSync(join(dir, 'bus.conf'), `<!DOCTYPE busconfig PUBLIC "-//freedesktop//DTD D-Bus Bus Configuration 1.0//EN" "http://www.freedesktop.org/standards/dbus/1.0/busconfig.dtd">
<busconfig><type>session</type><listen>unix:path=${run}/bus</listen><auth>EXTERNAL</auth><policy context="default"><allow send_destination="*" eavesdrop="true"/><allow eavesdrop="true"/><allow own="*"/></policy></busconfig>`)
  const kids = [], log = []
  // Also when the test breaks off.
  process.once('exit', () => { for (const c of kids) c.kill('SIGKILL'); rmSync(dir, { recursive: true, force: true }) })
  const start = (cmd, args, more = {}, stdio = ['pipe', 'pipe', 'pipe']) => { const c = spawn(cmd, args, { env: { ...env, ...more }, stdio, cwd: dir }); kids.push(c); c.stderr?.on('data', t => log.push(`${cmd.split('/').pop()}: ${t}`)); c.on('error', e => log.push(String(e))); return c }
  start('/usr/bin/dbus-daemon', [`--config-file=${dir}/bus.conf`, '--nofork'])
  for (let i = 0; i < 200 && !existsSync(run + '/bus'); i++) await sleep(20)
  env.DBUS_SESSION_BUS_ADDRESS = `unix:path=${run}/bus`
  // Takes the place of the desktop's notices, and writes them down.
  const notes = [], bell = start('/usr/bin/python3', ['-I', join(ROOT, 'lab/ref/native/notices.py')])
  createInterface({ input: bell.stdout }).on('line', l => notes.push(l))
  start('/usr/bin/kwin_wayland', ['--virtual', '--no-lockscreen', '--no-global-shortcuts', '--width', String(width), '--height', String(height), '--scale', String(scale), '--socket', socket], { KWIN_WAYLAND_NO_PERMISSION_CHECKS: '1', KWIN_SCREENSHOT_NO_PERMISSION_CHECKS: '1' })
  for (let i = 0; i < 500 && !existsSync(`${run}/${socket}`); i++) await sleep(20)
  env.WAYLAND_DISPLAY = socket
  // What it is given on its own command line it forgets again.
  if (scale !== 1) await new Promise(done => start('/usr/bin/kscreen-doctor', [`output.1.scale.${scale}`], { QT_QPA_PLATFORM: 'wayland' }).once('exit', done))
  const built = join(ROOT, 'dist/native/hands'); mkdirSync(join(ROOT, 'dist/native'), { recursive: true })
  execFileSync('/usr/bin/cc', ['-O1', '-o', built, join(ROOT, 'lab/ref/native/hands.c'), '-lwayland-client', '-lm'], { stdio: 'inherit' })
  const hands = start(built, []), waits = []
  createInterface({ input: hands.stdout }).on('line', () => waits.shift()?.())
  const hand = line => new Promise((done, not) => { if (hands.exitCode !== null) return not(Error('no hands: ' + log.join(''))); waits.push(done); hands.stdin.write(line + '\n') })
  // The display answers: what is timed after this is the app alone.
  await hand('wait 1')
  const d = {
    dir, env, log, notes, hand, start, width, height,
    /** The app, with settings in a folder of their own. It is there when it says so. */
    async app({ name = 'app', args = [], more = {}, program = APP } = {}) {
      const keep = join(dir, name), lab = join(dir, name + '-lab'); mkdirSync(lab, { recursive: true }); rmSync(join(lab, 'port'), { force: true })
      const at = performance.now()
      const child = start(program, args, { VAMPI_CONFIG_DIR: keep, VAMPI_LAB: lab, ...more })
      child.stdout.on('data', t => log.push(`app: ${t}`))
      const a = {
        child, keep, origin: [0, 0],
        ask: q => new Promise((done, not) => { const port = +readFileSync(join(lab, 'port'), 'utf8'), s = connect(port, '127.0.0.1'); let t = ''; s.on('connect', () => s.write(q + '\n')).on('data', b => t += b).on('close', () => { try { done(JSON.parse(t)) } catch (e) { not(Error(`${q}: ${e.message}: ${t.slice(0, 300)}`)) } }).on('error', not).setTimeout(5000, () => { s.destroy(); not(Error(`the app does not answer “${q}”`)) }) }),
        told: () => a.ask('told'), names: () => a.ask('names'), fields: () => a.ask('fields'), times: () => a.ask('times'),
        words: async () => (await a.names()).map(n => n.name).join('\n'),
        async until(test, what, ms = 10000) { for (const end = Date.now() + ms; ;) { const got = await test(); if (got) return got; if (Date.now() > end) throw Error(`waited too long for ${what}. On the screen:\n${(await a.words()).slice(0, 1500)}\n${JSON.stringify(await a.told())}\n${log.join('').slice(-1500)}`); await sleep(15) } },
        says: (words, ms) => a.until(async () => (await a.words()).includes(words), `the words “${words}”`, ms),
        gone: (words, ms) => a.until(async () => !(await a.words()).includes(words), `“${words}” to go`, ms),
        find: (name, { role = 'button', last } = {}) => a.until(async () => { const l = (await a.names()).filter(n => (role === null || n.role === role) && (name instanceof RegExp ? name.test(n.name) : n.name === name) && n.at[2] > 0 && n.at[3] > 0); return last ? l.at(-1) : l[0] }, `“${name}” to press`),
        /** Where the window stands, from where the pointer is in it. */
        async place() { let t; await a.until(async () => { await hand(`move ${width / 2} ${height / 2}`); await sleep(60); await hand(`move ${width / 2 + 3} ${height / 2 + 2}`); await sleep(120); t = await a.told(); return t.pointer[0] >= 0 }, 'the window to be under the pointer'); a.origin = [width / 2 + 3 - t.pointer[0], height / 2 + 2 - t.pointer[1]]; return a.origin },
        move: (x, y) => hand(`move ${a.origin[0] + x} ${a.origin[1] + y}`),
        async click(x, y, code = 272) { await a.move(x, y); await sleep(20); await hand(`button ${code} 1`); await sleep(25); await hand(`button ${code} 0`) },
        /** Presses what has this name, and rolls it into the window first. */
        async press(name, o, code) {
          const { height: tall } = await a.told()
          for (let i = 0; ; i++) {
            // Only what stands still: a page that has just come still moves.
            const was = await a.find(name, o); await sleep(60)
            const { at: [x, y, w, h] } = await a.find(name, o), mid = y + h / 2
            if (Math.abs(was.at[0] - x) + Math.abs(was.at[1] - y) > 1) continue
            if (i > 30 || mid > 8 && mid < tall - 24) return a.click(x + w / 2, mid, code)
            await a.move(x + w / 2, tall / 2); await hand(`wheel 0 ${mid < 8 ? -30 : 30}`); await sleep(120)
          }
        },
        async write(label, words) { const f = await a.until(async () => (await a.fields()).find(f => f.name === label && f.at[2] > 0), `a field “${label}”`), [x, y, w, h] = f.at; await a.click(x + Math.min(w / 2, 60), y + h / 2); await a.until(async () => (await a.told()).typing, 'the field to take words'); await d.type(words) },
        /** Another start of the app, which has something to say to this one. */
        again: word => new Promise(done => start(APP, [word], { VAMPI_CONFIG_DIR: keep }).once('exit', done)),
        async go(address) { const code = await a.again('vampi:' + address); if (code !== 0) throw Error(`the second start ended with ${code}`) },
        close: () => new Promise(done => { if (child.exitCode !== null) return done(child.exitCode); child.once('exit', done); d.keys('ctrl+q'); setTimeout(() => child.kill('SIGKILL'), 5000).unref() }),
      }
      for (let i = 0; !existsSync(join(lab, 'port')); i++) { if (child.exitCode !== null || i > 3000) throw Error('the app did not start: ' + log.join('')); await sleep(5) }
      await a.until(async () => (await a.told()).frames > 0, 'a first picture')
      a.began = performance.now() - at
      return a
    },
    /** `ctrl+a`, `enter`: one press each. */
    async keys(...all) { for (const k of all) { const l = k === '+' ? ['+'] : k.split('+'); for (const x of l) await hand(`key ${KEYS[x]} 1`); for (const x of l.reverse()) await hand(`key ${KEYS[x]} 0`) } },
    async type(text, ms = 6) { for (const c of text) { const up = /[A-Z]/.test(c) || SHIFTED[c], k = KEYS[c === ' ' ? 'space' : c === '\n' ? 'enter' : SHIFTED[c] ?? c.toLowerCase()]; if (up) await hand(`key 42 1`); await hand(`key ${k} 1`); await hand(`key ${k} 0`); if (up) await hand(`key 42 0`); if (ms) await sleep(ms) } },
    /** What the display shows, with all windows. */
    async whole(path) { await new Promise(done => start('/usr/bin/spectacle', ['--background', '--nonotify', '--fullscreen', '--output', path], { QT_QPA_PLATFORM: 'wayland' }).once('exit', done)); return path },
    async end() { for (const c of kids.reverse()) if (c.exitCode === null) c.kill('SIGTERM'); await sleep(200); for (const c of kids) if (c.exitCode === null && c.signalCode === null) c.kill('SIGKILL'); rmSync(dir, { recursive: true, force: true }) },
  }
  return d
}
