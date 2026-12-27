import * as T from 'three'
import {
  V,
  C,
  tau,
  pi,
  box,
  ball,
  cylinder,
  group,
  mat,
  add,
  bake,
  shadow,
  clear,
  atelier,
  roomColors,
} from './atelier.js'
import { Spindle } from './wood.js'
import { clamp, N, paints } from './forms.js'
const brass = '#e3aa51',
  iron = '#566269',
  steel = '#c8d3d5',
  dark = '#213633',
  cream = '#e2dbb7'
function table(base, motor, room, h) {
  const green = ['#17645b', '#245048', '#273b52'][room]
  const y = -h / 2
  cylinder(base, 0, -3.075, 0, 1.25, 0.17, dark, '', null, 1.28)
  cylinder(base, 0, -2.98, 0, 1.29, 0.085, brass, 'shiny', null, 1.3)
  cylinder(base, 0, -2.85, 0, 1.2, 0.19, green, 'shiny', null, 1.31)
  cylinder(base, 0, -2.715, 0, 1.09, 0.094, dark, 'shiny', null, 1.2)
  cylinder(base, 0, (y - 0.47 - 2.66) / 2, 0, 0.83, y - 0.47 + 2.66, green, 'shiny', null, 1.09)
  cylinder(base, 0, y - 0.515, 0, 0.97, 0.12, brass, 'shiny', null, 0.95)
  cylinder(base, 0, y - 0.414, 0, 1.05, 0.096, dark, 'shiny', null, 0.97)
  for (let u = 0; u < 12; u++) {
    const p = group(base)
    p.rotation.y = (tau * u) / 12
    ball(p, 0, -2.927, 1.24, 0.124, 0.124, 0.117, brass, 'shiny')
    if (!(u % 3)) continue
    const a = group(p, 0, (y - 0.51 - 2.67) / 2, 0.95)
    a.rotation.x = -Math.atan(0.26 / (y - 0.47 + 2.66))
    for (let j = 0; j < 3; j++)
      box(a, (j - 1) * 0.093, 0, 0.026, 0.047, (y - 0.5 + 2.67) * 0.61, 0.04, dark, '', null, true)
  }
  for (let i = 0; i < 4; i++) {
    let o = group(base)
    o.rotation.y = (i * pi) / 2
    cylinder(o, 0, -2.603, 1.104, 0.17, 0.119, dark, 'shiny', [pi / 2, 0, 0], 0.17, 18)
    cylinder(o, 0, -2.603, 1.17, 0.118, 0.035, brass, 'shiny', [pi / 2, 0, 0], 0.118, 18)
    cylinder(
      o,
      0,
      -2.603,
      1.196,
      0.077,
      0.025,
      i % 2 ? '#fc6835' : '#abe7bd',
      'glow',
      [pi / 2, 0, 0],
      0.077,
      18,
    )
  }
  motor.position.y = y
  cylinder(motor, 0, -0.325, 0, 1.18, 0.064, iron, 'shiny')
  cylinder(motor, 0, -0.22, 0, 1.24, 0.154, steel, 'shiny', null, 1.25)
  cylinder(motor, 0, -0.126, 0, 1.24, 0.043, iron, 'shiny')
  cylinder(motor, 0, -0.086, 0, 1.22, 0.058, brass, 'shiny', null, 1.24)
  cylinder(motor, 0, -0.033, 0, 1.185, 0.061, dark)
  for (let i = 0; i < 30; i++) {
    let o = group(motor)
    o.rotation.y = (tau * i) / 30
    box(o, 0, -0.21, 1.24, 0.022, i % 5 ? 0.049 : 0.098, 0.013, iron)
    if (!(i % 5)) cylinder(o, 0, -0.008, 1.087, 0.08, 0.018, brass, 'shiny', null, 0.08, 6)
  }
  bake(base)
  bake(motor)
  shadow(base, 0, -3.156, 0, 5.8, 4.55, 0.76)
  shadow(base, 0.73, -3.154, -0.3, 6.72, 3.95, 0.34)
}
function makeBrush(o, i) {
  const wood = ['#98452c', '#b47036', '#b5894d', '#784538', '#1b746a'][i]
  if (i === 4) {
    cylinder(o, 0.85, 0, 0, 0.072, 1.24, steel, 'shiny', [0, 0, pi / 2], 0.072, 12)
    cylinder(o, 0.155, 0, 0, 0.002, 0.392, steel, 'shiny', [0, 0, pi / 2], 0.131, 5)
    cylinder(o, 0.357, 0, 0, 0.117, 0.048, brass, 'shiny', [0, 0, pi / 2], 0.12, 6)
  } else if (i < 2) {
    cylinder(o, 0.765, 0, 0, 0.081, 1.41, steel, 'shiny', [0, 0, pi / 2], 0.068, 12)
    if (i === 0) cylinder(o, 0.094, 0, 0, 0.124, 0.3, steel, 'shiny', [0, 0, pi / 2], 0.084, 16)
    if (i === 1) box(o, 0.195, 0, 0, 0.435, 0.371, 0.137, steel, 'shiny')
    box(o, 0.104, -0.007, 0.055, 0.21, i ? 0.37 : 0.106, 0.04, '#e7eef2', 'shiny', [0, -0.24, 0])
  } else if (i === 2) {
    box(o, 0.153, 0, 0, 0.32, 0.52, 0.71, '#e0ad66', 'wood', null, true)
    box(o, -0.01, 0, 0, 0.076, 0.545, 0.72, '#63524b', '', null, true)
    box(o, 0.61, 0, 0, 0.72, 0.28, 0.33, '#9e6241', 'wood', null, true)
  } else {
    cylinder(o, 0.704, 0, 0, 0.115, 0.98, brass, 'shiny', [0, 0, pi / 2])
    for (let k = 0; k < 9; k++)
      box(
        o,
        0.192,
        (k - 4) * 0.036,
        0,
        0.42,
        0.04,
        0.23,
        '#f7d593',
        'wood',
        [0.03, 0, 0.017 * k - 0.07],
        true,
      )
  }
  for (let [x, r, d, c] of [
    [1.25, 0.16, 0.17, iron],
    [1.4, 0.188, 0.21, brass],
    [1.74, 0.23, 0.59, wood],
    [2.11, 0.25, 0.36, wood],
    [2.51, 0.292, 0.61, wood],
    [2.94, 0.229, 0.31, wood],
    [3.1, 0.208, 0.14, brass],
  ]) {
    cylinder(o, x, 0, 0, r, d, c, c === wood ? 'wood' : 'shiny', [0, 0, pi / 2], r, 24)
  }
  ball(o, 2.69, 0, 0, 1.45, 0.622, 0.622, wood, 'wood')
  for (let i = 0; i < 3; i++) cylinder(o, 1.69 + i * 0.077, 0, 0, 0.237, 0.029, dark, '', [0, 0, pi / 2])
  bake(o)
}
function ribbon() {
  const points = [],
    tri = []
  for (let i = 0; i <= 20; i++) {
    const t = i / 20,
      r = 0.13 - 0.084 * t,
      a = t * tau * 1.72
    for (let j of [-1, 1]) points.push(Math.cos(a) * r, Math.sin(a) * r, j * 0.045 + 0.085 * t)
    if (i) {
      const n = i * 2
      tri.push(n - 2, n, n - 1, n - 1, n, n + 1)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  g.setIndex(tri)
  g.computeVertexNormals()
  return g
}
const dummy = new T.Object3D()
class Flakes {
  constructor(root) {
    this.size = 140
    this.count = 0
    this.data = []
    const g = ribbon()
    const m = new T.MeshStandardMaterial({ side: T.DoubleSide, color: '#fff2cd', roughness: 0.92 })
    this.mesh = new T.InstancedMesh(g, m, this.size)
    this.mesh.frustumCulled = false
    this.mesh.count = 0
    root.add(this.mesh)
  }
  emit(pos, side, col, units, sand) {
    for (let i = 0; i < units; i++) {
      const dir = V(side * (0.25 + Math.random() * 2.6), 1 + Math.random() * 2.7, (Math.random() - 0.5) * 4)
      this.data.push({
        p: pos.clone(),
        v: dir,
        s: sand ? 0.12 : 0.42 + Math.random() * 0.8,
        w: Math.random() * 12,
        i: 0,
        r: Math.random() * 7,
        c: C(col).lerp(C('#fff3b4'), 0.24 + Math.random() * 0.15),
      })
    }
    if (this.data.length >= this.size) this.data.splice(0, this.data.length - this.size)
  }
  update(dt) {
    let k = 0
    const data = this.data
    for (let f of data) {
      f.i += dt
      if (f.i > 1.43) continue
      f.v.y -= 11.5 * dt
      f.p.addScaledVector(f.v, dt)
      if (f.p.y < -3.074) {
        f.p.y = -3.074
        f.v.y *= -0.25
        f.v.x *= 0.75
        f.v.z *= 0.75
        f.w *= 0.62
      }
      f.r += f.w * dt
      dummy.position.copy(f.p)
      dummy.scale.setScalar(f.s * clamp((1.43 - f.i) * 4))
      dummy.rotation.set(f.r, f.r * 0.73, f.r * 1.26)
      dummy.updateMatrix()
      this.mesh.setMatrixAt(k, dummy.matrix)
      this.mesh.setColorAt(k, f.c)
      data[k++] = f
    }
    data.length = k
    this.mesh.count = k
    this.mesh.instanceMatrix.needsUpdate = true
    if (k) this.mesh.instanceColor.needsUpdate = true
  }
}
export class Studio {
  constructor(canvas) {
    this.canvas = canvas
    this.cam = new T.PerspectiveCamera(34, 1, 0.08, 105)
    this.r = new T.WebGLRenderer({ canvas, antialias: true, alpha: false })
    this.r.outputColorSpace = T.SRGBColorSpace
    this.r.shadowMap.enabled = true
    this.r.shadowMap.type = T.PCFShadowMap
    this.scene = new T.Scene()
    this.room = new T.Scene()
    this.back = new T.WebGLRenderTarget(1, 1, { depthBuffer: true })
    this.blur = new T.WebGLRenderTarget(1, 1, { depthBuffer: false })
    this.blurQuad = new T.Mesh(
      new T.PlaneGeometry(2, 2),
      new T.ShaderMaterial({
        uniforms: { src: { value: this.back.texture }, stepSize: { value: new T.Vector2() } },
        vertexShader: 'varying vec2 v;void main(){gl_Position=vec4(position.xy,0.,1.);v=uv;}',
        fragmentShader: `uniform sampler2D src;uniform vec2 stepSize;varying vec2 v;
   void main(){vec3 c=texture2D(src,v).rgb;float n=1.;
    for(int i=1;i<=19;i++){
      float a=float(i)*2.39996;vec2 d=vec2(sin(a),cos(a))*sqrt(float(i))*stepSize;
      float k=1.-float(i)*.038;
      c+=texture2D(src,v+d).rgb*k;n+=k;
    }
    c/=n;
    c=mix(c,vec3(1.,.72,.38),pow(max(0.,1.-distance(v,vec2(.18,.78))),4.)*.18);
    c*=1.-dot(v-.5,v-.5)*.69;
    gl_FragColor=vec4(c,1.);
   }`,
      }),
    )
    this.blurQuad.frustumCulled = false
    this.scene.background = this.blur.texture
    this.roomRoot = group(this.room)
    this.base = group(this.scene)
    this.motor = group(this.scene)
    this.flakes = new Flakes(this.scene)
    this.spindle = new Spindle()
    this.scene.add(this.spindle.mesh)
    this.roomHemi = new T.HemisphereLight('#fff4ce', '#edb789', 1.55)
    this.roomSun = new T.DirectionalLight('#ffebba', 1.82)
    this.roomSun.position.set(-5, 9, 6)
    this.room.add(this.roomHemi, this.roomSun)
    const sun = (this.sun = new T.DirectionalLight('#ffe9c1', 2.8))
    sun.position.set(-4, 7, 5)
    sun.castShadow = true
    sun.shadow.mapSize.set(512, 512)
    Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 5, bottom: -5, near: 0.5, far: 22 })
    sun.shadow.camera.updateProjectionMatrix()
    sun.shadow.bias = -0.00023
    sun.shadow.normalBias = 0.022
    const rim = (this.rim = new T.DirectionalLight('#fff3b2', 2.18))
    rim.position.set(4, 5, -5)
    this.scene.add(sun, rim, new T.HemisphereLight('#f1f6ff', '#d3ac90', 1.36))
    this.brushes = [0, 1, 2, 3, 4].map((i) => {
      const a = group(this.scene)
      makeBrush(a, i)
      a.visible = false
      return a
    })
    this.yaw = 0
    this.elev = 0.12
    this.zoom = 1
    this.auto = 0
    this.speed = 4.2
    this.drive = 1
    this.load = 0
    this.dirty = true
    this.resize()
    canvas.addEventListener('webglcontextrestored', () => {
      this.dirty = true
    })
  }
  set(piece) {
    this.piece = piece
    const n = piece.room
    if (this.n !== n) {
      clear(this.roomRoot)
      atelier(this.roomRoot, n)
      this.n = n
      this.room.fog = new T.FogExp2(['#f2e2b8', '#f5cc93', '#9db3d5'][n], [0.016, 0.018, 0.019][n])
      this.roomSun.color.set(['#fff1c9', '#ffc891', '#ffbd75'][n])
      this.roomSun.intensity = n === 2 ? 1.07 : 1.58
      this.roomHemi.color.set(['#fff3d6', '#fff3d2', '#afbdff'][n])
      this.roomHemi.intensity = n === 2 ? 0.81 : 1.4
      this.rim.color.set(['#ffe0a2', '#ffc47a', '#96bef9'][n])
    }
    const height = piece.height
    clear(this.base)
    clear(this.motor)
    table(this.base, this.motor, n, height)
    this.flakes.data.length = 0
    this.spindle.update(piece)
    this.yaw = 0
    this.elev = 0.132
    this.zoom = 1
    this.dirty = true
  }
  resize() {
    this.w = innerWidth
    this.h = innerHeight
    const area = this.w * this.h
    this.r.setPixelRatio(Math.min(devicePixelRatio, 2, Math.sqrt(1900000 / area)))
    this.cam.aspect = this.w / this.h
    this.cam.updateProjectionMatrix()
    this.r.setSize(this.w, this.h, false)
    this.back.setSize(Math.round(this.w * 0.62), Math.round(this.h * 0.62))
    this.blur.setSize(Math.round(this.w * 0.36), Math.round(this.h * 0.36))
    this.blurQuad.material.uniforms.stepSize.value.set(1.72 / this.w, 1.72 / this.h)
    this.dirty = true
  }
  arrange() {
    const w = this.w,
      h = this.h,
      small = w < 720,
      portrait = w / h < 0.89,
      wide = h < 550 && w >= 650
    const vh = portrait ? Math.max(7.5, 3.68 / this.cam.aspect, this.piece.height * 2.32) : wide ? 6.28 : 6.68
    const distance = (0.5 * vh) / Math.tan((this.cam.fov * pi) / 360) / this.zoom
    const a = this.yaw,
      e = this.elev
    const center = V(0, portrait ? (this.poster ? -0.11 : -vh * 0.062) : wide ? -0.28 : -0.31, 0)
    this.cam.position.setFromSphericalCoords(distance, pi / 2 - e, a).add(center)
    this.cam.lookAt(center)
    this.cam.updateMatrixWorld()
    this.dirty = true
  }
  place(t, r = 0, side = 1, front = 0) {
    const a = this.yaw
    return V(
      side * r * Math.cos(a) + front * Math.sin(a),
      this.piece.height * (t - 0.5),
      -side * r * Math.sin(a) + front * Math.cos(a),
    )
  }
  project(p) {
    const q = p.clone().project(this.cam)
    return [(q.x * 0.5 + 0.5) * this.w, (0.5 - q.y * 0.5) * this.h]
  }
  map(t, r = 0, side = 1) {
    return this.project(this.place(t, r, side))
  }
  contact(x, y) {
    let [cx, b] = this.map(0),
      top = this.map(1)[1]
    let t = (b - y) / (b - top)
    for (let j = 0; j < 2; j++) t += (this.map(t)[1] - y) / (b - top)
    const k = this.map(t, 1)[0] - cx
    return { side: x < cx ? -1 : 1, t, depth: Math.abs((x - cx) / k) }
  }
  tool(i, t, r, side, color) {
    for (let j = 0; j < this.brushes.length; j++) this.brushes[j].visible = j === i
    const b = this.brushes[i]
    b.position.copy(this.place(t, r, side, 0.055))
    b.rotation.order = 'YXZ'
    b.rotation.set(0.14, this.yaw + (side === 1 ? -0.54 : pi + 0.54), this.touching ? 0.26 : -0.38)
    b.scale.setScalar(this.w / this.h < 0.89 ? 0.64 : 0.84)
  }
  hide() {
    this.brushes.forEach((m) => (m.visible = false))
  }
  draw(dt, braking = false) {
    if (this.dirty) {
      this.cam.near = this.cam.position.length() * 0.68
      this.cam.updateProjectionMatrix()
      this.r.setRenderTarget(this.back)
      this.r.render(this.room, this.cam)
      this.r.setRenderTarget(this.blur)
      this.r.render(this.blurQuad, this.cam)
      this.r.setRenderTarget(null)
      this.cam.near = 0.08
      this.cam.updateProjectionMatrix()
      this.dirty = false
    }
    this.flakes.update(dt)
    this.speed += ((braking ? 0.29 : 4.4 * this.drive * (1 - 0.17 * this.load)) - this.speed) * clamp(dt * 6)
    this.load *= Math.exp(-dt * 6)
    this.motor.rotation.y += this.speed * dt
    this.spindle.mesh.rotation.y = this.motor.rotation.y
    this.r.render(this.scene, this.cam)
  }
}
