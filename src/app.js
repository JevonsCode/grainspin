import {
  N,
  R,
  resistance,
  isBlade,
  gears,
  finishes,
  accents,
  clamp,
  plans,
  woods,
  paints,
  rooms,
  tools,
  blank,
  carve,
  stats,
  encode,
  decode,
} from './forms.js'
import { Studio } from './scene.js'
import { Motor } from './sound.js'
import { $, button as b, svgForm, toolBar, guide } from './ui.js'
import { encode as qr } from 'uqr'

const canvas = $('#work'),
  pop = $('#pop'),
  sound = new Motor(),
  key = 'grainspin-1',
  site = 'https://jevonscode.github.io/grainspin/'
const resetData = () => ({ levels: plans.map(() => 0), gallery: [], mute: false })
let store = resetData()
try {
  const data = JSON.parse(localStorage.getItem(key))
  if (data?.levels?.length === 24) store = data
} catch {}
if (store.mute) sound.mute(true)
store.marks ??= {}
store.gear ??= 1
const hasGold = () => store.levels.some(Boolean)
const safeName = (text) =>
  String(text)
    .replace(/[^\u4e00-\u9fffA-Za-z0-9· _-]/g, '')
    .trim()
    .slice(0, 8)
const manual = () => plan.target && !piece.assisted && score.cut > 0.02
let s,
  plan,
  piece,
  tool = 0,
  color = 1,
  guard = true,
  drag,
  history = [],
  viewer = false,
  score,
  changed = false,
  timer,
  forget = false
const copy = (p) => JSON.parse(JSON.stringify(p))
const free = (w = 0, r = 0, h = 3.48) => ({
  name: '自由车木',
  id: -1,
  wood: w,
  room: r,
  height: h,
  rings: [],
  target: null,
})
const pct = (n) => Math.floor(n * 100) + '%'
const num = (i) => String(i + 1).padStart(2, '0')
const notice = (t) => {
  const n = $('#notify')
  n.textContent = t
  n.classList.add('on')
  clearTimeout(timer)
  timer = setTimeout(() => n.classList.remove('on'), 1700)
}
function save() {
  if (!viewer) store.active = { plan, piece, tool, color, guard }
  try {
    localStorage.setItem(key, JSON.stringify(store))
  } catch {
    if (!forget) notice('浏览器存储不可用，可以分享链接留住作品')
    forget = true
  }
}
const band = () => score.bands.findIndex((n) => n < 0.72)
function paintUI() {
  const a = plan.target ? score.shape : score.cut
  const tracks = document.querySelectorAll('.track')
  for (const [i, v] of [a, score.polish].entries()) {
    tracks[i].querySelector('em').style.width = pct(v)
    tracks[i].querySelector('b').textContent = pct(v)
  }
  const f = $('#finish')
  f.disabled = !score.done && !viewer
  f.className = f.disabled ? '' : 'ready'
  for (let i = 0; i < score.bands.length; i++) {
    const btn = $('#bands').children[i],
      ok = score.bands[i] >= 0.72
    btn.classList.toggle('good', ok)
    btn.querySelector('span').textContent = ok ? '✓' : paints[plan.rings[i][1]][0].slice(0, 1)
  }
  const j = band(),
    next = score.shape < 0.86 ? 0 : score.polish < 0.72 ? 2 : j >= 0 ? 3 : -1
  for (let i = 0; i < tools.length; i++) {
    const q = $('#tools').children[i]
    q.classList.toggle('on', i === tool)
    q.classList.toggle('suggest', !!plan.target && next === i && tool !== i && (!isBlade(tool) || next >= 2))
  }
  let hint = viewer
    ? '拖动赏玩 · 双指或滚轮缩放'
    : !plan.target
      ? '向木心进刀，随手做一件喜欢的器物'
      : score.done
        ? '可以交付了，也可以继续精修'
        : next === 0
          ? guard
            ? '按住木料上下削 · 越靠近木心削得越深'
            : '护线已关，沿虚线慢慢削'
          : next === 2
            ? '换砂纸，上下抚过整件木器'
            : '用' + paints[plan.rings[j][1]][0] + '点在彩色刻线上'
  if (!viewer && tool === 4 && (!plan.target || (!score.done && next === 0)))
    hint = '定点轻压刻细槽 · 慢转更好控刀'
  if (!viewer && tool === 3 && (j < 0 || next !== 3))
    hint = color ? '用色刷轻点木身，画一圈' + paints[color][0] : '刷过色带，还原天然木纹'
  if (
    !viewer &&
    plan.target &&
    !guard &&
    score.shape < 0.86 &&
    piece.radius.some((r, i) => r < plan.target[i] - 0.15)
  )
    hint = '削过头了，点撤销试试'
  const peek = $('#peek span')
  if (peek.textContent !== hint) peek.textContent = hint
  $('#peek').hidden = (tool === 3 || tool === 2) && !viewer && (s.w < 1.1 * s.h || s.h < 560)
  $('[data-a=undo]')?.toggleAttribute('disabled', !history.length)
  guide(s, piece, plan, score, !viewer)
}
function controlDrive() {
  const [label, ratio] = gears[store.gear]
  s.drive = ratio
  $('#drive').hidden = viewer
  $('#drive').innerHTML = b('drive', label === '标准' ? '常速' : label, '', 'drive')
}
function palette() {
  $('#swatches').className = tool === 2 ? 'finishes' : ''
  if (tool === 2 && !viewer) {
    $('#swatches').innerHTML = finishes
      .map((name, i) =>
        b(
          'coat:' + i,
          name + (i === 3 && !hasGold() && piece.coat !== 3 ? ' ✧' : ''),
          piece.coat === i ? 'on' : '',
        ),
      )
      .join('')
    return
  }
  $('#swatches').innerHTML =
    tool === 3 && !viewer
      ? paints
          .map(
            ([n, c], i) =>
              `<button title="${n}" aria-label="${n}" class="${i === color ? 'on' : ''}" data-a="color:${i}" style="background:${c}">${i ? '' : '×'}</button>`,
          )
          .join('')
      : ''
}
function hud() {
  controlDrive()
  $('#actions').innerHTML =
    b('mute', store.mute ? '开启声音' : '静音', '', store.mute ? 'mute' : 'sound', 'icon') +
    b('help', '玩法', '', 'help', 'icon') +
    b('gallery', '作品集', '', 'gallery', 'desk') +
    b('share', '分享', 'share', 'share', 'desk')
  $('#status').innerHTML =
    `<button data-a="plans" aria-label="选择委托">${plan.id >= 0 ? '<span>' + num(plan.id) + ' / 24</span><i></i>' : ''}<b>${viewer ? '木器展厅' : plan.name}</b><svg viewBox="0 0 24 24"><path d="M4 9l8 8 8-8"/></svg></button>`
  $('#brief').innerHTML =
    `<div class="goal"><div id="sil">${svgForm(plan.target ? plan : piece)}</div><div><strong>${viewer ? '珍藏木器' : plan.target ? '器型委托' : '自由创作'}</strong><small>${woods[piece.wood][0]} · ${rooms[piece.room]}</small></div></div><div class="metrics">${[plan.target ? '塑形' : '去料', '磨光'].map((t) => '<div class="track"><span>' + t + '</span><i><em></em></i><b></b></div>').join('')}</div><div id="bands">${plan.rings.map(([t, k]) => '<button data-a="color:' + k + '" title="' + paints[k][0] + '"><i style="background:' + paints[k][1] + '"></i><span></span></button>').join('')}</div><button id="finish" data-a="${viewer ? 'challenge' : 'finish'}">${viewer ? '挑战同款' : plan.target ? '交付作品' : '收藏作品'}</button>`
  $('#tools').hidden = viewer
  $('#room').innerHTML =
    b('view', '复位视角', '', 'view', 'icon') +
    (viewer
      ? b('resume', '回工坊')
      : plan.target
        ? b('free', '自由创作', '', 'free')
        : b('hollow', piece.open ? '合口' : '开口') +
          b('free', '换木料', '', 'free', 'desk') +
          b('plans', '委托', '', 'plans', 'icon'))
  $('#edit').innerHTML = viewer
    ? b('remix', '接着做', '', 'free')
    : b('undo', '撤销', '', 'undo', 'desk') +
      b('reset', '重来', '', 'reset', 'desk') +
      (plan.target ? b('guard', guard ? '护线开' : '护线关', '', 'guard') : '')
  $('#peek').innerHTML = '<span></span>'
  palette()
  paintUI()
}
function start(p, part = blank(p), opts = {}) {
  if (pop.open) pop.close()
  plan = p
  piece = part
  piece.coat ??= 0
  viewer = !!opts.view
  guard = opts.guard ?? !!plan.target
  tool = opts.tool ?? 0
  color = opts.color ?? (plan.rings[0]?.[1] || 1)
  drag = null
  sound.stop()
  history = []
  score = stats(piece, plan)
  changed = false
  s.hide()
  s.set(piece)
  if (viewer) s.elev = 0.28
  s.arrange()
  hud()
  save()
}
function resume() {
  const a = store.active
  if (location.hash) window.history.replaceState(null, '', location.pathname + location.search)
  if (a && a.piece?.radius?.length === N && a.plan) start(a.plan, a.piece, a)
  else start(plans[0])
}
function show(code) {
  const p = decode(code)
  if (!p) {
    resume()
    notice('作品链接不完整，已返回工坊')
    return
  }

  start(free(p.wood, p.room, p.height), p, { view: true })
}
const route = () => (location.hash.startsWith('#g=') ? show(location.hash.slice(3)) : resume())
function refresh() {
  score = stats(piece, plan)
  s.spindle.update(piece)
  paintUI()
  changed = false
}
function aim(c) {
  const t = clamp(c.t),
    r = piece.radius[Math.round(t * (N - 1))]
  s.tool(tool, t, isBlade(tool) ? Math.max(c.depth, r) : r, c.side, color)
}
function stamp(c, force) {
  force *= s.drive
  const old = drag.last,
    steps = Math.max(1, Math.ceil(Math.abs(c.t - old.t) * 85))
  let change = 0
  for (let i = 1; i <= steps; i++) {
    const t = old.t + ((c.t - old.t) * i) / steps,
      d = old.depth + ((c.depth - old.depth) * i) / steps
    if (t >= -0.032 && t <= 1.032 && d < R + 0.3)
      change += carve(piece, plan, tool, clamp(t), d, color, guard, force)
  }
  drag.last = c
  drag.change += change
  if (change > 0) {
    changed = true
    if (
      isBlade(tool) &&
      Math.random() < 0.28 &&
      navigator.vibrate &&
      matchMedia('(pointer:coarse)').matches &&
      performance.now() - (drag.vibe || 0) > 100
    ) {
      drag.vibe = performance.now()
      navigator.vibrate(Math.round(5 * resistance[piece.wood]))
    }
    if (isBlade(tool)) s.load = Math.max(s.load, clamp(change * 0.43 * resistance[piece.wood]))
    if (tool === 3 && !drag.paintTick) {
      sound.play(2)
      drag.paintTick = true
    }
    if (tool !== 3) {
      const t = clamp(c.t),
        r = piece.radius[Math.round(t * (N - 1))]
      s.flakes.emit(
        s.place(t, r, c.side, 0.06),
        c.side,
        woods[piece.wood][1],
        clamp(Math.ceil(change * 6), 1, 13),
        tool === 2,
      )
    }
  }
  sound.grind(tool, change, c.depth, resistance[piece.wood], s.speed / 4.4)
  aim(c)
  if (change > 0 && isBlade(tool))
    s.brushes[tool].position.y += Math.random() * 0.016 * resistance[piece.wood]
}
function finishPass(cancel = false) {
  if (!drag) return
  if (drag.before && drag.change) {
    if (cancel) Object.assign(piece, drag.before)
    else {
      history.push(drag.before)
      if (history.length > 50) history.shift()
    }
    refresh()
    save()
    if (!plan.target) $('#sil').innerHTML = svgForm(piece)
  }
  drag = null
  sound.stop()
  s.hide()
  canvas.style.cursor = 'crosshair'
}
const fingers = new Map()
const span = () => {
  const [[a, b], [c, d]] = [...fingers.values()]
  return Math.hypot(c - a, d - b)
}
// Keep a fast drag from suppressing the following tool tap on touch devices.
canvas.addEventListener(
  'touchstart',
  (e) => {
    if (e.cancelable) e.preventDefault()
  },
  { passive: false },
)
canvas.onpointerdown = (e) => {
  if (!s || pop.open || e.button > 2) return
  const id = e.pointerId,
    x = e.clientX,
    y = e.clientY
  canvas.setPointerCapture(id)
  fingers.set(id, [x, y])
  if (fingers.size === 2) {
    finishPass(true)
    drag = { pinch: true, gap: span(), zoom: s.zoom }
    return
  }
  if (fingers.size > 2) return
  sound.start()
  const c = s.contact(x, y)
  if (!viewer && c.t >= -0.094 && c.t <= 1.094 && c.depth < R + 0.3 && e.button === 0 && !e.shiftKey) {
    drag = { id, last: c, before: copy(piece), change: 0 }
    stamp(c, 1.45)
  } else {
    drag = { id, x, y }
    s.hide()
    canvas.style.cursor = 'grabbing'
  }
}
canvas.onpointermove = (e) => {
  const x = e.clientX,
    y = e.clientY
  if (!s) return
  if (fingers.has(e.pointerId)) fingers.set(e.pointerId, [x, y])
  if (drag?.pinch) {
    if (fingers.size === 2) {
      s.zoom = clamp((drag.zoom * span()) / Math.max(1, drag.gap), 0.76, 1.4)
      s.arrange()
      paintUI()
    }
    return
  }
  if (drag && drag.id !== e.pointerId) return
  const c = s.contact(x, y)
  if (drag?.before) stamp(c, 1.12)
  else if (drag) {
    s.yaw -= (x - drag.x) * 0.008
    s.elev = clamp(s.elev + (y - drag.y) * 0.004, 0.035, 0.57)
    drag.x = x
    drag.y = y
    s.arrange()
    paintUI()
  } else if (!viewer && c.depth <= R + 0.17 && c.t >= 0 && c.t <= 1 && e.pointerType === 'mouse') aim(c)
  else s.hide()
}
canvas.oncontextmenu = (e) => e.preventDefault()
canvas.onpointerleave = () => {
  if (!drag) s.hide()
}
canvas.onpointerup =
  canvas.onpointercancel =
  canvas.onlostpointercapture =
    (e) => {
      if (fingers.delete(e.pointerId) && (drag?.id === e.pointerId || drag?.pinch))
        finishPass(e.type === 'pointercancel')
    }
canvas.onwheel = (e) => {
  if (!s) return
  e.preventDefault()
  s.zoom = clamp(s.zoom * Math.exp(-e.deltaY * 0.00086), 0.76, 1.4)
  s.arrange()
  s.hide()
  paintUI()
}
window.addEventListener('blur', () => {
  finishPass()
  fingers.clear()
})
window.addEventListener('resize', () => {
  if (!s) return
  s.resize()
  s.arrange()
  paintUI()
})

const row = (content) => '<div class="row">' + content + '</div>'
const dialog = (title, content) => {
  pop.innerHTML = b('close', '×', 'x') + '<h2>' + title + '</h2>' + content
  if (!pop.open) pop.showModal()
  pop.scrollTop = 0
}
const stars = (n) => (n >= 98 ? '★★★' : n >= 93 ? '★★' : n > 0 ? '★' : '')
const tabs = (r, prefix) => row(rooms.map((v, i) => b(prefix + ':' + i, v, r === i ? 'on' : '')).join(''))
function tasks(room) {
  dialog(
    '选一件来做',
    tabs(room, 'tab') +
      '<div class="grid">' +
      plans
        .slice(room * 8, room * 8 + 8)
        .map(
          (p) =>
            `<button data-a="plan:${p.id}" class="${plan.id === p.id ? 'on' : ''}">${svgForm(p)}${p.name}<small>${num(p.id)} · ${(stars(store.levels[p.id]) || woods[p.wood][0]) + (store.marks[p.id] ? ' ✦' : '')}</small></button>`,
        )
        .join('') +
      '</div>' +
      row(b('free', '自由创作') + b('gallery', '作品集')),
  )
}
let w = 0,
  r = 0,
  l = 1,
  custom = ''
const heights = [2.52, 3.48, 4.08]
function choose() {
  dialog(
    '选一块木料',
    '<div class="choices">' +
      woods
        .map(
          ([v, c, d], i) =>
            `<button data-a="wood:${i}" class="${i === w ? 'on' : ''}"><i class="round" style="background:linear-gradient(120deg,${c},${d})"></i>${v}</button>`,
        )
        .join('') +
      '</div>' +
      tabs(r, 'room') +
      row(['矮坯', '中坯', '高坯'].map((v, i) => b('height:' + i, v, i === l ? 'on' : '')).join('')) +
      '<input id="pieceName" type="text" maxlength="8" autocomplete="off" aria-label="作品名" placeholder="为作品起个名字（选填）" value="' +
      safeName(custom) +
      '">' +
      row(b('create', '开始车木', 'primary') + b('plans', '看委托')),
  )
}
function stash(p, label) {
  const code = encode(p)
  if (store.dropped === code) delete store.dropped
  store.gallery = [
    { code, name: safeName(label.name) },
    ...store.gallery.filter((v) => v.code !== code),
  ].slice(0, 32)
}
function collect() {
  stash(piece, plan)
  save()
}
function gallery(edit = false) {
  const n = store.gallery.length
  dialog(
    '作品集',
    '<p>委托完成 ' +
      store.levels.filter(Boolean).length +
      ' / 24 · 徒手印 ' +
      Object.keys(store.marks).length +
      ' 枚<br>' +
      (n ? '本机留存最近 32 件，轻点赏玩' : '交付或收藏后，你的作品会出现在这里') +
      '</p>' +
      (n
        ? '<div class="grid">' +
          store.gallery
            .map(
              ({ code, name }, i) =>
                `<button data-a="${edit ? 'discard' : 'show'}:${i}">${svgForm(decode(code))}${safeName(name)}${edit ? '<small>移除 ×</small>' : ''}</button>`,
            )
            .join('') +
          '</div>'
        : '') +
      row(
        b('free', '自由创作') +
          b('plans', '看委托') +
          (n ? b(edit ? 'gallery' : 'manage', edit ? '完成' : '整理') : ''),
      ),
  )
}
function finish() {
  if (!score.done) return
  s.hide()
  const unlock = plan.id >= 0 && !hasGold()
  if (plan.id >= 0) store.levels[plan.id] = Math.max(score.score, store.levels[plan.id])
  if (manual() && plan.id >= 0) store.marks[plan.id] = true
  collect()
  sound.play(3)
  const all = store.levels.every(Boolean)
  dialog(
    all ? '二十四件，圆满收工' : plan.target ? '交付成功' : '已放进作品集',
    '<div class="reveal"><canvas id="reveal" width="280" height="320"></canvas></div>' +
      (unlock ? '<small class="unlocked">✦ 新工艺解锁 · 在砂纸里试试描金</small>' : '') +
      (manual() ? '<div class="seal">✦ 徒手成器</div>' : '') +
      (plan.target
        ? '<div class="gold">' + stars(score.score) + '</div><b>手艺分 ' + score.score + ' / 100</b>'
        : '') +
      '<p>' +
      woods[piece.wood][0] +
      ' · ' +
      plan.name +
      '<br>磨光 ' +
      pct(score.polish) +
      (plan.target ? '　塑形 ' + pct(score.shape) : '') +
      '</p>' +
      row(
        b('share', '分享') +
          b('close', '再修修') +
          (plan.id >= 0 && plan.id < 23
            ? b('plan:' + (plan.id + 1), '下一件', 'primary')
            : b('plans', '更多委托', 'primary')),
      ),
  )
}
function release() {
  if (location.hash) window.history.replaceState(null, '', location.pathname + location.search)
}
function archive() {
  const old = store.active
  if (old?.piece) {
    const { cut, polish } = stats(old.piece, old.plan)
    if ((cut > 0.006 || polish > 0.01 || old.piece.dye.some(Boolean)) && store.dropped !== encode(old.piece))
      stash(old.piece, old.plan)
  }
  release()
}
let link, image
function share() {
  s.hide()
  s.flakes.mesh.visible = false
  const zoom = s.zoom,
    elev = s.elev
  s.elev = clamp(s.elev, 0.195, 0.32)
  s.zoom =
    (clamp(s.w / s.h, 0.12, 1) * (s.w < s.h ? Math.max(7.42, (3.68 * s.h) / s.w) : 6.64)) /
    (piece.height + 1.88)
  s.arrange()
  s.draw(0)
  link = site + '#g=' + encode(piece)
  const poster = document.createElement('canvas')
  poster.width = 900
  poster.height = 1200
  const g = poster.getContext('2d')
  g.fillStyle = '#fff4db'
  g.fillRect(0, 0, 900, 1200)
  const a = canvas.width,
    h = canvas.height,
    len = Math.min(a, h)
  g.drawImage(canvas, (a - len) / 2, (h - len) / 2, len, len, 0, 0, 900, 900)
  s.zoom = zoom
  s.elev = elev
  s.flakes.mesh.visible = true
  s.arrange()
  s.draw(0)
  g.fillStyle = '#173d32'
  g.font = 'bold 41px serif'
  g.fillText(viewer ? '木旋社 · 工坊纪念' : plan.name, 52, 967, 500)
  g.font = '26px sans-serif'
  g.fillText(woods[piece.wood][0] + '  ·  ' + rooms[piece.room] + '  ·  ' + finishes[piece.coat], 54, 1016)
  g.fillStyle = '#a66b23'
  g.font = 'bold 30px serif'
  if (plan.target && score.done) {
    g.fillText(stars(score.score) + '   手艺分 ' + score.score, 52, 1081)
    if (manual()) {
      g.strokeStyle = '#9d4731'
      g.lineWidth = 3
      g.strokeRect(358, 1044, 177, 48)
      g.fillStyle = '#9d4731'
      g.font = 'bold 26px serif'
      g.fillText('✦ 徒手成器', 376, 1077)
    }
  } else
    g.fillText(
      '磨光 ' + pct(score.polish) + '    ·    ' + (viewer ? '木器展厅' : plan.target ? '创作中' : '自由创作'),
      52,
      1081,
    )
  g.fillStyle = '#173d32'
  g.font = 'bold 23px serif'
  g.fillText('木旋社   G R A I N S P I N', 55, 1140)
  g.font = '22px sans-serif'
  g.fillText('扫一扫，挑战同款 →', 378, 1140)
  const q = qr(link, { border: 4, ecc: 'M' }),
    k = Math.floor(288 / q.size),
    x = 737 - Math.floor((k * q.size) / 2),
    y = 1050 - Math.floor((k * q.size) / 2)
  g.fillStyle = '#fff'
  g.fillRect(x, y, k * q.size, k * q.size)
  g.fillStyle = '#163931'
  q.data.forEach((row, j) =>
    row.forEach((v, i) => {
      if (v) g.fillRect(x + i * k, y + j * k, k, k)
    }),
  )
  image = poster.toDataURL()
  dialog(
    '送出你的木器',
    '<img class="poster" alt="扫码赏玩这件作品" src="' +
      image +
      '">' +
      row(
        b('copy', '复制链接', 'primary') +
          b('download', '保存海报') +
          (navigator.share ? b('native', '系统分享') : ''),
      ),
  )
}
function selectTool(i) {
  tool = i
  if (i === 3 && band() >= 0) color = plan.rings[band()][1]
  palette()
  paintUI()
  save()
}
document.addEventListener('click', async (e) => {
  if (!s) return
  const q = e.target.closest('[data-a]')
  if (!q || q.disabled) return
  finishPass()
  sound.start()
  const [a, rest] = q.dataset.a.split(':'),
    n = Number(rest)
  if (!['mute', 'finish'].includes(a)) sound.play(0)
  if ($('#pieceName')) custom = safeName($('#pieceName').value)
  switch (a) {
    case 'drive':
      store.gear = (store.gear + 1) % 3
      controlDrive()
      notice(['慢转，适合刻槽和收口', '标准转速', '快转，适合开坯和磨光'][store.gear])
      save()
      break
    case 'coat':
      if (n === 3 && !hasGold() && piece.coat !== 3) {
        notice('完成一件委托，解锁描金')
        break
      }
      if (n !== piece.coat) {
        history.push(copy(piece))
        piece.coat = n
        refresh()
        palette()
        save()
      }
      notice(['木蜡油 · 温润显纹', '哑光 · 柔和散光', '清漆 · 透亮镜面', '描金 · 上下磨出金线'][n])
      break
    case 'height':
      l = n
      choose()
      break
    case 'manage':
      gallery(true)
      break
    case 'discard':
      dialog(
        '从作品集中移除？',
        '<p>只移除这件作品，会保留委托成绩和当前木坯。</p>' +
          row(b('manage', '取消') + b('remove:' + n, '确定移除', 'primary')),
      )
      break
    case 'remove':
      if (store.active?.piece && encode(store.active.piece) === store.gallery[n].code)
        store.dropped = store.gallery[n].code
      store.gallery.splice(n, 1)
      save()
      gallery(false)
      break
    case 'close':
      pop.close()
      break
    case 'mute':
      store.mute = !store.mute
      sound.mute(store.mute)
      hud()
      save()
      break
    case 'help':
      dialog(
        '车木小笺',
        '<p>按住木身，上下拖动刨走木料。越往中间，进刀越深。圆口刀适合细节，平口刀一推就是一大片。V 形刀可定点刻出细槽。护线开着时，削到虚线会自动停。点转速切换慢转、标准和快转。</p><p>塑形满 86% 后，用砂纸擦到 72% 的光泽。有彩色刻线的器物，点相应色标，再点刻线内侧。选原木色可以擦掉涂料。用砂纸时可选择木蜡油、哑光或清漆，完成首件委托会解锁描金。</p><p>拖空白转动视角，滚轮或双指缩放。数字键 1–5 换工具，Z 撤销。手艺分达到 93 得两星，98 得三星。全程关闭护线塑形，还能赢得「徒手成器」印章。</p>' +
          row(b('close', '去试试', 'primary') + b('plans', '看委托')),
      )
      break
    case 'plans':
      tasks(piece.room)
      break
    case 'plan':
      archive()
      start(plans[n])
      break
    case 'tab':
      tasks(n)
      break
    case 'free':
      custom = ''
      l = 1
      w = piece.wood
      r = piece.room
      choose()
      break
    case 'room':
      r = n
      choose()
      break
    case 'wood':
      w = n
      choose()
      break
    case 'create':
      archive()
      start({ ...free(w, r, heights[l]), name: custom || '自由车木' })
      break
    case 'tool':
      selectTool(n)
      break
    case 'color':
      color = n
      tool = 3
      palette()
      paintUI()
      save()
      notice(paints[n][0])
      break
    case 'hollow':
      history.push(copy(piece))
      piece.open = !piece.open
      refresh()
      hud()
      save()
      notice(piece.open ? '车薄口沿或磨光顶部，看看内壁' : '已换成实心木器')
      break
    case 'guard':
      guard = !guard
      hud()
      save()
      notice(
        guard
          ? '刀口会停在虚线处'
          : piece.assisted
            ? '已使用护线，点重来可挑战徒手印'
            : '手动进刀，完成可得徒手印',
      )
      break
    case 'undo':
      if (history.length) {
        Object.assign(piece, history.pop())
        refresh()
        hud()
        save()
      }
      break
    case 'reset':
      history.push(copy(piece))
      Object.assign(piece, blank(plan))
      refresh()
      selectTool(0)
      notice('换好了木坯，可以撤销')
      break
    case 'view':
      s.zoom = 1
      s.yaw = 0
      s.elev = 0.132
      s.arrange()
      paintUI()
      break
    case 'finish':
      finish()
      break
    case 'gallery':
      gallery()
      break
    case 'show':
      show(store.gallery[n].code)
      break
    case 'resume':
      resume()
      break
    case 'remix':
      archive()
      start(free(piece.wood, piece.room, piece.height), copy(piece))
      break
    case 'challenge':
      archive()
      start({
        ...free(piece.wood, piece.room, piece.height),
        id: -2,
        rings: accents(piece),
        open: piece.open,
        coat: piece.coat,
        target: piece.radius.slice(),
        name: '复刻挑战',
      })
      break
    case 'share':
      share()
      break
    case 'copy':
      try {
        await navigator.clipboard.writeText(link)
        q.textContent = '已复制'
      } catch {
        if (!pop.querySelector('input'))
          pop.insertAdjacentHTML('beforeend', '<p>长按复制作品链接</p><input readonly value="' + link + '">')
        pop.querySelector('input').select()
      }
      break
    case 'download':
      {
        const a = document.createElement('a')
        a.download = 'Grainspin.png'
        a.href = image
        a.click()
      }
      break
    case 'native':
      navigator.share({ title: '木旋社', text: '试试看，能车出我这件木器吗？', url: link }).catch(() => {})
      break
  }
})
addEventListener('keydown', (e) => {
  if (!s || pop.open || viewer || e.altKey || e.metaKey || e.ctrlKey) return
  if (/^[1-5]$/.test(e.key)) $('#tools').children[Number(e.key) - 1].click()
  if (e.key.toLowerCase() === 'z') $('[data-a=undo]').click()
})
let last = performance.now()
function tick(now) {
  requestAnimationFrame(tick)
  const dt = clamp((now - last) * 0.001, 0, 0.092)
  if (pop.open && !document.hidden && $('#reveal')) {
    if (dt < 0.032) return
    s.flakes.mesh.visible = false
    s.draw(dt, true)
    s.flakes.mesh.visible = true
    const a = canvas.width,
      h = canvas.height
    const size = Math.min(h, ((Math.abs(s.map(1)[1] - s.map(0)[1]) + s.h * 0.16) * h) / s.h, (a * 320) / 280)
    let cropW = (size * 280) / 320
    const el = $('#reveal'),
      g = el.getContext('2d')
    g.drawImage(
      canvas,
      (a - cropW) / 2,
      Math.max(0, (s.map(0.5)[1] * h) / s.h - size / 2),
      cropW,
      size,
      0,
      0,
      280,
      320,
    )
    last = now
    return
  }
  if (document.hidden || pop.open) {
    last = now
    return
  }
  if (dt < 0.014) return
  last = now
  if (drag?.before) stamp(drag.last, dt * 82)
  if (changed) refresh()
  s.draw(dt, viewer || (!!drag && !drag.before))
  $('#wait').hidden = true
}
function init() {
  try {
    toolBar()
    s = new Studio(canvas)
    route()
    addEventListener('hashchange', route)
    requestAnimationFrame(tick)
  } catch (err) {
    console.error(err)
    $('#wait b').textContent = '请开启硬件加速，使用支持 WebGL 2 的浏览器重试'
  }
}
setTimeout(init, 180)
