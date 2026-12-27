import { glazeAt, N, R, zones, woods, tools, paints } from './forms.js'
const icons = {
  drive: 'M3 17a10 10 0 0 1 18 0M5 18h14M12 16l4-7M8 10l-1-2M12 8V6',
  sound: 'M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8 M19 5q7 7 0 14',
  mute: 'M3 9h4l5-4v14l-5-4H3z M16 10l5 5m-5 0 5-5',
  help: 'M21.5 12a9.5 9.5 0 1 0-19 0 9.5 9.5 0 1 0 19 0 M9 9a3 3 0 1 1 4 3q-1 .5-1 2M12 17h.01',
  gallery: 'M3 5h18v15H3z M3 16l5-5 4 4 3-3 6 6 M16 9h1',
  share: 'M14 4h6v6 M20 4l-9 9 M10 5H6q-2 0-2 2v11q0 2 2 2h11q2 0 2-2v-4',
  down: 'M5 9l7 7 7-7',
  undo: 'M9 5L3 11l6 6M4 11h10q7 0 7 8',
  guard: 'M12 3L4 6q0 12 8 15 8-3 8-15zM9 12l2 2 4-4',
  reset: 'M5 5v6h6 M5 11a8 8 0 1 1 1 6',
  free: 'M4 19Q10 16 10 10q2-6 11-7-1 10-7 12-6 0-10 4zM4 19 16 8',
  plans: 'M4 4h6v6H4z M14 4h6v6h-6zM4 14h6v6H4z M14 14h6v6h-6z',
  view: 'M2 12q10-15 20 0-10 15-20 0 M15.3 12a3.3 3.3 0 1 0-6.6 0 3.3 3.3 0 0 0 6.6 0',
}
export const $ = (s) => document.querySelector(s)
export const button = (a, name, css = '', icon = '', style = 'all') =>
  `<button data-a="${a}" title="${name}" aria-label="${name}" class="${css}">${icon ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + icons[icon] + '"/></svg>' : ''}${style === 'icon' ? '' : style === 'desk' ? '<span class="desk">' + name + '</span>' : name}</button>`
let seq = 0
export function svgForm(item, w = 47, h = 64) {
  const r = item.target || item.radius,
    pts = []
  for (let i = 0; i < N; i += 2) pts.push([30 - r[i] * 18, 77 - (74 * i) / (N - 1)])
  let d = pts
    .concat(
      pts
        .slice()
        .reverse()
        .map(([x, y]) => [60 - x, y]),
    )
    .map(([x, y]) => x.toFixed(2) + ' ' + y.toFixed(2))
    .join('L')
  let bands = ''
  if (item.rings)
    for (const [t, c] of item.rings) {
      const a = r[Math.round(t * (N - 1))] * 18
      bands +=
        '<rect x="' +
        (30 - a) +
        '" y="' +
        (75 - 74 * t) +
        '" width="' +
        2 * a +
        '" height="4" fill="' +
        paints[c][1] +
        '"/>'
    }
  if (item.dye)
    for (let i = 0; i < N; i += 2) {
      const c = item.dye[i]
      if (c)
        bands +=
          '<rect x="' +
          (30 - r[i] * 18) +
          '" y="' +
          (76 - (74 * i) / (N - 1)) +
          '" width="' +
          36 * r[i] +
          '" height="1.6" fill="' +
          glazeAt(item, i).hex +
          '"/>'
    }
  const wood = woods[item.wood],
    key = ++seq
  return `<svg style="stroke:none;width:${w}px;height:${h}px" viewBox="0 0 60 80"><defs><linearGradient id="w${key}"><stop stop-color="${wood[2]}"/><stop offset=".32" stop-color="${wood[1]}"/><stop offset="1" stop-color="${wood[2]}"/></linearGradient></defs><ellipse cx="30" cy="77" rx="18" ry="2" fill="#684711" opacity=".15"/><path fill="url(#w${key})" d="M${d}Z"/>${bands}</svg>`
}
const heads = [
  '<path fill="#899695" d="M2 19q-2 5 0 10h25V19Z"/><path fill="#dee7df" d="M3 19h24v4H2z"/><path fill="#334a4d" d="M3 25h21v2H3z"/>',
  '<path fill="#94a3a0" d="M2 16h13l7 4h5v8h-5l-7 4H2Z"/><path fill="#eaf1e9" d="M2 16h13l8 5H2z"/><path fill="#435259" d="M2 30h14l-1 2H2z"/>',
  '<rect x="3" y="9" width="40" height="29" fill="#6b4735" rx="3"/><path fill="#c08a58" d="M3 9h40v19H3Z"/><path fill="#e6b974" d="M12 9h23v25H12Z"/><path fill="#f5d396" d="M12 9h23v5H12Z"/><path fill="#635e60" d="M15 19h17v5H15Z"/>',
  '<path fill="#f1d498" d="M2 15h18v18H2Z"/><path fill="#2c9387" d="M2 15h8L8 23l3 6-1 4H2z"/><path fill="#647075" d="M16 15h5l5 6v6l-5 6h-5z"/><path fill="#a9c3bf" d="M16 15h5l4 5h-9Z"/>',
  '<path fill="#a6b6b5" d="M0 24l15-8 3 4h6v8h-6l-3 4Z"/><path fill="#f5fffc" d="M0 24l15-8 3 4h6v4Z"/><path fill="#465c68" d="M0 24l15 8 2-3Z"/>',
]
function toolIcon(i) {
  return `<svg viewBox="0 0 48 48"><g transform="rotate(45 24 24)">${i === 2 ? '' : '<rect x="22" y="17" width="26" height="14" rx="7" fill="#733718"/><rect x="23" y="17" width="24" height="10" rx="5" fill="#bd6934"/><path fill="#efad6c" d="M27 18h16v3H27z"/>'}${heads[i]}${i === 2 ? '' : '<rect x="23" y="17" width="6" height="14" rx="1" fill="#ce8e3b"/><path d="M23 18h6v4h-6z" fill="#f8d893"/>'}</g></svg>`
}
export function toolBar() {
  $('#tools').innerHTML = tools
    .map((v, i) => `<button data-a="tool:${i}" aria-label="${v}">${toolIcon(i)}${v}</button>`)
    .join('')
}
export function guide(s, piece, plan, score, on, blade) {
  const c = $('#guide'),
    d = Math.min(devicePixelRatio, 2)
  if (c.width !== Math.round(s.w * d) || c.height !== Math.round(s.h * d)) {
    c.width = Math.round(s.w * d)
    c.height = Math.round(s.h * d)
  }
  const g = c.getContext('2d')
  g.setTransform(d, 0, 0, d, 0, 0)
  g.clearRect(0, 0, s.w, s.h)
  if (!on || !plan.target) return
  g.lineCap = 'round'
  if (blade || score.shape < 0.66) {
    // Draw the missing stock between the current spun surface and the pattern.
    // A break in the green line marks precisely where the blade cut too far.
    const status = plan.target.map((r, i) => {
      const d = piece.radius[i] - r
      return d < -0.075 ? 2 : Math.abs(d) <= 0.048 ? 1 : 0
    })
    g.lineJoin = 'round'
    for (const side of [-1, 1]) {
      const pts = plan.target.map((r, i) => s.map(i / (N - 1), r, side))
      for (let first = 0; first < N;) {
        const state = status[first]
        let last = first
        while (last + 1 < N && state === status[last + 1]) last++
        const lo = Math.max(0, first - 1)
        const hi = Math.min(N - 1, Math.max(last, lo + 1))
        if (state === 2) {
          g.beginPath()
          for (let k = lo; k <= hi; k++) g.lineTo(...pts[k])
          for (let k = hi; k >= lo; k--) g.lineTo(...s.map(k / (N - 1), piece.radius[k], side))
          g.closePath()
          g.fillStyle = '#f6552173'
          g.fill()
        }
        g.beginPath()
        for (let k = lo; k <= hi; k++) g.lineTo(...pts[k])
        g.setLineDash(state ? [] : [5, 5])
        g.strokeStyle = ['#23322994', '#05392eb8', '#7a2a0dcc'][state]
        g.lineWidth = state ? 4.1 : 3.6
        g.stroke()
        g.strokeStyle = ['#fffbeb', '#5bffda', '#ff884b'][state]
        g.lineWidth = state ? 2.4 : 1.85
        g.stroke()
        first = last + 1
      }
    }
    g.setLineDash([])
    if (score.cut > 0.007) {
      const flags = zones(piece, plan)
      const x = Math.min(s.w - 13, Math.max(s.map(0, R)[0], s.map(1, R)[0]) + 14)
      for (let i = 0; i < 8; i++) {
        const mark = flags[i],
          y = s.map((i + 0.5) / 8)[1]
        g.save()
        g.translate(x, y)
        g.rotate(Math.PI / 4)
        const d = mark ? 8 : 5
        g.fillStyle = mark === 1 ? '#ffdf75' : mark === -1 ? '#ff7344' : '#47352380'
        g.strokeStyle = mark ? '#61341fc4' : '#fff1cdbb'
        g.lineWidth = 1.5
        g.fillRect(-d / 2, -d / 2, d, d)
        g.strokeRect(-d / 2, -d / 2, d, d)
        if (mark === 1) {
          g.fillStyle = '#fffee4'
          g.fillRect(-2, -2, 4, 4)
        }
        g.restore()
      }
    }
  }
  g.setLineDash([])
  for (let j = 0; j < plan.rings.length; j++) {
    if (score.bands[j] >= 0.72) continue
    const [t, color] = plan.rings[j],
      r = piece.radius[Math.round(t * (N - 1))]
    for (let z of [-1, 1]) {
      let [x, y] = s.map(t, r, z)
      g.beginPath()
      g.moveTo(x + z * 23, y)
      g.lineTo(x - z * 9, y)
      g.strokeStyle = '#fff2de'
      g.lineWidth = 9
      g.stroke()
      g.strokeStyle = paints[color][1]
      g.lineWidth = 5
      g.stroke()
    }
  }
}
