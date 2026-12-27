export const N = 169,
  R = 1.17
export const woods = [
  ['榉木', '#ffcd88', '#ae5d26', 1.0],
  ['黑胡桃', '#b4734d', '#4f281e', 1.15],
  ['枫木', '#ffebb7', '#bd8c54', 0.75],
  ['桃花心木', '#e47d55', '#782a1c', 1.24],
  ['橄榄木', '#eeb767', '#784425', 0.83],
  ['乌木', '#765040', '#261d19', 1.32],
]
export const resistance = [1, 1.23, 0.94, 1.15, 1.42, 1.76]
export const paints = [
  ['原木', '#d1a679'],
  ['孔雀青', '#178682'],
  ['柿子红', '#c94a2f'],
  ['蜜金', '#edb044'],
  ['月白', '#eee8cc'],
  ['黛蓝', '#274368'],
  ['青梅', '#789b48'],
  ['绛紫', '#914674'],
]
export const rooms = ['海风工坊', '枫林小屋', '雪夜工坊']
const list = [
  ['海盐花器', 0, 3.36, [0.66, 0.81, 0.92, 0.97, 0.93, 0.81, 0.61, 0.51, 0.51, 0.59]],
  [
    '茶筒',
    1,
    2.63,
    [0.74, 0.8, 0.82, 0.82, 0.81, 0.81, 0.81, 0.81, 0.81, 0.81, 0.8, 0.78, 0.82, 0.84, 0.81, 0.72],
  ],
  ['月牙烛台', 2, 3.72, [0.87, 0.88, 0.57, 0.38, 0.33, 0.32, 0.34, 0.39, 0.56, 0.68, 0.65, 0.73]],
  ['春笋', 4, 3.45, [0.54, 0.77, 0.9, 0.93, 0.86, 0.87, 0.73, 0.72, 0.54, 0.5, 0.31, 0.18]],
  ['跳舞的陀螺', 3, 2.62, [0.15, 0.33, 0.63, 0.88, 1.02, 1, 0.8, 0.44, 0.26, 0.22, 0.26, 0.25], [[0.56, 1]]],
  [
    '风铃木',
    0,
    3.22,
    [0.88, 0.93, 0.86, 0.78, 0.69, 0.6, 0.47, 0.32, 0.25, 0.4, 0.42, 0.23, 0.2],
    [[0.14, 2]],
  ],
  [
    '罗盘',
    5,
    2.46,
    [0.68, 0.75, 0.72, 0.61, 0.54, 0.69, 0.86, 0.92, 0.93, 0.86, 0.68, 0.56, 0.69],
    [[0.63, 3]],
  ],
  [
    '灯塔',
    2,
    3.9,
    [0.8, 0.77, 0.65, 0.62, 0.58, 0.53, 0.49, 0.46, 0.44, 0.41, 0.57, 0.6, 0.4, 0.4, 0.48, 0.33, 0.12],
    [
      [0.32, 2],
      [0.59, 2],
    ],
  ],
  [
    '橡果',
    4,
    2.98,
    [0.2, 0.51, 0.72, 0.82, 0.88, 0.9, 0.9, 0.88, 0.96, 0.94, 0.87, 0.73, 0.46, 0.24, 0.2],
    [[0.61, 5]],
  ],
  [
    '森林蘑菇',
    2,
    3.1,
    [0.45, 0.53, 0.49, 0.39, 0.34, 0.31, 0.32, 0.38, 0.7, 1.03, 1.02, 0.94, 0.81, 0.66, 0.43, 0.19],
    [
      [0.72, 2],
      [0.86, 2],
    ],
  ],
  [
    '棋盘上的兵',
    1,
    3.48,
    [
      0.8, 0.93, 0.88, 0.7, 0.66, 0.5, 0.39, 0.34, 0.36, 0.49, 0.57, 0.54, 0.36, 0.49, 0.57, 0.6, 0.54, 0.38,
      0.18,
    ],
    [[0.17, 3]],
  ],
  [
    '琥珀葫芦',
    0,
    3.6,
    [0.48, 0.75, 0.92, 0.98, 0.92, 0.78, 0.58, 0.43, 0.4, 0.48, 0.62, 0.69, 0.67, 0.54, 0.35, 0.23, 0.2],
    [[0.5, 2]],
  ],
  [
    '手冲咖啡壶',
    3,
    3.72,
    [0.76, 0.85, 0.87, 0.84, 0.74, 0.61, 0.49, 0.4, 0.37, 0.38, 0.41, 0.5, 0.62, 0.75, 0.88, 0.92],
    [
      [0.54, 1],
      [0.43, 1],
    ],
  ],
  [
    '蜂蜜棒',
    4,
    3.94,
    [
      0.31, 0.32, 0.24, 0.21, 0.2, 0.2, 0.21, 0.23, 0.31, 0.53, 0.63, 0.38, 0.69, 0.38, 0.72, 0.4, 0.7, 0.38,
      0.65, 0.37, 0.53, 0.28,
    ],
    [[0.12, 3]],
  ],
  [
    '秋日酒杯',
    1,
    3.81,
    [0.7, 0.75, 0.53, 0.28, 0.19, 0.17, 0.17, 0.2, 0.33, 0.56, 0.71, 0.81, 0.85, 0.83, 0.77, 0.7],
    [
      [0.71, 2],
      [0.84, 3],
    ],
  ],
  [
    '林间松塔',
    0,
    3.83,
    [
      0.52, 0.65, 0.58, 0.46, 0.89, 0.94, 0.78, 0.63, 0.5, 0.8, 0.79, 0.61, 0.48, 0.37, 0.62, 0.59, 0.46,
      0.31, 0.17,
    ],
    [
      [0.33, 6],
      [0.63, 6],
      [0.84, 6],
    ],
  ],
  [
    '雪绒宝珠',
    2,
    2.8,
    [0.19, 0.47, 0.72, 0.87, 0.97, 1, 1, 0.96, 0.89, 0.72, 0.53, 0.27, 0.3, 0.31, 0.21],
    [
      [0.33, 5],
      [0.5, 3],
    ],
  ],
  [
    '烟囱与月亮',
    5,
    3.95,
    [0.51, 0.67, 0.65, 0.45, 0.38, 0.37, 0.55, 0.61, 0.56, 0.4, 0.32, 0.42, 0.66, 0.74, 0.7, 0.55, 0.3, 0.16],
    [
      [0.12, 4],
      [0.74, 3],
    ],
  ],
  [
    '极地企鹅',
    2,
    3.76,
    [0.48, 0.69, 0.8, 0.86, 0.88, 0.86, 0.8, 0.7, 0.57, 0.48, 0.5, 0.62, 0.69, 0.68, 0.63, 0.46, 0.25, 0.17],
    [
      [0.5, 2],
      [0.72, 5],
      [0.87, 5],
    ],
  ],
  [
    '银杏香水瓶',
    0,
    3.18,
    [0.71, 0.82, 0.86, 0.91, 0.93, 0.93, 0.9, 0.81, 0.63, 0.32, 0.28, 0.33, 0.34, 0.51, 0.55, 0.49, 0.33],
    [
      [0.24, 1],
      [0.71, 3],
      [0.88, 1],
    ],
  ],
  [
    '黄铜齿轮轴',
    1,
    4.02,
    [
      0.32, 0.33, 0.59, 0.62, 0.45, 0.45, 0.65, 0.68, 0.47, 0.31, 0.3, 0.32, 0.53, 0.78, 0.78, 0.52, 0.58,
      0.81, 0.84, 0.63, 0.41, 0.42,
    ],
    [
      [0.12, 3],
      [0.64, 3],
      [0.83, 3],
    ],
  ],
  [
    '木星火箭',
    2,
    3.91,
    [
      0.63, 0.56, 0.48, 0.75, 0.75, 0.71, 0.69, 0.68, 0.67, 0.68, 0.74, 0.73, 0.66, 0.57, 0.46, 0.34, 0.2,
      0.12,
    ],
    [
      [0.19, 2],
      [0.44, 5],
      [0.77, 2],
    ],
  ],
  [
    '王后',
    3,
    4.02,
    [
      0.8, 0.88, 0.86, 0.68, 0.72, 0.6, 0.47, 0.38, 0.33, 0.32, 0.34, 0.38, 0.51, 0.58, 0.43, 0.5, 0.63, 0.72,
      0.75, 0.42, 0.34, 0.39, 0.3, 0.16,
    ],
    [
      [0.1, 5],
      [0.55, 3],
      [0.77, 3],
      [0.91, 5],
    ],
  ],
  [
    '子夜极光',
    5,
    4.08,
    [
      0.54, 0.73, 0.8, 0.75, 0.48, 0.39, 0.46, 0.66, 0.79, 0.87, 0.78, 0.57, 0.42, 0.36, 0.43, 0.72, 0.9,
      0.84, 0.66, 0.49, 0.33, 0.29, 0.34, 0.42,
    ],
    [
      [0.11, 7],
      [0.39, 5],
      [0.69, 1],
      [0.91, 3],
    ],
  ],
]
export const clamp = (x, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x))
export function profile(points, n = N, smooth = true) {
  return Array.from({ length: n }, (_, i) => {
    const x = ((points.length - 1) * i) / (n - 1),
      k = Math.floor(x),
      a = x - k,
      p = points[k],
      q = points[k + 1] ?? p
    if (!smooth) return p + (q - p) * a
    const d = (q - (points[k - 1] ?? p)) * 0.5,
      e = ((points[k + 2] ?? q) - p) * 0.5
    return clamp(
      p + (q - p) * a * a * (3 - 2 * a) + a * (1 - a) * (d * (1 - a) - e * a),
      Math.min(p, q),
      Math.max(p, q),
    )
  })
}
export const plans = list.map(([name, wood, height, pts, rings = []], id) => ({
  id,
  name,
  wood,
  height,
  rings,
  target: profile(pts),
  room: Math.floor(id / 8),
  open: [0, 1, 2, 12, 14, 19].includes(id),
}))
export function blank(plan) {
  const radius = Array.from({ length: N }, (_, i) => R - 0.057 * clamp(1 - Math.min(i, N - 1 - i) * 0.63))
  return {
    assisted: false,
    coat: plan.coat ?? 0,
    open: !!plan.open,
    wood: plan.wood,
    room: plan.room,
    height: plan.height,
    radius,
    sand: Array(N).fill(0),
    dye: Array(N).fill(0),
  }
}
export function stats(piece, plan) {
  let diff = 0,
    reduction = 0,
    smooth = 0,
    cut = 0
  for (let i = 0; i < N; i++) {
    let r = piece.radius[i],
      t = plan.target?.[i] ?? R
    diff += Math.abs(r - t)
    reduction += R - t
    smooth += piece.sand[i]
    cut += R - r
  }
  let shape = clamp(1 - diff / Math.max(reduction, 1))
  const bands = plan.rings.map(([t, color]) => {
    let a = 0,
      b = 0
    for (let i = 0; i < N; i++)
      if (Math.abs(i / (N - 1) - t) < 0.031) {
        b++
        if (piece.dye[i] === color) a++
      }
    return clamp(a / b)
  })
  const ready = bands.every((v) => v >= 0.72)
  const polish = smooth / N,
    score = plan.target
      ? Math.round(
          100 *
            (shape * 0.72 +
              polish * 0.2 +
              (bands.length ? bands.reduce((a, b) => a + b, 0) / bands.length : shape) * 0.08),
        )
      : 0
  return {
    shape,
    polish,
    bands,
    ready,
    cut: cut / (N * R),
    score,
    done: plan.target ? shape >= 0.86 && polish >= 0.72 && ready : true,
  }
}
export const tools = ['圆口刀', '平口刀', '砂纸', '染色', 'V 形刀']
export const finishes = ['木蜡油', '哑光', '清漆', '描金']
export const isBlade = (t) => t < 2 || t === 4
export const gears = [
  ['慢转', 0.45],
  ['标准', 1],
  ['快转', 1.65],
]
export function carve(piece, plan, tool, t, depth, color, guard, force = 1) {
  const blade = [0.13, 0.21, 0.32, 0.139, 0.108][tool]
  let change = 0
  const center = t * (N - 1),
    span = (blade / piece.height) * (N - 1)
  for (let i = Math.max(0, Math.floor(center - span)); i <= Math.min(N - 1, Math.ceil(center + span)); i++) {
    let d = Math.abs(i - center) / span
    if (d >= 1) continue
    if (isBlade(tool)) {
      const edge =
        tool === 4 ? 0.29 * d : tool === 0 ? 0.2 * (1 - Math.sqrt(1 - d * d)) : 0.025 * Math.pow(d, 8)
      const limit = guard && plan.target ? plan.target[i] : 0.115
      const old = piece.radius[i]
      let r = Math.max(
        depth + edge,
        old - ((tool === 4 ? 0.033 * (1 - d) : 0.055) * force) / resistance[piece.wood],
        limit,
      )
      if (r >= old) continue
      if (guard) piece.assisted = true
      piece.radius[i] = r
      piece.sand[i] = 0
      piece.dye[i] = 0
      change += old - r
    } else if (tool === 2) {
      const next = clamp(piece.sand[i] + 0.135 * force * (1 - d * d))
      change += next - piece.sand[i]
      piece.sand[i] = next
    } else if (piece.dye[i] !== color) {
      piece.dye[i] = color
      change += 1
    }
  }
  return change
}
// 85 radius & finish samples fit even in dense mobile QR codes, independent of local storage.
const abc = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_'
export function encode(piece) {
  let s =
    abc[piece.wood + (piece.open ? 8 : 0) + (piece.coat ?? 0) * 16] +
    abc[piece.room] +
    abc[Math.round((piece.height - 2) * 25)]
  for (let i = 0; i < N; i += 2) {
    const r = Math.round(piece.radius[i] * 1000),
      b = Math.round(piece.sand[i] * 7) * 8 + piece.dye[i]
    s += abc[r >> 6] + abc[r % 64] + abc[b]
  }
  return s
}
export function decode(s) {
  if (!/^[\w-]{258}$/.test(s)) return
  const ns = [...s].map((x) => abc.indexOf(x)),
    [info, room, h] = ns,
    wood = info & 7,
    coat = info >> 4,
    open = !!(info & 8)
  if (wood > 5 || room > 2 || h < 8 || h > 59) return
  let rs = [],
    ds = [],
    ss = []
  for (let i = 3; i < ns.length; i += 3) {
    const r = (ns[i] * 64 + ns[i + 1]) * 0.001
    if (r > 0.001 + R || r < 0.11) return
    rs.push(r)
    ss.push((ns[i + 2] >> 3) / 7)
    ds.push(ns[i + 2] % 8)
  }
  return {
    wood,
    coat,
    open,
    room,
    height: 2 + h / 25,
    radius: profile(rs, N, false),
    sand: profile(ss, N, false),
    dye: Array.from({ length: N }, (_, i) => ds[Math.round(i / 2)]),
  }
}

// A friend's dye runs become up to four attainable, well separated checkpoints.
export function accents(p) {
  const out = []
  for (let i = 0; i < N;) {
    const c = p.dye[i]
    let j = i + 1
    while (j < N && p.dye[j] === c) j++
    if (c && j - i >= 5) out.push([((i + j - 1) * 0.5) / (N - 1), c, j - i])
    i = j
  }
  const keep = []
  for (const [t, c] of out.sort((a, b) => b[2] - a[2])) {
    if (keep.every(([q]) => Math.abs(q - t) > 0.107)) keep.push([t, c])
    if (keep.length === 4) break
  }
  return keep.sort((a, b) => a[0] - b[0])
}
