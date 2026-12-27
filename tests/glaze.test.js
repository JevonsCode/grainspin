import { test } from 'node:test'
import assert from 'node:assert/strict'
import { N, plans, paints, blank, carve, stats, encode, decode, glazeAt, previewGlaze } from '../src/forms.js'
import { Spindle } from '../src/wood.js'

const plan = plans[0]
const centre = (N - 1) / 2
function paint(piece, color, t = 0.5, seen = new Uint8Array(N)) {
  return carve(piece, plan, 3, t, 0, color, false, 1, seen)
}
function roundTrip(piece) {
  const code = encode(piece)
  const restored = decode(code)
  assert(restored)
  assert.equal(encode(restored), code)
  for (let i = 0; i < N; i += 2) {
    assert.equal(restored.dye[i], piece.dye[i])
    assert.deepEqual(glazeAt(restored, i), glazeAt(piece, i))
  }
  return code
}

test('a stroke cannot deposit twice at one ring, even when revisiting, dwelling or reversing', () => {
  const piece = blank(plan)
  const seen = new Uint8Array(N)
  assert.ok(paint(piece, 1, 0.5, seen) > 0)
  assert.equal(paint(piece, 1, 0.5, seen), 0)
  for (let i = 0; i < 300; i++) paint(piece, 1, 0.5 + 0.04 * Math.sin(i * 0.05), seen)
  assert.ok(seen[centre])
  for (let i = 0; i < N; i++) assert.equal(glazeAt(piece, i).depth, seen[i])
  assert.equal(encode(piece).length, 258)
  paint(piece, 1)
  assert.equal(glazeAt(piece, centre).depth, 2)
  assert.equal(glazeAt(piece, centre - 11).depth, 1)
})

test('all seven pigments visibly deepen in four independent passes; intensity saturates', () => {
  for (let color = 1; color < paints.length; color++) {
    const piece = blank(plan)
    for (let pass = 1; pass <= 4; pass++) {
      const old = glazeAt(piece, centre),
        next = previewGlaze(piece, centre, color)
      assert.equal(glazeAt(piece, centre), old, 'preview must leave the work unchanged')
      assert.ok(paint(piece, color) > 0)
      const current = glazeAt(piece, centre)
      assert.deepEqual(next, current)
      assert.equal(current.depth, pass)
      assert.equal(current.recipe & 7, color)
      assert.ok(current.coverage > old.coverage && current.coverage < 1)
      if (pass === 1) assert.equal(current.hex, paints[color][1])
      else
        current.linear.forEach((value, i) =>
          assert.ok(value < old.linear[i] * 0.8, 'each deposit must be visibly darker'),
        )
    }
    const final = encode(piece)
    assert.equal(paint(piece, color), 0)
    assert.equal(encode(piece), final)
  }
})

test('gold plus blue goes green only on shared rings; newest color still controls the order', () => {
  const order = plans[16],
    piece = blank(order)
  paint(piece, 3, 0.295)
  paint(piece, 5, 0.33)
  const overlapping = glazeAt(piece, 54)
  assert.deepEqual(overlapping.layers, [3, 5])
  assert.ok(overlapping.linear[1] > Math.max(overlapping.linear[0], overlapping.linear[2]) * 2)
  assert.deepEqual(glazeAt(piece, 44).layers, [3])
  assert.deepEqual(glazeAt(piece, 60).layers, [5])
  assert.equal(stats(piece, order).bands[0], 1)
  const code = roundTrip(piece)
  assert.equal(code[258], 'L')
  assert.ok(code.length < 280)
})

test('new deposits retain the last four layers and also decorate old single-color saves', () => {
  const p = blank(plan)
  delete p.glaze
  p.dye[centre] = 3
  const prior = roundTrip(p)
  assert.equal(prior.length, 258)
  assert.equal(glazeAt(p, centre).depth, 1)
  for (const c of [5, 2, 7]) paint(p, c)
  assert.deepEqual(glazeAt(p, centre).layers, [3, 5, 2, 7])
  paint(p, 4)
  assert.deepEqual(glazeAt(p, centre).layers, [5, 2, 7, 4])
  assert.equal(p.dye[centre], 4)
  roundTrip(p)
})

test('sanding preserves all pigment, a cut removes pigment only under the edge, raw wood clears every layer', () => {
  const p = blank(plan)
  for (const c of [1, 2, 6]) paint(p, c)
  const original = glazeAt(p, centre)
  carve(p, plan, 2, 0.5, 0, 0, false, 12)
  assert.deepEqual(glazeAt(p, centre), original)
  carve(p, plan, 4, 0.5, 0.92, 1, false, 1)
  assert.equal(glazeAt(p, centre).coverage, 0)
  assert.equal(p.dye[centre], 0)
  assert.equal(p.glaze[centre], 0)
  assert.deepEqual(glazeAt(p, centre - 6), original)
  paint(p, 0)
  assert.ok(p.glaze.every((x) => !x))
  assert.ok(p.dye.every((x) => !x))
  assert.equal(roundTrip(p).length, 258)
})

test('dense four-color recipes are capped at 387 characters and survive QR parameter serialization', () => {
  const p = blank(plan)
  for (let i = 0; i < N; i++) {
    const a = 1 + (i % 7),
      b = 1 + ((i + 1) % 7),
      c = 1 + ((i + 2) % 7),
      d = 1 + ((i + 3) % 7)
    p.dye[i] = d
    p.glaze[i] = (a << 9) | (b << 6) | (c << 3) | d
  }
  const code = roundTrip(p)
  assert.equal(code[258], 'P')
  assert.equal(code.length, 387)
  const url = new URL('https://jevonscode.github.io/grainspin/#g=' + code)
  assert.equal(url.hash.slice(3), code)
  assert.equal(decode(code.slice(0, -1)), undefined)
  assert.equal(decode(code.slice(0, -1) + '_'), undefined, 'nonzero padding')
})

test('legacy codes without layers remain valid; overlong or corrupt undercoats are rejected', () => {
  const old = '00B' + 'ia5'.repeat(85)
  const plain = decode(old)
  assert.ok(plain.dye.every((x) => x === 5))
  assert.equal(roundTrip(plain), old)
  for (const extra of [
    'L',
    'L_00k00',
    'L_01k08',
    'L_01_01',
    'L_01kgg',
    'P' + '0'.repeat(128),
    'P' + '_'.repeat(129),
    'L_01k02!',
  ]) {
    assert.equal(decode(old + extra), undefined, extra)
  }
  assert.equal(decode(encode(blank(plan)) + 'L_01k02'), undefined, 'missing top color')
})

test('the revolving mesh carries true linear RGB and optical coverage to every vertex in each ring', () => {
  const p = blank(plan)
  const spindle = new Spindle()
  paint(p, 3)
  paint(p, 5)
  spindle.update(p)
  const lacquer = spindle.geometry.attributes.lacquer
  assert.equal(lacquer.itemSize, 4)
  const ink = glazeAt(p, centre)
  for (let j = 0; j < 80; j++) {
    const offset = ((centre + 1) * 80 + j) * 4
    ;[...ink.linear, ink.coverage].forEach((v, c) =>
      assert.ok(Math.abs(lacquer.array[offset + c] - v) < 1e-6),
    )
  }
  assert.equal(lacquer.getW(80), 0)
  paint(p, 0)
  spindle.update(p)
  assert.equal(lacquer.getW((centre + 1) * 80), 0)
})
