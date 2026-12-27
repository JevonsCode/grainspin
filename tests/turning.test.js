import { test } from 'node:test'
import assert from 'node:assert/strict'
import { N, R, plans, blank, carve, stats, encode, decode, accents } from '../src/forms.js'
import { craft, lift, salvage, salvageNames } from '../src/play.js'
import { steady, zones } from '../src/forms.js'
import { Spindle } from '../src/wood.js'
test('24 unique orders can all be turned, finished, painted and shared', () => {
  assert.equal(plans.length, 24)
  assert.equal(new Set(plans.map((v) => v.name)).size, 24)
  assert.equal(new Set(plans.map((v) => v.target.join(','))).size, 24)
  for (const p of plans) {
    const part = blank(p)
    assert.equal(stats(part, p).done, false)
    // Precisely trace the drawing with the narrow tip: reaching 100 requires
    // the input to match the actual outline, not simply swiping down the axis.
    for (let n = 0; n < 22; n++)
      pass(part, p, 4, (t) => p.target[Math.round(t * (N - 1))], {
        slices: N - 1,
        duration: 0.9,
        reverse: n % 2 === 1,
      })
    assert.ok(
      part.radius.every((r, i) => Math.abs(r - p.target[i]) < 0.004),
      p.name,
    )
    assert.equal(part.assisted, false)
    assert.equal(stats(part, p).done, false)
    for (let n = 0; n < 3; n++) for (let i = 0; i <= 96; i++) carve(part, p, 2, i / 96, 0, 1, true, 2)
    assert.equal(stats(part, p).done, p.rings.length === 0)
    for (let [t, c] of p.rings) carve(part, p, 3, t, 0, c, true)
    assert.equal(stats(part, p).score, 100, p.name)
    assert.equal(stats(part, p).done, true)
    const code = encode(part)
    assert.equal(code.length, 258)
    const restored = decode(code)
    assert.equal(restored.wood, p.wood)
    assert.equal(restored.open, p.open)
    assert.equal(stats(restored, p).done, true, p.name)
    for (let i = 0; i < N; i += 2) assert.ok(Math.abs(part.radius[i] - restored.radius[i]) <= 0.000501)
    assert.ok(accents(restored).length <= 4)
  }
})
test('hand tools do not add material and can remove dye and polish', () => {
  for (let i = 0; i < 2; i++) {
    const p = plans[0],
      item = blank(p)
    carve(item, p, 2, 0.5, 0, 1, false, 24)
    carve(item, p, 3, 0.5, 0, 4, false)
    assert.equal(item.dye[84], 4)
    assert.equal(item.sand[84], 1)
    carve(item, p, i, 0.5, 0, 1, false, 80)
    assert.equal(item.dye[84], 0)
    assert.equal(item.sand[84], 0)
    assert.equal(item.radius[84], 0.115)
    assert.equal(item.assisted, false)
    carve(item, p, 0, 0.5, R, 1, true)
    assert.equal(item.radius[84], 0.115)
    assert.equal(item.assisted, false)
  }
})
test('hard and soft species differ under equal pressure', () => {
  const p = plans[0],
    a = blank(p),
    b = blank(p)
  b.wood = 5
  assert.ok(carve(a, p, 0, 0.5, 0, 0, false, 1) > carve(b, p, 0, 0.5, 0, 0, false, 1))
})
test('bad links cannot allocate arbitrary geometry or invalid materials', () => {
  for (const s of [
    '',
    'a'.repeat(258),
    '_'.repeat(258),
    '<b>'.repeat(86),
    '0'.repeat(258),
    encode(blank(plans[0])) + 'x',
  ])
    assert.equal(decode(s), undefined)
})
test('all open vessels have a recessed interior and finite geometry', () => {
  const spindle = new Spindle()
  for (const p of plans) {
    const part = blank(p)
    part.radius = p.target
    spindle.update(part)
    for (let attr of Object.values(spindle.geometry.attributes)) assert.ok(attr.array.every(Number.isFinite))
    const pos = spindle.geometry.attributes.position
    const d = part.height / 2 - pos.getY(pos.count - 1)
    assert.equal(d > 0.1, p.open)
  }
})

test('V cutter makes a tapered groove, and a faster spindle takes more material', () => {
  const plan = plans[0],
    slow = blank(plan),
    fast = blank(plan)
  carve(slow, plan, 4, 0.5, 0.75, 0, false, 0.45)
  carve(fast, plan, 4, 0.5, 0.75, 0, false, 1.65)
  assert.ok(slow.radius[84] > fast.radius[84])
  assert.ok(fast.radius[84] < fast.radius[85] && fast.radius[85] < fast.radius[86])
  assert.equal(fast.radius[78], R)
})
test('old codes default to wax, all four coatings round trip without length growth', () => {
  const legacy = '00B' + 'ia0'.repeat(85)
  assert.equal(decode(legacy).coat, 0)
  assert.equal(encode(decode(legacy)), legacy)
  for (const p of plans)
    for (let coat = 0; coat <= 3; coat++) {
      const item = blank(p)
      item.coat = coat
      const code = encode(item),
        decoded = decode(code)
      assert.equal(code.length, 258)
      assert.equal(decoded.coat, coat)
      assert.equal(decoded.open, item.open)
      assert.equal(decoded.room, item.room)
      assert.equal(decoded.wood, item.wood)
    }
})

// A test sweep follows the same integrated travel and dwell budget as the UI.
function pass(
  item,
  order,
  tool,
  trace,
  { guard = false, slices = 120, duration = 0.72, reverse = false } = {},
) {
  for (let j = 0; j <= slices; j++) {
    const t = reverse ? 1 - j / slices : j / slices
    const force = j === 0 ? 1.5 : (120 + duration * 35) / slices
    carve(item, order, tool, t, trace(t), 1, guard, force)
  }
}
function polish(item, order) {
  pass(item, order, 2, () => 0)
  pass(item, order, 2, () => 0, { reverse: true })
}
test('repeated axis swipes go through the drawing and destroy the piece with either setting', () => {
  const p = plans[0]
  for (const guard of [false, true]) {
    const item = blank(p)
    const results = []
    for (let n = 0; n < 5; n++) {
      pass(item, p, 0, () => 0, { guard, reverse: n % 2 === 1 })
      results.push(stats(item, p))
    }
    assert.ok(results[0].shape > 0.37 && results[0].shape < 0.6)
    assert.ok(results.every((x) => x.score < 93))
    assert.equal(results[1].severity, guard ? 1 : 2)
    assert.ok(results[2].over > results[1].over)
    assert.equal(results[guard ? 3 : 2].severity, 3)
    assert.equal(item.assisted, guard)
    polish(item, p)
    const final = stats(item, p)
    assert.equal(final.polish, 1)
    assert.equal(final.severity, 3)
    assert.equal(final.done, false)
    assert.equal(final.over, results.at(-1).over)
  }
})

test('unguarded cuts never consult a target and the default is unassisted', () => {
  const p = plans[0],
    free = { ...p, target: null },
    a = blank(p),
    b = blank(free)
  for (let i = 0; i < 8; i++) {
    carve(a, p, 0, 0.4, 0.19, 1)
    carve(b, free, 0, 0.4, 0.19, 1, true)
  }
  assert.deepEqual(a.radius, b.radius)
  assert.equal(a.assisted, false)
  assert.ok(stats(a, p).over > 0)
  assert.equal(stats(b, free).over, 0)
  assert.equal(stats(b, free).severity, 0)
  assert.equal(stats(b, free).done, true)
})

test('a stationary cut has the same result at different frame rates, even while crossing a drawing', () => {
  const p = plans[0]
  for (const guard of [false, true]) {
    for (const tool of [0, 1, 4]) {
      function dwell(frames) {
        const v = blank(p)
        for (let j = 0; j < frames; j++) carve(v, p, tool, 0.35, 0.22, 1, guard, (35 * 0.75) / frames)
        return v
      }
      const one = dwell(1)
      for (const rate of [24, 60, 90, 144]) {
        const split = dwell(rate)
        assert.ok(one.radius.every((v, i) => Math.abs(v - split.radius[i]) < 1e-10))
      }
      assert.ok(stats(one, p).over > 0)
    }
  }
})

test('following a silhouette with modest touch variation produces a good, imperfect result', () => {
  for (const p of plans) {
    const item = blank(p)
    const trace = (t) => p.target[Math.round(t * (N - 1))] + 0.048 * Math.sin(t * 25)
    for (let n = 0; n < 12; n++) pass(item, p, 0, trace, { reverse: n % 2 === 1, slices: 168 })
    polish(item, p)
    for (const [t, c] of p.rings) carve(item, p, 3, t, 0, c)
    const result = stats(item, p)
    assert.equal(result.done, true, p.name)
    assert.ok(result.score >= 88 && result.score < 100, p.name + ' ' + result.score)
  }
})

test('one damaged sample limits the grade independently of the polished mean', () => {
  const p = plans[0],
    v = blank(p)
  v.radius = p.target.slice()
  v.sand.fill(1)
  for (const [depth, level, cap] of [
    [0, 0, 100],
    [0.075, 1, 96],
    [0.16, 2, 89],
    [0.284, 2, 89],
    [0.285, 3, 59],
  ]) {
    v.radius[48] = p.target[48] - depth
    const result = stats(v, p)
    assert.ok(Math.abs(result.over - depth) < 1e-9)
    assert.equal(result.severity, level)
    assert.ok(result.score <= cap)
    assert.equal(result.done, level !== 3)
  }
})
test('excess wood is still recoverable, but material lost across a wide region is not', () => {
  const p = plans[1],
    v = blank(p)
  assert.equal(stats(v, p).severity, 0)
  v.radius = p.target.map((r) => r - 0.15)
  assert.equal(stats(v, p).severity, 3)
  assert.equal(stats(v, p).done, false)
})

test('ordinary pieces can pass the reduced thresholds only after all required work', () => {
  const p = plans[4],
    v = blank(p)
  v.radius = p.target.map((r) => r + 0.16)
  v.sand.fill(0.679)
  const unfinished = stats(v, p)
  assert.ok(unfinished.shape > 0.66 && unfinished.shape < 0.86)
  assert.equal(unfinished.done, false)
  v.sand.fill(0.69)
  assert.equal(stats(v, p).done, false)
  for (const [t, c] of p.rings) carve(v, p, 3, t, 0, c)
  const result = stats(v, p)
  assert.ok(result.score < 93)
  assert.equal(result.done, true)
})

test('knife clearance, workmanship zones and five tiers use the visible units', () => {
  assert.deepEqual([390, 640, 750, 844, 1024].map(lift), [64, 64, 75, 82, 82])
  const p = plans[0],
    v = blank(p)
  v.radius = p.target.slice()
  assert.equal(steady(v, p), 8)
  v.radius[51] -= 0.1
  assert.equal(steady(v, p), 7)
  assert.equal(zones(v, p)[2], -1)
  for (const [count, tier] of [
    [0, 0],
    [2, 1],
    [5, 2],
    [11, 3],
    [24, 4],
  ]) {
    const c = craft({ levels: Array.from({ length: 24 }, (_, i) => (i < count ? 99 : 0)) })
    assert.deepEqual([c.tier, c.stars], [tier, count * 3])
    assert.ok(c.to >= 0)
  }
})

test('all four rescue designs consume the damaged blank, then can be cut and polished', () => {
  const p = plans[0],
    names = new Set()
  for (const t of [0.12, 0.35, 0.61, 0.88]) {
    const v = blank(p)
    carve(v, p, 0, t, 0, 1, false, 53)
    assert.equal(stats(v, p).severity, 3)
    const paths = salvage(v, p)
    assert.ok(paths.length)
    names.add(paths[0].name)
    for (const alt of paths) {
      assert.equal(alt.source, p.id)
      assert.ok(alt.target.every((r, i) => r <= v.radius[i] + 1e-9))
      assert.deepEqual(v.radius, alt.remnant.radius)
      const saved = structuredClone(alt.remnant)
      polish(saved, alt)
      assert.equal(stats(saved, alt).done, false, 'sanding alone cannot deliver a rescue')
      for (let i = 0; i < 24; i++)
        pass(saved, alt, 4, (u) => alt.target[Math.round(u * (N - 1))], { slices: N - 1 })
      polish(saved, alt)
      assert.ok(saved.radius.every((r, i) => r <= v.radius[i] + 1e-9))
      assert.equal(stats(saved, alt).done, true)
      assert.deepEqual(v.radius, alt.remnant.radius)
    }
  }
  assert.deepEqual(names, new Set(salvageNames))
  const dust = blank(p)
  dust.radius.fill(0.115)
  assert.deepEqual(salvage(dust, p), [])
})
