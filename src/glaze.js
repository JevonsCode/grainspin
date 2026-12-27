// The low triplet is the last deposit. Bare wood is always recipe zero.
// Older local saves carry only the top pigment and remain fully editable.
export function recipeAt(piece, i) {
  const top = piece.dye[i] || 0
  const packed = piece.glaze?.[i] || 0
  return top && (packed & 7) === top ? packed : top
}

export function nextRecipe(previous, color) {
  return color ? ((previous << 3) | color) & 0xfff : 0
}

const toLinear = (n) => (n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4)
export function createMixer(paints) {
  // Mix optical densities rather than averaging display RGB. The blue and
  // yellow dyes share a green transmission band. Repeated deposits absorb
  // more light. A four-layer history bounds memory and QR payloads.
  const density = paints.map(([, hex]) =>
    [1, 3, 5].map((k) => -Math.log(parseInt(hex.slice(k, k + 2), 16) / 255)),
  )
  const cache = new Map()
  return function sample(recipe) {
    if (cache.has(recipe)) return cache.get(recipe)
    const layers = []
    for (let n = recipe; n; n >>= 3) layers.unshift(n & 7)
    const depth = layers.length
    const absorption = [0, 0, 0],
      amount = Array(8).fill(0)
    let total = 0
    for (let i = 0; i < depth; i++) {
      const pigment = layers[i],
        weight = 0.84 ** (depth - 1 - i)
      for (let j = 0; j < 3; j++) absorption[j] += density[pigment][j] * weight
      amount[pigment] += weight
      total += weight
    }
    const green = (4 * amount[3] * amount[5]) / (total * total || 1)
    const purple = (4 * amount[2] * amount[5]) / (total * total || 1)
    const transmission = [
      1 - 0.34 * green + 0.19 * purple,
      1 + 0.48 * green - 0.16 * purple,
      1 - 0.18 * green + 0.54 * purple,
    ]
    const brightness = [0, 1, 0.85, 0.71, 0.585][depth]
    const rgb = absorption.map((d, j) =>
      Math.min(1, Math.exp(-d / (total || 1)) * transmission[j] * brightness),
    )
    const hex = depth
      ? '#' +
        rgb
          .map((v) =>
            Math.round(v * 255)
              .toString(16)
              .padStart(2, '0'),
          )
          .join('')
      : paints[0][1]
    const linear = rgb.map(toLinear)
    const coverage = [0, 0.82, 0.91, 0.952, 0.976][depth]
    const result = Object.freeze({
      hex,
      depth,
      recipe,
      coverage,
      layers: Object.freeze(layers),
      linear: Object.freeze(linear),
    })
    cache.set(recipe, result)
    return result
  }
}

// Top color is already in the original code. Each older recipe fits nine
// bits. Encode consecutive runs when shorter; otherwise pack 85 * 9 bits
// in 128 URL-safe characters. The final three padding bits must be zero.
export const abc = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_'
export function encodeUndercoats(history) {
  if (!history.some(Boolean)) return ''
  let runs = 'L'
  for (let i = 0; i < history.length;) {
    const old = history[i]
    let end = i + 1
    while (end < history.length && end - i < 64 && history[end] === old) end++
    runs += abc[end - i - 1] + abc[old >> 6] + abc[old & 63]
    i = end
  }
  if (runs.length < 129) return runs
  let bits = 'P'
  for (let i = 0; i < history.length; i += 2) {
    const a = history[i],
      b = history[i + 1] || 0
    bits += abc[a >> 3] + abc[((a & 7) << 3) | (b >> 6)]
    if (i + 1 < history.length) bits += abc[b & 63]
  }
  return bits
}

export function decodeUndercoats(s, colors) {
  if (!s) return colors.slice()
  const older = []
  if (s[0] === 'L' && s.length % 3 === 1) {
    for (let i = 1; i < s.length; i += 3) {
      const count = abc.indexOf(s[i]) + 1
      const old = (abc.indexOf(s[i + 1]) << 6) | abc.indexOf(s[i + 2])
      if (old > 511 || older.length + count > colors.length) return
      for (let j = 0; j < count; j++) older.push(old)
    }
  } else if (s[0] === 'P' && s.length === 129) {
    for (let i = 1; i < s.length; i += 3) {
      const a = abc.indexOf(s[i]),
        b = abc.indexOf(s[i + 1])
      older.push((a << 3) | (b >> 3))
      if (i + 2 < s.length) older.push(((b & 7) << 6) | abc.indexOf(s[i + 2]))
      else if (b & 7) return
    }
  } else return
  if (older.length !== colors.length || encodeUndercoats(older) !== s) return
  const recipes = []
  for (let i = 0; i < older.length; i++) {
    const code = (older[i] << 3) | colors[i]
    // Reject pigments above an erased layer, or gaps in the history.
    for (let j = code; j; j >>= 3) if (!(j & 7)) return
    recipes.push(code)
  }
  return recipes
}
