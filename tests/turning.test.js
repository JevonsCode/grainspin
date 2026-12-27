import { test } from 'node:test'
import assert from 'node:assert/strict'
import { N, R, plans, blank, carve, stats, encode, decode, accents } from '../src/forms.js'
import { Spindle } from '../src/wood.js'
test('24 unique orders can all be turned, finished, painted and shared', () => {
  assert.equal(plans.length, 24)
  assert.equal(new Set(plans.map((v) => v.name)).size, 24)
  assert.equal(new Set(plans.map((v) => v.target.join(','))).size, 24)
  for (const p of plans) {
    const part = blank(p)
    assert.equal(stats(part, p).done, false)
    for (let n = 0; n < 7; n++) for (let i = 0; i <= 96; i++) carve(part, p, n % 2, i / 96, 0, 1, true, 2)
    assert.deepEqual(part.radius, p.target, p.name)
    assert.equal(part.assisted, true)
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
    carve(item, p, i, 0.5, 0, 1, false, 24)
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
