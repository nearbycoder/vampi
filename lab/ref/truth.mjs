// Does what the pages say hold? Each topic has its own sums, worked out a second way, in lab/ref/truth/<topic>.mjs.
//   node lab/ref/truth.mjs              every topic
//   node lab/ref/truth.mjs sport money  some of them
import fs from 'node:fs'; import path from 'node:path'
import { tally } from './truth/tools.mjs'
const dir = path.join(import.meta.dirname, 'truth'), asked = process.argv.slice(2), topics = asked.length ? asked : fs.readdirSync(dir).filter(f => f.endsWith('.mjs') && f !== 'tools.mjs').map(f => f.slice(0, -4))
for (const t of topics) { const was = tally(); await import(`./truth/${t}.mjs`); const is = tally(); console.log(`${t}: ${is.right - was.right} of ${is.all - was.all} hold`) }
const { right, all } = tally(); process.exit(right === all ? 0 : 1)
