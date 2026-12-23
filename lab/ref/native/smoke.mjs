// Opens the desktop app on a display of its own and saves what that shows: node lab/ref/native/smoke.mjs dist/smoke.png [SCALE]
import { statSync } from 'node:fs'
import { resolve } from 'node:path'
import { display, sleep } from './live.mjs'

const [out, scale = '1'] = process.argv.slice(2), d = await display({ scale: +scale })
let bad = 0
try {
  const a = await d.app(); await a.says('Connect to Vampi'); await sleep(300); await d.whole(resolve(out))
  const told = await a.told(); if (told.scale !== +scale) throw Error(`the app draws ${told.scale} pixels a point on a display with ${scale}`)
  // A desktop with nothing on it yet is one flat colour, which packs into a few KB.
  if (statSync(out).size < 8000) throw Error('nothing is on the picture')
  if (await a.close() !== 0) throw Error('it did not end well')
  console.log(out)
} catch (e) { console.error(e.message); bad = 1 } finally { await d.end() }
process.exit(bad)
