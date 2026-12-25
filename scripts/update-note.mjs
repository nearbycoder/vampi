// Writes vampi-update.txt, by which the app finds a new version of itself: a signature on the first line, and after it the version and the
// SHA-256 and size of each download. `packages/renew/release.blood` reads it.
//   node scripts/update-note.mjs FOLDER        for the downloads in FOLDER; VAMPI_UPDATE_KEY has the private key, as PEM
//   node scripts/update-note.mjs --check [TAG] every part says the same version, and the tag too
import { createHash, createPrivateKey, createPublicKey, sign, verify } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const FILES = { mac: 'Vampi-macos.dmg', windows: 'Vampi-windows-x86_64.zip', 'linux-x86_64': 'Vampi-linux-x86_64.tar.gz' }
const OPTIONAL_FILES = {
  'linux-arm64': 'Vampi-linux-arm64.tar.gz',
  'server-linux-x86_64': 'vampi-server-linux-x86_64.tar.gz',
  'server-linux-arm64': 'vampi-server-linux-arm64.tar.gz',
  'server-macos-arm64': 'vampi-server-macos-arm64.tar.gz',
  'server-macos-x86_64': 'vampi-server-macos-x86_64.tar.gz',
  'server-windows-x86_64': 'vampi-server-windows-x86_64.zip',
  'android-arm64': 'Vampi-android-arm64.apk',
  'android-universal': 'Vampi-android-universal.apk',
}
const said = (file, name) => readFileSync(join(root, file), 'utf8').match(new RegExp(`const ${name}: str = "([^"]+)"`))?.[1]
const stop = why => { console.error(`update-note: ${why}`); process.exit(1) }

const version = said('packages/renew/release.blood', 'VERSION')
if (!/^\d+\.\d+\.\d+$/.test(version ?? '')) stop(`packages/renew says version ${version}`)
if (said('packages/coven/you.blood', 'VERSION') !== version) stop(`packages/coven/you.blood says ${said('packages/coven/you.blood', 'VERSION')} and packages/renew/release.blood ${version}`)

const [first, tag] = process.argv.slice(2)
if (first === '--check') {
  if (tag && tag !== `v${version}`) stop(`the tag is ${tag} and the version ${version}. An app would look for this version for ever`)
  console.log(version)
} else {
  if (!first) stop('which folder are the downloads in?')
  if (!process.env.VAMPI_UPDATE_KEY) stop('VAMPI_UPDATE_KEY is not set, so no app would find this version')
  const key = createPrivateKey(process.env.VAMPI_UPDATE_KEY)
  const half = createPublicKey(key)
  const known = said('packages/renew/release.blood', 'KEY')
  if (half.export({ format: 'der', type: 'spki' }).subarray(-32).toString('hex') !== known) stop('this key is not the one the app knows')
  const entry = name => {
    const bytes = readFileSync(join(first, name))
    return { name, sha256: createHash('sha256').update(bytes).digest('hex'), bytes: bytes.length }
  }
  const files = Object.fromEntries(Object.entries(FILES).map(([kind, name]) => [kind, entry(name)]))
  for (const [kind, name] of Object.entries(OPTIONAL_FILES)) {
    if (existsSync(join(first, name))) files[kind] = entry(name)
  }
  const text = JSON.stringify({ version, files }) + '\n'
  const signed = sign(null, Buffer.from(text), key)
  if (!verify(null, Buffer.from(text), half, signed)) stop('the signature does not hold')
  writeFileSync(join(first, 'vampi-update.txt'), `${signed.toString('base64')}\n${text}`)
  console.log(`vampi-update.txt for ${version}: ${Object.values(files).map(f => f.name).join(', ')}`)
}
