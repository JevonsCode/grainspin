import { clamp, N, profile, glazeAt } from './forms.js'
import { $ } from './ui.js'

// A touch handle below the work keeps the edge and chips clear of the finger.
// The physical edge, not the center of the hand, is the aiming point.
export const lift = (h) => Math.round(clamp(h * 0.1, 64, 82))
export function drawSight(s, piece, plan, c, pointer, tool) {
  const probe = $('#probe'),
    svg = $('#sight')
  if (!pointer || c.t < -0.035 || c.t > 1.035) {
    probe.hidden = true
    svg.setAttribute('hidden', '')
    return
  }
  const t = clamp(c.t),
    i = Math.round(t * (N - 1)),
    r = piece.radius[i]
  const knife = tool < 2 || tool === 4
  const at = knife ? Math.max(r, c.depth) : r
  const [x, y] = s.map(t, at, c.side)
  const [cx, cy] = s.map(t, r, c.side)
  const gap = plan.target ? r - plan.target[i] : null
  const touch = pointer.lift > 0
  const bite = knife && c.depth < r + 0.014
  const shade = gap < -0.075 ? '#ff6c43' : gap !== null && Math.abs(gap) <= 0.048 ? '#79ffe1' : '#ffecb1'
  if (touch) {
    svg.removeAttribute('hidden')
    const ax = pointer.x,
      ay = pointer.y
    $('#thread').setAttribute('d', 'M' + ax + ' ' + ay + ' Q' + ax + ' ' + (ay - 28) + ' ' + x + ' ' + y)
    $('#hold').setAttribute('cx', ax)
    $('#hold').setAttribute('cy', ay)
    $('#contact').setAttribute('cx', x)
    $('#contact').setAttribute('cy', y)
    $('#contact').setAttribute('stroke', shade)
    $('#spark').setAttribute('cx', x)
    $('#spark').setAttribute('cy', y)
    $('#spark').setAttribute('fill', shade)
  }
  const delta = gap === null ? 0 : Math.round(gap * 100)
  const paint = tool === 3 ? glazeAt(piece, i) : null
  probe.classList.toggle('mix', !!paint?.depth)
  if (paint) probe.style.setProperty('--chip', paint.hex)
  const txt = paint
    ? paint.depth
      ? '第 ' + paint.depth + ' 层'
      : '原木'
    : gap === null || !knife
      ? ''
      : gap < -0.075
        ? '过深'
        : Math.abs(gap) <= 0.048
          ? '贴线'
          : delta < 0
            ? '收刀'
            : bite
              ? '进刀中'
              : '向内推'
  probe.hidden = false
  probe.dataset.x = x.toFixed(1)
  probe.dataset.y = y.toFixed(1)
  probe.dataset.offset = pointer.lift
  probe.dataset.aimY = pointer.y - pointer.lift
  probe.textContent = txt
  probe.style.left = clamp(cx - c.side * 48, 39, s.w - 39) + 'px'
  probe.style.top = clamp(cy - 45, 18, s.h - 40) + 'px'
  probe.style.color = paint ? '#fff6df' : shade
  probe.dataset.warn = String(!paint && gap < -0.075)
}

export const grades = ['成形', '微瑕', '缺口', '削坏了']
export const ranks = ['学徒', '小匠', '巧匠', '名匠', '宗师']
export function craft(store) {
  const stars = store.levels.reduce((n, v) => n + (v >= 98 ? 3 : v >= 93 ? 2 : v > 0 ? 1 : 0), 0)
  const bars = [0, 4, 14, 32, 56]
  const tier = bars.filter((a) => stars >= a).length - 1
  return { stars, tier, rank: ranks[tier], to: (bars[tier + 1] ?? stars) - stars }
}

// A rescue is cut from the actual remainder. No radius can grow and neither
// the alternate drawing nor its result can award the original contract.
const designs = [
  ['露珠香插', [0.84, 0.98, 0.95, 0.87, 0.64, 0.5, 0.44, 0.39, 0.37, 0.32, 0.31, 0.29]],
  ['小铜铃', [0.84, 0.99, 0.78, 0.7, 0.59, 0.48, 0.34, 0.3, 0.43, 0.41, 0.32, 0.24]],
  ['葫芦坠', [0.48, 0.79, 0.97, 0.96, 0.8, 0.52, 0.36, 0.51, 0.68, 0.64, 0.42, 0.22]],
  ['墨竹笔架', [0.73, 0.79, 0.76, 0.52, 0.4, 0.4, 0.42, 0.51, 0.79, 0.75, 0.64, 0.54]],
]
export const salvageNames = designs.map((x) => x[0])
export function salvage(piece, plan) {
  const options = designs
    .map(([name, pts]) => {
      const outline = profile(pts)
      const target = outline.map((r, i) => Math.max(0.115, Math.min(r * 0.82, piece.radius[i] - 0.055)))
      // Remove high spots around a gash so the new profile meets it smoothly.
      for (let j = 1; j < N; j++) target[j] = Math.min(target[j], target[j - 1] + 0.025)
      for (let j = N - 2; j >= 0; j--) target[j] = Math.min(target[j], target[j + 1] + 0.025)
      const relief = Math.max(...target) - Math.min(...target)
      const stock = target.reduce((sum, x, i) => sum + piece.radius[i] - x, 0) / N
      return {
        id: -3,
        name,
        wood: piece.wood,
        room: piece.room,
        height: piece.height,
        source: plan.source ?? plan.id,
        challenge: plan.challenge ?? (plan.id === -2 ? plan : null),
        remnant: structuredClone({
          ...piece,
          open: false,
          sand: Array(N).fill(0),
          dye: Array(N).fill(0),
          glaze: Array(N).fill(0),
        }),
        target,
        open: false,
        rings: [],
        relief,
        stock,
      }
    })
    .filter((p) => p.relief > 0.06 && p.stock > 0.04)
    .sort((a, b) => b.relief - a.relief)
  // Let the location of the deepest gash decide which sketch fits best.
  // Keep the second option visually different, even when almost out of stock.
  const wound = piece.radius.map((v, i) => plan.target[i] - v)
  const where = wound.indexOf(Math.max(...wound)) / (N - 1)
  const preferred = ['葫芦坠', '墨竹笔架', '小铜铃', '露珠香插'][Math.min(3, Math.floor(where * 4))]
  const first = options.find((p) => p.name === preferred) ?? options[0]
  if (!first) return []
  const separation = (p) => p.target.reduce((n, v, i) => n + Math.abs(first.target[i] - v), 0)
  const second = options
    .filter((p) => p !== first && separation(p) > 1)
    .sort((a, b) => separation(b) - separation(a))[0]
  return second ? [first, second] : [first]
}
