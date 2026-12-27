export class Motor {
  constructor() {
    this.enabled = true
    this.last = 0
    this.prev = 0
  }
  start() {
    if (!this.enabled) return
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {})
      return
    }
    const A = window.AudioContext || window.webkitAudioContext
    if (!A) return
    try {
      let c = (this.ctx = new A()),
        bus = (this.bus = c.createGain()),
        n = c.createBuffer(1, c.sampleRate * 1.3, c.sampleRate)
      bus.gain.value = 0.52
      bus.connect(c.destination)
      let a = n.getChannelData(0)
      for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1
      const noise = c.createBufferSource()
      noise.buffer = n
      noise.loop = true
      const f = (this.f = c.createBiquadFilter())
      f.type = 'bandpass'
      f.Q.value = 0.56
      const g = (this.g = c.createGain())
      g.gain.value = 0
      noise.connect(f)
      f.connect(g)
      g.connect(bus)
      noise.start()
      const rotor = (this.rotor = c.createOscillator())
      rotor.frequency.value = 81
      rotor.type = 'triangle'
      const t = (this.t = c.createGain())
      t.gain.value = 0
      rotor.connect(t)
      t.connect(bus)
      rotor.start()
    } catch {
      this.ctx = null
    }
  }
  play(type = 0) {
    if (!this.enabled || !this.ctx) return
    const c = this.ctx,
      t = c.currentTime
    if (t - this.last < 0.052) return
    this.last = t
    const o = c.createOscillator(),
      g = c.createGain()
    o.type = 'sine'
    o.frequency.value = [445, 255, 810, 560][type] + Math.random() * 51
    o.frequency.exponentialRampToValueAtTime([181, 86, 391, 890][type], t + 0.091)
    g.gain.value = 0.115
    g.gain.exponentialRampToValueAtTime(0.0001, t + (type === 3 ? 0.35 : 0.133))
    o.connect(g)
    g.connect(this.bus)
    o.start()
    o.stop(t + 0.39)
  }
  grind(i, change, depth = 0, resistance = 1, speed = 1) {
    if (!this.ctx || !this.enabled) return
    let t = this.ctx.currentTime
    this.rotor.frequency.setTargetAtTime(41 + 40 * speed, t, 0.034)
    let amp = change > 0 ? (i === 2 ? 0.093 : i === 3 ? 0.048 : 0.19 + 0.091 * Math.min(1, change)) : 0.021
    this.f.frequency.setTargetAtTime(
      (i === 2
        ? 3040
        : i === 3
          ? 780
          : (i === 4 ? 1620 : 695 + depth * 840) * resistance * (0.55 + 0.45 * speed)) +
        Math.random() * 178,
      t,
      0.021,
    )
    this.g.gain.setTargetAtTime(amp * (0.68 + Math.random() * 0.32), t, 0.025)
    this.t.gain.setTargetAtTime(amp * (0.22 + 0.04 * resistance), t, 0.038)
    if (change > 0 && i < 2 && Math.random() < 0.093) this.play(1)
  }
  stop() {
    if (this.ctx) for (let m of [this.g, this.t]) m.gain.setTargetAtTime(0, this.ctx.currentTime, 0.038)
  }
  mute(m) {
    this.enabled = !m
    if (m) {
      this.stop()
      if (this.bus) this.bus.gain.value = 0
    } else {
      this.start()
      if (this.bus) this.bus.gain.value = 0.52
    }
  }
}
