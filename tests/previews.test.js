import { test } from 'node:test'
import assert from 'node:assert/strict'
import { svgForm } from '../src/ui.js'
import { plans, paints, blank, carve, glazeAt, encode, decode } from '../src/forms.js'

test('boot and selection previews render all 24 saved orders including prescribed colors', () => {
  for (const plan of plans) {
    const svg = svgForm(JSON.parse(JSON.stringify(plan)))
    for (const [, color] of plan.rings) assert.ok(svg.includes(paints[color][1]))
  }
})

test('the gallery uses the mixed pigment instead of the last applied paint', () => {
  const v = blank(plans[0])
  for (const c of [3, 5]) carve(v, plans[0], 3, 0.5, 0, c)
  const svg = svgForm(decode(encode(v)))
  assert.ok(svg.includes(glazeAt(v, 84).hex))
  assert.ok(!svg.includes(paints[5][1]))
})
