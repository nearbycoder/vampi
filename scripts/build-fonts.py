#!/usr/bin/env python3
"""Makes the sixteen fonts of docs/PAGES.md from the @fontsource packages in lab/node_modules.

    npm ci --prefix lab
    uv run --with 'fonttools[woff]==4.69.1' --with uharfbuzz==0.57.0 scripts/build-fonts.py

The result is committed, so only a change of the fonts needs this:
  assets/fonts/web/FACE[-ext|-greek|-cyrillic].woff2   what a browser loads, piece by piece
  assets/fonts/native/FACE.ttf                         one file with all pieces, for the other shells
  packages/client/fonts_data.blood, apps/web/shell/faces.js   what the client and the browser know of them
  third-party/fonts/NAME-LICENSE

A FACE is NAME-WEIGHT, with an `i` for italic. The client adds up widths by itself, so that text is
measured before a font has arrived and the same way everywhere. For that the files hold only what the
client knows too: one glyph per character, its width, and kerning between two classes of characters.
Ligatures, alternates and hinting go. OFL keeps some names for the originals, so these have our own.
"""
import os, re, sys, unicodedata
from concurrent.futures import ProcessPoolExecutor
from io import BytesIO
from pathlib import Path
import uharfbuzz as hb
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
FROM = ROOT / 'lab/node_modules/@fontsource'
# The order gives the face numbers. Never change it, only add.
NAMES = dict(sans='inter', serif='source-serif-4', mono='jetbrains-mono', grotesk='space-grotesk', geo='outfit', rounded='nunito',
             didone='playfair-display', slab='zilla-slab', display='anton', black='archivo-black', condensed='barlow-condensed',
             type='courier-prime', hand='caveat', script='pacifico', pixel='press-start-2p', terminal='vt323')
WEIGHTS = range(300, 1000, 100)

def span(text):
    out = set()
    for part in text.split():
        a, _, b = part.partition('-')
        out |= set(range(int(a, 16), int(b or a, 16) + 1))
    return out
# The pieces of docs, in the order a character is looked for. The same ranges are in faces.js.
PIECES = {
    '': span('20-7e a0-ff 131 152-153 2c6 2da 2dc 2010-2027 2030-205e 20ac 2122 2190-2193 2212 2215'),
    'ext': span('100-130 132-151 154-17f 18f 192 1a0-1a1 1af-1b0 1cd-1dc 1e6-1e7 1fa-21b 237 259 2bb-2bc 2c7 2d8-2dd 300-304 306-30c 323 1e80-1e85 1e9e 1ea0-1ef9 20a0-20ab 20ad-20bf'),
    'greek': span('370-3ff'),
    'cyrillic': span('400-45f 490-491 4b0-4b1 2116'),
}
PIECES['ext'] -= PIECES['']
SOURCES = {'': ['latin'], 'ext': ['latin-ext', 'vietnamese'], 'greek': ['greek'], 'cyrillic': ['cyrillic', 'cyrillic-ext']}
CHARS = [c for p in PIECES.values() for c in sorted(p)]

def base(c):
    """The character that `c` is kerned like, or None."""
    d = ord({'Ø': 'O', 'ø': 'o'}.get(chr(c)) or unicodedata.normalize('NFD', chr(c))[0]) if c < 0x100 else c
    return d if 33 <= d < 127 or 0x391 <= d <= 0x3c9 or 0x410 <= d <= 0x44f else None
KERNED = {p: [c for c in sorted(PIECES[p]) if base(c)] for p in ('', 'greek', 'cyrillic')}
BASES = {p: sorted({base(c) for c in cs}) for p, cs in KERNED.items()}

def read(job):
    """The outlines, widths and kerning of one face, in thousandths of its size."""
    name, weight, italic = job
    at = FROM / NAMES[name] / 'files'
    glyphs, kern, head = {}, {}, None
    for piece, sources in SOURCES.items():
        for source in sources:
            file = at / f"{NAMES[name]}-{source}-{weight}-{'italic' if italic else 'normal'}.woff2"
            if not file.exists(): continue
            font = TTFont(file)
            up = font['head'].unitsPerEm
            head = head or dict(up=up, up_by=font['hhea'].ascent / up, down=-font['hhea'].descent / up, gap=font['hhea'].lineGap / up,
                                cap=getattr(font['OS/2'], 'sCapHeight', 0) / up or 0.7, x=getattr(font['OS/2'], 'sxHeight', 0) / up or 0.5,
                                owner=font['name'].getDebugName(0))
            cmap, shapes = font.getBestCmap(), font.getGlyphSet()
            for c in PIECES[piece]:
                if c in cmap and c not in glyphs:
                    pen = DecomposingRecordingPen(shapes); shapes[cmap[c]].draw(pen)
                    glyphs[c] = (font['hmtx'][cmap[c]][0], pen.value)
            if piece in BASES and source == sources[0]:
                font.flavor = None; raw = BytesIO(); font.save(raw)
                shaper = hb.Font(hb.Face(raw.getvalue()))
                def wide(text):
                    buffer = hb.Buffer(); buffer.add_str(text); buffer.guess_segment_properties()
                    hb.shape(shaper, buffer, {'liga': False, 'calt': False, 'clig': False, 'kern': True})
                    return sum(p.x_advance for p in buffer.glyph_positions)
                have = [c for c in BASES[piece] if c in glyphs]
                alone = {c: wide(chr(c)) for c in have}
                kern[piece] = {(a, b): k for a in have for b in have if abs(k := (wide(chr(a) + chr(b)) - alone[a] - alone[b]) * 1000 / up) >= 6}
    return job, head, glyphs, kern

QUANTUM = 4 # thousandths
def group(rows, most):
    """Puts rows that are nearly equal together. Returns the group of each row."""
    groups = [[i] for i in range(len(rows))]
    mean = [list(r) for r in rows]
    far = lambda a, b: max(abs(x - y) for x, y in zip(a, b)) + sum(abs(x - y) for x, y in zip(a, b)) / 8
    dist = {(i, j): far(mean[i], mean[j]) for i in range(len(rows)) for j in range(i)}
    live = set(range(len(rows)))
    while len(live) > 1:
        i, j = min(dist, key=dist.get)
        if dist[i, j] > QUANTUM * 2 and len(live) <= most: break
        a, b = len(groups[i]), len(groups[j])
        mean[j] = [(x * b + y * a) / (a + b) for x, y in zip(mean[j], mean[i])]
        groups[j] += groups[i]; live.remove(i)
        dist = {k: v for k, v in dist.items() if i not in k}
        for k in live:
            if k != j: dist[max(k, j), min(k, j)] = far(mean[k], mean[j])
    # The first class is the one that kerns with nothing.
    order = sorted(live, key=lambda g: (any(abs(x) >= QUANTUM / 2 for x in mean[g]), g))
    return {row: n for n, g in enumerate(order) for row in groups[g]}, len(order)

def classes(faces):
    """One set of kerning classes for all weights of a font, and a table for its lightest, its regular and its heaviest."""
    weights = [f[0][1] for f in faces]
    masters = sorted({min(weights), max(weights)} | ({400} if 400 in weights else set()))
    out = {}
    for piece, bases in BASES.items():
        tables = [f[3].get(piece) for f in faces if f[0][1] in masters]
        if not any(tables): continue
        n = len(bases)
        grid = [[[t.get((a, b), 0) for b in bases] for a in bases] for t in tables]
        most = 20 if piece == '' else 12
        left, ln = group([[g[a][b] for g in grid for b in range(n)] for a in range(n)], most)
        right, rn = group([[g[a][b] for g in grid for a in range(n)] for b in range(n)], most)
        cells = [[0] * (ln * rn) for _ in masters]
        for m, g in enumerate(grid):
            for l in range(ln):
                for r in range(rn):
                    # A pair that does not kern has no say, so that a few letters of a class keep theirs.
                    v = [g[a][b] for a in range(n) if left[a] == l for b in range(n) if right[b] == r]
                    cells[m][l * rn + r] = max(-44, min(44, round(sum(v) / len(v) / QUANTUM)))
        out[piece] = dict(left=[left[i] for i in range(n)], right=[right[i] for i in range(n)], ln=ln, rn=rn, cells=cells)
    return masters, out

def widths(faces):
    """One width in thousandths for characters that nearly have it in every weight, so that fewer are kept."""
    chars = [c for c in CHARS if all(c in f[2] for f in faces)]
    exact = {c: [f[2][c][0] * 1000 / f[1]['up'] for f in faces] for c in chars}
    kept, out = [], {}
    for c in chars:
        near = next((k for k in kept if max(abs(a - b) for a, b in zip(k, exact[c])) <= 1.5), None)
        if near is None: near = tuple(round(x) for x in exact[c]); kept.append(near)
        out[c] = near
    return out

def kern_at(masters, cells, weight, i):
    hi = next(k for k, m in enumerate(masters) if m >= weight)
    if masters[hi] == weight: return cells[hi][i] * QUANTUM
    lo = hi - 1
    return (cells[lo][i] * (masters[hi] - weight) + cells[hi][i] * (weight - masters[lo])) * QUANTUM / (masters[hi] - masters[lo])

def write(args):
    """Writes the files of one face."""
    (name, weight, italic), head, glyphs, wides, masters, kern = args
    glyphs = {c: (round(w * head['up'] / 1000), glyphs[c][1]) for c, w in wides.items()}
    up, face, sizes = head['up'], f"{name}-{weight}{'i' if italic else ''}", {}
    def save(chars, pieces, path, flavor):
        chars = [c for c in chars if c in glyphs]
        if not chars: return
        order = ['.notdef'] + [f'u{c:04X}' for c in chars]
        fb = FontBuilder(up, isTTF=True)
        fb.setupGlyphOrder(order); fb.setupCharacterMap({c: f'u{c:04X}' for c in chars})
        shapes = {'.notdef': TTGlyphPen(None).glyph()}
        for c in chars:
            pen = TTGlyphPen(None)
            for op, a in glyphs[c][1]: getattr(pen, op)(*a)
            shapes[f'u{c:04X}'] = pen.glyph()
        fb.setupGlyf(shapes)
        wide = {f'u{c:04X}': glyphs[c][0] for c in chars} | {'.notdef': up // 2}
        fb.setupHorizontalMetrics({g: (w, getattr(shapes[g], 'xMin', 0) or 0) for g, w in wide.items()})
        a, d, gap = round(head['up_by'] * up), round(head['down'] * up), round(head['gap'] * up)
        fb.setupHorizontalHeader(ascent=a, descent=-d, lineGap=gap)
        family = f'Vampi {name.title()}'
        fb.setupNameTable(dict(copyright=head['owner'] or '', familyName=f'{family} {weight}', styleName='Italic' if italic else 'Regular', uniqueFontIdentifier=f'vampi-{face}',
                               fullName=f'{family} {weight}' + (' Italic' if italic else ''), psName=f'Vampi-{face}', version='Version 1.0',
                               licenseDescription='SIL Open Font License, Version 1.1', licenseInfoURL='https://openfontlicense.org'), mac=False)
        fb.setupOS2(sTypoAscender=a, sTypoDescender=-d, sTypoLineGap=gap, usWinAscent=a, usWinDescent=d, sCapHeight=round(head['cap'] * up), sxHeight=round(head['x'] * up),
                    usWeightClass=weight, fsSelection=0x80 | (1 if italic else 0x40), fsType=0, version=4)
        fb.setupPost(keepGlyphNames=False, isFixedPitch=int(name in ('mono', 'type', 'pixel', 'terminal')), italicAngle=-10 if italic else 0)
        fb.font['head'].macStyle = 2 if italic else 0
        rules = []
        for p in pieces:
            k = kern.get(p)
            if not k: continue
            side = lambda which, n: [[f'u{c:04X}' for c in KERNED[p] if c in glyphs and k[which][BASES[p].index(base(c))] == i] for i in range(n)]
            ls, rs, lines = side('left', k['ln']), side('right', k['rn']), []
            for l, lg in enumerate(ls):
                for r, rg in enumerate(rs):
                    v = round(kern_at(masters, k['cells'], weight, l * k['rn'] + r) * up / 1000)
                    if v and lg and rg: lines.append(f"pos [{' '.join(lg)}] [{' '.join(rg)}] {v};")
            if lines: rules.append(f"lookup k{len(rules)} {{ {' '.join(lines)} }} k{len(rules)};")
        if rules:
            systems = ''.join(f'languagesystem {s} dflt;' for s in ('DFLT', 'latn', 'grek', 'cyrl'))
            addOpenTypeFeaturesFromString(fb.font, f"{systems} feature kern {{ {' '.join(rules)} }} kern;")
        fb.font.flavor = flavor; path.parent.mkdir(parents=True, exist_ok=True); fb.save(path)
        sizes[path.name] = path.stat().st_size
    for piece, chars in PIECES.items():
        save(sorted(chars), [piece], ROOT / f"assets/fonts/web/{face}{'-' + piece if piece else ''}.woff2", 'woff2')
    save(sorted(CHARS), list(PIECES), ROOT / f'assets/fonts/native/{face}.ttf', None)
    return sizes

# Numbers as text that needs no escapes in Blood: 90 signs from '#' on, without '$' and '\'.
SIGNS = [chr(c) for c in range(35, 127) if chr(c) not in '$\\']
one = lambda n: SIGNS[n]
two = lambda n: SIGNS[n // 90] + SIGNS[n % 90]

def main():
    jobs = [(n, w, i) for n in NAMES for i in (0, 1) for w in WEIGHTS
            if (FROM / NAMES[n] / 'files' / f"{NAMES[n]}-latin-{w}-{'italic' if i else 'normal'}.woff2").exists()]
    with ProcessPoolExecutor(min(8, os.cpu_count())) as pool:
        faces = list(pool.map(read, jobs))
        styles = {}
        for f in faces: styles.setdefault((f[0][0], f[0][2]), []).append(f)
        kerning = dict(zip(styles, pool.map(classes, styles.values())))
        measured = {k: widths(fs) for k, fs in styles.items()}
        for f in (ROOT / 'assets/fonts/web', ROOT / 'assets/fonts/native'):
            for old in f.glob('*'): old.unlink()
        sizes = {}
        for s in pool.map(write, [(f[0], f[1], f[2], {c: w[styles[f[0][0], f[0][2]].index(f)] for c, w in measured[f[0][0], f[0][2]].items()}, *kerning[f[0][0], f[0][2]]) for f in faces]): sizes |= s
    # What the client knows. Characters that are equally wide in all weights of a style share a number.
    rows, blob = [], []
    def put(text):
        at = sum(map(len, blob)); blob.append(text); return at
    for (name, italic), fs in styles.items():
        weights = [f[0][1] for f in fs]
        vector = measured[name, italic].get
        seen = {}
        which = ''.join(two(seen.setdefault(v, len(seen) + 1)) if (v := vector(c)) else two(0) for c in CHARS)
        wide = ''.join(two(x) for v in seen for x in v)
        masters, kern = kerning[name, italic]
        h = next(f for f in fs if f[0][1] == min(weights, key=lambda w: abs(w - 400)))[1]
        ks = []
        for p in BASES:
            k = kern.get(p)
            ks.append(f"FontKern {{ sides: {put(''.join(map(one, k['left'] + k['right'])))}, cells: {put(''.join(one(c + 45) for t in k['cells'] for c in t))}, rows: {k['ln']}, cols: {k['rn']} }}" if k else 'FontKern {}')
        pad = (masters + [0, 0])[:3]
        rows.append(f"    FontStyle {{ font: {list(NAMES).index(name)}, italic: {'true' if italic else 'false'}, light: {weights[0]}, heavy: {weights[-1]}, step: {weights[1] - weights[0] if len(weights) > 1 else 100}, "
                    f"which: {put(which)}, wide: {put(wide)}, up: {h['up_by']:.4f}, down: {h['down']:.4f}, cap: {h['cap']:.4f}, x: {h['x']:.4f}, masters: {pad}, kern: [{', '.join(ks)}] }}")
        print(name, 'italic' if italic else 'upright', weights, len(seen), 'widths;', ', '.join(f"{p or 'latin'} {k['ln']}x{k['rn']}" for p, k in kern.items()))
    blob = ''.join(blob)
    runs, last = [], None # characters as (first, last, place)
    for i, c in enumerate(CHARS):
        if last is not None and c == last + 1: runs[-1][1] = c
        else: runs.append([c, c, i])
        last = c
    runs.sort()
    likes = ''.join(chr(base(c)) if base(c) else ' ' for c in range(0xc0, 0x100))
    out = f'''/// Made by scripts/build-fonts.py. What the client knows of the fonts in assets/fonts.
namespace vampi_client

pub const FONT_NAMES: [str; {len(NAMES)}] = [{', '.join(f'"{n}"' for n in NAMES)}]
/// Every weight a style has, from `light` to `heavy`. `which` and `wide` are places in [[FONT_FACTS]].
priv const FONT_STYLES: [FontStyle; {len(rows)}] = [
{chr(10).join(rows)}
]
/// First and last character of a run, and the place of the first in a style's `which`.
priv const FONT_RUNS: [(u32, u32, u32); {len(runs)}] = [{', '.join(f'({a}, {b}, {i})' for a, b, i in runs)}]
/// What the letters from U+00C0 to U+00FF are kerned like.
priv const FONT_LIKES: str = "{likes}"
/// Numbers in base 90, from '#' on without '$' and the backslash.
priv const FONT_FACTS: str = "{blob}"
'''
    (ROOT / 'packages/client/fonts_data.blood').write_text(out)
    have = {}
    for (n, w, i), *_ in faces:
        f = f"{n}-{w}{'i' if i else ''}"
        have[18 + list(NAMES).index(n) * 14 + (w // 100 - 3) * 2 + i] = f + ''.join(' ' + p for p in PIECES if p and f'{f}-{p}.woff2' in sizes)
    show = lambda s: ','.join('U+' + (f'{a:X}' if a == b else f'{a:X}-{b:X}') for a, b in ranges(s))
    (ROOT / 'apps/web/shell/faces.js').write_text(f'''// Made by scripts/build-fonts.py. The files of each face number, and the characters in each piece.
export const PIECES = {{ {', '.join(f"'{p}': '{show(s)}'" for p, s in PIECES.items())} }}
export const FACES = {{
{chr(10).join(f"  {k}: '{v}'," for k, v in have.items())}
}}
''')
    for name, source in NAMES.items():
        text = (FROM / source / 'LICENSE').read_text()
        (ROOT / 'third-party/fonts').mkdir(parents=True, exist_ok=True); (ROOT / f'third-party/fonts/{source}-LICENSE').write_text(text)
    total = lambda end: (sum(v for k, v in sizes.items() if k.endswith(end)), sum(k.endswith(end) for k in sizes))
    print('web', total('woff2'), 'native', total('ttf'), 'facts', len(blob))

def ranges(s):
    out = []
    for c in sorted(s):
        if out and out[-1][1] == c - 1: out[-1][1] = c
        else: out.append([c, c])
    return out

if __name__ == '__main__': main()
