// The ground first, then window after window opens where it stands.
import { box, ease } from '../arrive.js'
export default { ms: 760, fresh: ['.orn', '.first .lead', '.first .acts', '.choose', '.told', '.dock:not([hidden])'], go({ w, h, x, y }) {
  return {
    cells: [{ from: Array.from({ length: 4 }, () => [x, y]), to: box(0, 0, w, h), a: 0, b: .5, by: ease }], travel: [.1, .8],
    come: i => ({ in: [{ opacity: 0, transform: 'scale(.86) translateY(26px)' }, { opacity: 1, offset: .35 }, { opacity: 1, transform: 'none' }], at: { duration: 330, delay: 110 + i * 70, easing: 'cubic-bezier(.2,1.2,.35,1)' } }),
  }
} }
