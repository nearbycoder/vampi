// Writes vendor/psychoscript/src/page/names.blood: the words of the page language, from lab/ref/words.mjs and
// packages/lair/icons.txt, for the check that agents get.
import fs from 'node:fs'
import { PRIMS, SHAPES, HOOKS, NAMES, METHODS } from '../../lab/ref/words.mjs'
const icons = fs.readFileSync(new URL('../lair/icons.txt', import.meta.url), 'utf8').trim().split('\n').map(l => l.split(' ')[0])
const line = (name, about, l) => `/// ${about}\npriv const ${name}: str = " ${[...l].join(' ')} "\n`
const table = m => [...m].map(([k, v]) => `    ("${k}", " ${[...v].join(' ')} "),`).join('\n')
fs.writeFileSync(new URL('../../vendor/psychoscript/src/page/names.blood', import.meta.url), `namespace ps

// The words of the page language (docs/PAGES.md). Made by packages/stage_lab/names.mjs.

${line('READ_HOOKS', 'What `use…` there is.', HOOKS)}
${line('READ_NAMES', 'What a page can use without importing it, beside components.', NAMES)}
${line('READ_METHODS', 'What values can do.', METHODS)}
${line('READ_ICONS', 'The icons.', icons)}
/// The components the engine draws itself, with their properties.
priv fn read_prims() -> Vec<(str, str)> {
    [
${table(PRIMS)}
    ]
}

/// The shapes in a \`Draw\`, with their properties.
priv fn read_shapes() -> Vec<(str, str)> {
    [
${table(SHAPES)}
    ]
}
`)
