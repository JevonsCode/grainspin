import * as T from 'three'
import { N, R, woods, paints } from './forms.js'
const S = 80,
  H = 31
const woodV = `
attribute float polish;
attribute float cavity;
attribute vec3 lacquer;
varying vec3 vPos;
varying vec3 vNormalW;
varying vec3 vWorld;
varying float finish;
varying float ambient;
varying vec3 stain;
void main(){
 vPos=position;
 vWorld=(modelMatrix*vec4(position,1.)).xyz;
 vNormalW=normalize(mat3(modelMatrix)*normal);
 finish=polish;ambient=cavity;
 stain=lacquer;
 gl_Position=projectionMatrix*viewMatrix*vec4(vWorld,1.);
}`
const woodF = `
uniform vec3 sap;
uniform vec3 bark;
uniform vec3 keyColor;
uniform float spacing;
uniform float coating;
uniform float height;
uniform sampler2D speck;
varying vec3 vPos;
varying vec3 vNormalW;
varying vec3 vWorld;
varying float finish;
varying float ambient;
varying vec3 stain;
float n(vec2 p){return texture2D(speck,p).x-.5;}
void main(){
 vec3 p=vPos;
 float y=p.y;
 vec2 xy=vec2(p.x+.11,.27+p.z);
 vec2 core=xy+vec2(.13*sin(1.83*y+.5),.082*sin(y*2.31+.9));
 float loop=length(core*vec2(.89,1.05));
 float warp=n(vec2(y*.016,loop*.05))*1.4+n(vec2(y*.04,loop*.11))*.28;
 float growth=loop*26.*spacing+warp-1.15*exp(-dot(xy+vec2(.16,.81),xy+vec2(.16,.81))*15.-pow(abs(y-.26)*3.5,2.));
 float rings=.5+.5*cos(growth*6.2832);
 float flecks=n(vec2(dot(xy,vec2(.24,.21)),y*.015))+.5*n(vec2(dot(xy,vec2(1.77,.57)),y*.14));
 float micro=n(vec2(p.x*1.6+p.z*1.2,y*1.75));
 float saw=.5+.5*cos(y*439.+flecks*.25);
 float mixv=clamp(.16+smoothstep(.56,.99,rings)*.17+.18*sin(growth*.82)+flecks*.21+micro*.1+(1.-finish)*(.08*saw+.07),.02,.87);
 vec3 pigment=mix(sap,bark,mixv);
 vec3 ink=max(stain,vec3(.0));
 float cover=clamp(length(ink)*4.,0.,1.);
 pigment=mix(pigment,ink*(1.13-.75*mixv),.84*cover);
 pigment=mix(pigment,sqrt(pigment)*.67+.24*pigment,(1.-finish)*.54);
 vec3 N=normalize(vNormalW);
 vec3 V=normalize(cameraPosition-vWorld);
 vec3 k=normalize(vec3(-.63,.72,.73));
 vec3 rim=normalize(vec3(.87,.44,-.25));
 float diffuse=max(dot(N,k),0.);
 float edge=pow(max(1.-max(0.,dot(N,V)),0.),3.);
 float gloss=pow(max(dot(normalize(V+k),N),0.),18.+61.*finish);
 float gloss2=pow(max(dot(normalize(V+rim),N),0.),35.);
 vec3 lighting=(.42+N.y*.15)*vec3(.89,.94,1.11)+keyColor*(diffuse*.92+.08)+.24*max(dot(N,rim),0.);
 vec3 result=pigment*lighting;
 result+=vec3(1.,.84,.62)*(.029+finish*.28)*gloss;
 result+=vec3(.88,.86,.72)*(.3+finish*.7)*(.38*edge+.21*gloss2);
 result+=.12*mix(vec3(1.,.59,.29),vec3(.6,.84,1.),N.x*.5+.5)*pow(max(dot(-N,k),0.),3.);
 if (coating>.5 && coating<1.5) {
    vec3 matte=mix(pigment,sqrt(pigment),.16)*lighting+vec3(.029,.028,.027)*edge;
    result=mix(result,matte,finish);
 } else if (coating>1.5) {
    // Satin varnish catches a broad reflected studio window and a tight specular highlight.
    vec3 reflection=reflect(-V,N);
    float pane=1.-smoothstep(.078,.135,abs(reflection.x+.46));
    pane*=1.-smoothstep(.46,.63,abs(reflection.y-.38));
    pane*=smoothstep(.007,.018,abs(reflection.x+.46));
    vec3 clearcoat=result*vec3(.84,.8,.75)+vec3(.64,.79,1.)*pane*.3+vec3(.84,.8,.72)*gloss*gloss+vec3(.21,.22,.23)*edge;
    result=mix(result,clearcoat,finish);
 }
 if(coating>2.5) {
    float phase=atan(p.z,p.x)*12.;
    float band=abs(abs(y/height)-.315);
    float l=abs(band-.011*(1.+.67*sin(phase)));
    float gold=1.-smoothstep(.0015,.0045,min(l,abs(band-.038)));
    vec3 leaf=vec3(.92,.45,.052)*(.63+diffuse+.52*gloss2+.6*edge)+vec3(1.,.94,.46)*gloss;
    result=mix(result,leaf,gold*finish);
 }
 gl_FragColor=vec4(result*ambient,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`
function noise() {
  const size = 256,
    a = new Uint8Array(size * size)
  for (let i = 0; i < a.length; i++) a[i] = Math.random() * 255
  const t = new T.DataTexture(a, size, size, T.RedFormat)
  t.magFilter = T.LinearFilter
  t.minFilter = T.LinearMipmapLinearFilter
  t.generateMipmaps = true
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.needsUpdate = true
  return t
}
const pigments = paints.map(([n, c], i) => new T.Color(i ? c : 0))
export class Spindle {
  constructor() {
    const g = (this.geometry = new T.BufferGeometry()),
      tris = []
    const size = (N + H + 2) * S
    for (let [k, l] of [
      ['position', 3],
      ['normal', 3],
      ['polish', 1],
      ['cavity', 1],
      ['lacquer', 3],
    ])
      g.setAttribute(k, new T.BufferAttribute(new Float32Array(size * l), l).setUsage(T.DynamicDrawUsage))
    for (let i = 0; i < N + H + 1; i++)
      for (let j = 0; j < S; j++) {
        let a = i * S + j,
          b = i * S + ((j + 1) % S)
        tris.push(a, a + S, b, b, a + S, b + S)
      }
    g.setIndex(tris)
    g.boundingSphere = new T.Sphere(new T.Vector3(), 3)
    this.vec = Array.from({ length: S }, (_, j) => [
      Math.cos((j * 2 * Math.PI) / S),
      Math.sin((j * 2 * Math.PI) / S),
    ])
    this.material = new T.ShaderMaterial({
      uniforms: {
        sap: { value: new T.Color() },
        bark: { value: new T.Color() },
        keyColor: { value: new T.Color() },
        spacing: { value: 1 },
        coating: { value: 0 },
        height: { value: 3.4 },
        speck: { value: noise() },
      },
      vertexShader: woodV,
      fragmentShader: woodF,
    })
    this.mesh = new T.Mesh(g, this.material)
    this.mesh.castShadow = true
  }
  update(piece) {
    const { wood, height, radius, sand, dye } = piece
    const { position, normal, polish, lacquer, cavity } = this.geometry.attributes
    const m = this.material.uniforms,
      w = woods[wood]
    m.height.value = height
    m.coating.value = piece.coat ?? 0
    m.sap.value.set(w[1])
    m.bark.value.set(w[2])
    m.spacing.value = w[3]
    m.keyColor.value.set(['#fff4d8', '#ffe7ca', '#e9eeff'][piece.room])
    // Turn the cut edge over a small lip, then follow the inside wall into the recessed vessel.
    const hollow = piece.open ? Math.max(0, Math.min(1, (R - radius[N - 1]) * 3 + sand[N - 1])) : 0
    const section = [],
      rim = radius[N - 1],
      thickness = Math.min(0.102, rim * 0.36)
    const depth = Math.min(height * 0.31, 0.36 + rim * 0.91) * hollow
    const v = height * 0.5
    if (hollow > 0.01) {
      section.push(
        [rim, v, 0.78, 0.63, 1],
        [rim - thickness * 0.22, v + 0.014, 0.02, 0.99, 1],
        [rim - thickness * 0.82, v + 0.014, -0.14, 0.99, 0.94],
        [rim - thickness, v, -0.9, 0.42, 0.78],
      )
      for (let i = 4; i < H; i++) {
        const t = (i - 3) / (H - 3),
          u = (1 - (t * depth) / height) * (N - 1),
          j = Math.floor(u)
        const outer = radius[j] + (radius[j + 1] - radius[j]) * (u - j)
        const r = Math.min(rim - thickness, outer * 0.88) * (1 - 0.18 * t * t - 0.5 * Math.pow(t, 14))
        section.push([r, v - t * depth, -1, Math.pow(t, 6), 0.019 + 0.62 * Math.exp(-t * 10 * hollow)])
      }
      section.push([0.0001, v - depth, 0, 1, 0.02])
    }
    for (let i = -1; i <= N + H; i++) {
      const row = Math.max(0, Math.min(N - 1, i)),
        e = i !== row
      let r = e ? 0.0001 : radius[row],
        y = (row / (N - 1) - 0.5) * height,
        shade = 1
      let a = Math.max(row - 1, 0),
        b = Math.min(row + 1, N - 1)
      const slope = ((radius[b] - radius[a]) * (N - 1)) / (b - a) / height
      let nx = e ? 0 : 1 / Math.sqrt(1 + slope * slope),
        ny = e ? (i < 0 ? -1 : 1) : -slope * nx
      if (i >= N && section.length) [r, y, nx, ny, shade] = section[i - N]
      const ink = pigments[dye[row]]
      for (let j = 0; j < S; j++) {
        let k = (i + 1) * S + j,
          v = this.vec[j]
        position.setXYZ(k, r * v[0], y, r * v[1])
        normal.setXYZ(k, nx * v[0], ny, nx * v[1])
        cavity.setX(k, shade)
        polish.setX(k, sand[row])
        lacquer.setXYZ(k, ink.r, ink.g, ink.b)
      }
    }
    for (const a of [position, normal, polish, lacquer, cavity]) a.needsUpdate = true
  }
}
