// The board turns over: flap after flap falls, for a moment it says what comes, and falls again on the new page.
import { noise } from '../arrive.js'
export default { letters: true, in: 420, out: 420, go({ w, h, small, piece, name }) {
  const n = small ? 5 : 10, m = small ? 7 : 4, W = w / n, H = h / m, words = name.toUpperCase().match(new RegExp(`.{1,${n}}`, 'g')), first = Math.max(0, Math.floor((m - words.length) / 2))
  for (let j = 0; j < m; j++) { const line = words[j - first] ?? '', left = Math.floor((n - line.length) / 2)
    for (let i = 0; i < n; i++) { const a = (j / m * .5 + i / n * .5) * .4 + noise(i * 7 + j) * .15
      piece({ at: [i * W - .4, j * H - .4, W + .8, H + .8], css: `background:linear-gradient(transparent 49.4%,#050606 49.4% 50.6%,transparent 50.6%),linear-gradient(#34373b,#25282b 49.4%,#1a1c1e 50.6%,#26292c);box-shadow:inset 0 0 0 1px #0a0b0b;transform-origin:50% 0;color:#f4f1e6;font:600 ${Math.min(W, H) * .7}px/${H}px var(--display);text-align:center`, html: line[i - left]?.trim() ?? '',
        from: 'scaleY(0)', to: [{ transform: 'none' }, { transform: 'translateY(50%) scaleY(.5)', offset: .5 }, { transform: 'translateY(100%) scaleY(0)' }], a, b: a + .45, c: a, d: a + .45, by: 'cubic-bezier(.5,0,.8,1)', off: 'cubic-bezier(.4,0,.8,.8)' }) } }
} }
