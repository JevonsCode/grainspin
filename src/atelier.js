import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
export const pi = Math.PI,
  tau = pi * 2
export const V = (...a) => new T.Vector3(...a)
export const C = (c) => new T.Color(c)
const cuboid = new T.BoxGeometry(),
  softBox = new RoundedBoxGeometry(1, 1, 1, 1, 0.065)
const orb = new T.SphereGeometry(0.5, 14, 10),
  options = new Map()
function grain() {
  const c = document.createElement('canvas')
  c.width = c.height = 512
  const g = c.getContext('2d')
  g.fillStyle = '#fff7ec'
  g.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 2500; i++) {
    const y = Math.random() * 540 - 14,
      d = Math.random() * 4,
      f = Math.random() * 6
    g.strokeStyle = 'rgba(101,40,10,' + Math.random() * 0.21 + ')'
    g.lineWidth = 0.2 + Math.random() * 1.2
    g.beginPath()
    for (let j = 0; j <= 64; j++)
      g.lineTo(
        j * 8,
        y +
          d * Math.sin(0.19 * j + 0.12 * y) +
          2 * Math.cos(0.1 * j + 0.014 * y) +
          f * 0.2 * Math.sin(j * 0.39),
      )
    g.stroke()
  }
  const t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  t.wrapS = t.wrapT = T.RepeatWrapping
  return t
}
const plank = grain()
export function mat(col, type = 'matte') {
  let key = col + type
  if (!options.has(key)) {
    let m =
      type === 'glow'
        ? new T.MeshBasicMaterial({ color: col })
        : new T.MeshStandardMaterial({
            color: col,
            map: type === 'wood' ? plank : null,
            roughness: type === 'shiny' ? 0.24 : 0.76,
            metalness: type === 'shiny' ? 0.34 : 0.01,
          })
    options.set(key, m)
  }
  return options.get(key)
}
export function add(parent, g, m, x = 0, y = 0, z = 0, rot) {
  const b = new T.Mesh(g, m)
  b.position.set(x, y, z)
  if (rot) b.rotation.set(...rot)
  b.castShadow = b.receiveShadow = !m.isMeshBasicMaterial
  parent.add(b)
  return b
}
export const box = (o, x, y, z, w, h, d, c, opt = '', r, soft = false) => {
  const m = add(o, soft ? softBox : cuboid, mat(c, opt), x, y, z, r)
  m.scale.set(w, h, d)
  return m
}
export const cylinder = (o, x, y, z, r, h, c, opt = '', rot, r2 = r, s = 48) =>
  add(o, new T.CylinderGeometry(r, r2, h, s), mat(c, opt), x, y, z, rot)
export const ball = (o, x, y, z, w, h, d, c, opt = '', rot) => {
  const m = add(o, orb, mat(c, opt), x, y, z, rot)
  m.scale.set(w, h, d)
  return m
}
export function group(p, x = 0, y = 0, z = 0) {
  const o = new T.Group()
  o.position.set(x, y, z)
  p.add(o)
  return o
}
export function bake(parent) {
  const batch = new Map()
  parent.updateWorldMatrix(true, true)
  const inv = parent.matrixWorld.clone().invert()
  parent.traverse((m) => {
    if (!m.isMesh) return
    let g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()
    g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, m.matrixWorld))
    let materials = batch.get(m.material) || []
    materials.push(g)
    batch.set(m.material, materials)
  })
  parent.clear()
  for (let [m, geos] of batch) {
    const g = mergeGeometries(geos)
    add(parent, g, m)
    geos.forEach((g) => g.dispose())
  }
}
export function clear(o) {
  o.traverse((m) => {
    if (m.geometry && ![cuboid, softBox, orb].includes(m.geometry)) m.geometry.dispose()
  })
  o.clear()
}
export function shadow(parent, x, y, z, w, d, opacity = 0.57) {
  const m = add(
    parent,
    new T.PlaneGeometry(w, d),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader:
        'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying vec2 v;void main(){float m=1.-smoothstep(0.07,0.5,distance(v,vec2(.5)));gl_FragColor=vec4(.085,.025,.014,m*' +
        opacity.toFixed(3) +
        ');}',
    }),
    x,
    y,
    z,
    [-pi / 2, 0, 0],
  )
  m.castShadow = m.receiveShadow = false
  return m
}
function tree(b, x, y, z, scale, n) {
  const a = group(b, x, y, z)
  a.scale.setScalar(scale)
  cylinder(a, 0, 1, 0, 0.09, 2, '#6f4732', '', null, 0.18, 7)
  const cols = [
    ['#558755', '#78ae61', '#abcd72'],
    ['#953d1d', '#d16d23', '#f8b341'],
    ['#263951', '#446580', '#badbdc'],
  ][n]
  for (let i = 0; i < 5; i++)
    cylinder(a, 0, 1.7 + i * 0.56, 0, 0.01, 1.75, cols[i % 3], '', null, 1.25 - 0.16 * i, 8)
}
function pot(b, x, y, z, k, color) {
  let p = group(b, x, y, z)
  p.scale.setScalar(k)
  cylinder(p, 0, 0.36, 0, 0.55, 0.72, color, '', null, 0.39)
  cylinder(p, 0, 0.71, 0, 0.57, 0.11, color)
  cylinder(p, 0, 0.77, 0, 0.49, 0.02, '#533624')
  for (let i = 0; i < 16; i++) {
    const a = i * 2.399,
      r = 0.23 + (i % 5) * 0.15,
      h = 0.96 + ((i * 7) % 11) * 0.12
    const stem = group(p, 0, 0.71, 0)
    stem.rotation.y = a
    const u = Math.atan2(r, h)
    cylinder(stem, r / 2, h / 2, 0, 0.012, Math.hypot(r, h), '#75863f', '', [0, 0, -u], 0.013, 6)
    ball(stem, r, h, 0, 0.49, 1.15, 0.18, ['#497446', '#71913f', '#8eae4c', '#496a2e'][i % 4], '', [
      0,
      pi / 2,
      -u - 0.33,
    ])
  }
}
function vase(o, x, y, z, k, c, i) {
  const p = group(o, x, y, z)
  p.scale.setScalar(k)
  const profile = [
    [0.31, 0],
    [0.33, 0.08],
    [0.5, 0.45],
    [0.52, 0.72],
    [0.42, 1.12],
    [0.22, 1.29],
    [0.18, 1.58],
    [0.24, 1.62],
    [0.2, 1.68],
    [0.01, 1.68],
  ]
  const pts = profile.map(([r, h]) => new T.Vector2(r * (i % 2 ? 1 : 0.88), h))
  add(p, new T.LatheGeometry(pts, 24), mat(c, 'wood'))
  cylinder(p, 0, 0.68, 0, 0.522 * (i % 2 ? 1 : 0.88), 0.09, '#dbae66', 'shiny')
}
export const roomColors = [
  ['#a07853', '#f6dba9', '#48756b', '#c46b3d', '#f9e7c8', '#c5e9ed', '#489fcc', '#8bcdd3'],
  ['#6a4329', '#e4b076', '#496149', '#a85130', '#ffe9c1', '#fff4d1', '#e9b976', '#bba363'],
  ['#443038', '#b98770', '#364552', '#e7ac5a', '#fad9b8', '#7badc3', '#253257', '#a2bbc9'],
]
export function atelier(b, n) {
  const [wall, beech, green, copper, linen, sky, upper, ocean] = roomColors[n]
  const wood = n === 2 ? '#764932' : '#92522e',
    rim = n === 1 ? '#63311b' : '#775238'
  const colors = [copper, green, linen, '#c89b67', '#31575d']
  let seed = 700 + n * 77
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  // Open window to a layered, miniature landscape
  const skyGeo = new T.SphereGeometry(65, 48, 32)
  const attrs = []
  for (let i = 0; i < skyGeo.attributes.position.count; i++) {
    const height = skyGeo.attributes.position.getY(i) / 65
    attrs.push(
      ...C(sky)
        .lerp(C(upper), Math.min(1, Math.max(0.0, height * 2.4)))
        .toArray(),
    )
  }
  skyGeo.setAttribute('color', new T.Float32BufferAttribute(attrs, 3))
  add(b, skyGeo, new T.MeshBasicMaterial({ side: T.BackSide, vertexColors: true, fog: false }))
  box(b, 0, -3.15, -21, 66, 0.5, 30, ocean, 'glow')
  if (n === 0)
    for (let i = 0; i < 148; i++)
      box(
        b,
        rand() * 38 - 19,
        -2.89,
        -10 - rand() * 24,
        0.1 + rand() * 0.74,
        0.012,
        0.03 + rand() * 0.12,
        i % 4 ? '#96cdda' : '#eaf7f0',
        'glow',
      )
  for (let i = 0; i < 17; i++) {
    let x = rand() * 58 - 29
    ball(
      b,
      x,
      -3.6,
      -22 - rand() * 11,
      6 + rand() * 15,
      3 + rand() * (n ? 13 : 6),
      5,
      n === 0 ? '#7da8a4' : n === 1 ? '#8a9450' : '#667ba5',
      'glow',
    )
  }
  for (let i = 0; i < 16; i++)
    ball(
      b,
      rand() * 43 - 21,
      rand() * 6 + 3,
      -24,
      rand() * 9 + 3,
      rand() * 2,
      4,
      n === 2 ? '#697c9f' : '#fff9e4',
      'glow',
    )
  for (let i = 0; i < 22; i++) {
    let x = rand() * 33 - 16.5
    if (n === 0 && Math.abs(x) < 6) continue
    tree(b, x, -3.1, -11 - rand() * 9, rand() * 1.6 + 1, n)
  }
  // Rough beams, brass hardware and three workstation walls
  box(b, 0, -5.9, 0, 36, 0.42, 37, wood, 'wood')
  box(b, 0, 9.8, 0, 28, 0.4, 24, beech, 'wood')
  for (let i = 0; i < 4; i++) {
    const side = group(b)
    side.rotation.y = (i * pi) / 2
    if (i) box(side, 0, 1.2, -6.35, 13, 16, 0.26, wall, 'wood')
    else {
      box(side, 0, -4.34, -6.35, 13, 4.7, 0.26, wood, 'wood')
      box(side, 0, 7, -6.35, 13, 3, 0.26, wall, 'wood')
      for (let sign of [-1, 1]) {
        box(side, 5.5 * sign, 1.65, -6.35, 2.2, 7.6, 0.26, wall, 'wood')
        box(side, 4.45 * sign, 1.55, -6.1, 0.22, 7.7, 0.56, beech, 'wood')
        box(side, 2.2 * sign, 1.55, -6.2, 0.09, 7.5, 0.18, rim, 'wood')
      }
      box(side, 0, 2.91, -6.22, 9, 0.105, 0.17, rim, 'wood')
      box(side, 0, -2.05, -5.9, 9.6, 0.27, 1.19, beech, 'wood')
      pot(side, -3.56, -1.91, -5.7, 1.22, copper)
      pot(side, 3.38, -1.91, -5.7, 0.88, green)
    }
    if (i) {
      for (let j = 0; j < 12; j++) box(side, -6 + j * 1.1, 1.25, -6.18, 0.025, 15, 0.1, rim)
      box(side, 0, 2.52, -6.08, 12.8, 0.29, 0.45, wood, 'wood')
      box(side, 0, 4, -6, 12.8, 2, 0.35, linen, 'wood')
    }
    for (let j = -1; j <= 1; j += 2) {
      let s = group(side, j * (i ? 2.8 : 5.48), -0.7, -5.52)
      s.scale.x = i ? 1 : 0.51
      for (let x of [-2.33, 2.33]) box(s, x, 0.1, 0, 0.19, 7, 1.1, rim, 'wood')
      for (let k = 0; k < 4; k++) {
        const h = k * 1.65 - 2.7
        box(s, 0, h, 0, 4.88, 0.135, 1.17, beech, 'wood')
        for (let l = 0; l < 4; l++) {
          const c = colors[(l + k + i) % 5],
            x = -1.63 + 1.04 * l
          if ((k + i + l) % 3 === 1) vase(s, x, h + 0.07, 0, 0.51 + rand() * 0.34, c, l)
          else {
            cylinder(s, x, h + 0.51, 0, 0.42, 0.88, c, 'wood', null, 0.42, 16)
            cylinder(s, x, h + 0.92, 0, 0.43, 0.07, beech, '', null, 0.43, 16)
            cylinder(s, x, h + 0.48, 0, 0.425, 0.35, linen, '', null, 0.425, 16)
          }
        }
      }
    }
  }
  // Slatted worktop and hand tools
  for (let k = 0; k < 9; k++)
    box(
      b,
      0,
      -3.31,
      (k - 4) * 1.0,
      18,
      0.28,
      0.99,
      k % 2 ? beech : n === 2 ? '#ad7357' : n === 1 ? '#d9a573' : '#deb786',
      'wood',
    )
  for (let i = 0; i < 4; i++) {
    const x = 4.8 + i * 0.51
    cylinder(b, x, -3, -2, 0.18, 1.74, i % 2 ? wood : rim, 'wood', [pi / 2, 0, 0.1])
    cylinder(b, x, -3, -0.63, 0.08, 1.18, linen, 'shiny', [pi / 2, 0, 0.1])
  }
  pot(b, -4.18, -3.17, -2.3, 1.18, '#d89753')
  vase(b, 3.69, -3.17, -2.75, 1.13, green, 1)
  vase(b, 4.56, -3.17, -3.04, 0.91, copper, 0)
  box(b, -5.4, -2.76, 0.62, 2, 0.82, 2.24, rim, 'wood', null, true)
  for (let j = 0; j < 8; j++) {
    const p = group(b, -4.96 + rand() - 0.5, -2.28, 0.3 + rand())
    p.rotation.z = rand() - 0.51
    cylinder(p, 0, 0.47, 0, 0.125, 1.3, beech, 'wood')
    cylinder(p, 0, 1.44, 0, 0.07, 0.69, linen, 'shiny')
  }
  bake(b)
}
