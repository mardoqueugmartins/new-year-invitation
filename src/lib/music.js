// Trilha de Ano Novo. Se existir /musica/reveillon.mp3 em public/, toca o arquivo em loop.
// Senão, sintetiza uma caixinha de música com canções de domínio público via Web Audio.
// Navegadores (desktop e mobile) só liberam áudio após um toque/clique: chame start() dentro do evento.

const NOTE = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 }
const midiOf = (n) => {
  const [, name, oct] = n.match(/^([A-G]#?)(\d)$/)
  return 12 * (Number(oct) + 1) + NOTE[name]
}
const freq = (midi) => 440 * 2 ** ((midi - 69) / 12)

// "NOTA:batidas" separados por espaço; "R" = pausa. "|" é só para leitura.
const parse = (s) =>
  s
    .replace(/\|/g, ' ')
    .trim()
    .split(/\s+/)
    .map((t) => {
      const [n, d] = t.split(':')
      return { midi: n === 'R' ? null : midiOf(n) + 12, beats: Number(d) }
    })

const SONGS = [
  {
    // Canção tradicional escocesa cantada na virada do ano no mundo todo (domínio público).
    name: 'Auld Lang Syne',
    bpm: 84,
    bells: true,
    notes: parse(`
      C4:1 | F4:1.5 F4:0.5 F4:1 A4:1 | G4:1.5 F4:0.5 G4:1 A4:1 | F4:1.5 F4:0.5 A4:1 C5:1 | D5:3 D5:1 |
      C5:1.5 A4:0.5 A4:1 F4:1 | G4:1.5 F4:0.5 G4:1 A4:1 | F4:1.5 D4:0.5 D4:1 C4:1 | F4:3 D5:1 |
      C5:1.5 A4:0.5 A4:1 F4:1 | G4:1.5 F4:0.5 G4:1 D5:1 | C5:1.5 A4:0.5 A4:1 C5:1 | D5:3 F5:1 |
      C5:1.5 A4:0.5 A4:1 F4:1 | G4:1.5 F4:0.5 G4:1 A4:1 | F4:1.5 D4:0.5 D4:1 C4:1 | F4:3 | R:2`),
  },
  {
    // Beethoven, 9ª Sinfonia (domínio público): alegria para começar o ano.
    name: 'Ode à Alegria',
    bpm: 112,
    notes: parse(`
      E4:1 E4:1 F4:1 G4:1 | G4:1 F4:1 E4:1 D4:1 | C4:1 C4:1 D4:1 E4:1 | E4:1.5 D4:0.5 D4:2 |
      E4:1 E4:1 F4:1 G4:1 | G4:1 F4:1 E4:1 D4:1 | C4:1 C4:1 D4:1 E4:1 | D4:1.5 C4:0.5 C4:2 |
      D4:1 D4:1 E4:1 C4:1 | D4:1 E4:0.5 F4:0.5 E4:1 C4:1 | D4:1 E4:0.5 F4:0.5 E4:1 D4:1 | C4:1 D4:1 G3:2 |
      E4:1 E4:1 F4:1 G4:1 | G4:1 F4:1 E4:1 D4:1 | C4:1 C4:1 D4:1 E4:1 | D4:1.5 C4:0.5 C4:2 | R:2`),
  },
]

class MusicBox {
  constructor() {
    this.ctx = null
    this.audio = null
    this.ready = null
    this.playing = false
    this.timer = null
  }

  // Verifica de antemão se há arquivo de música, para que start() rode síncrono dentro do toque
  // (iOS bloqueia play() feito depois de um await).
  prepare() {
    if (!this.ready) this.ready = this.#loadFile().then((a) => (this.audio = a))
    if (!this.visibilityBound) {
      this.visibilityBound = true
      document.addEventListener('visibilitychange', () => {
        if (!this.playing) return
        if (document.hidden) {
          this.audio?.pause()
          this.ctx?.suspend()
        } else if (this.audio) this.audio.play().catch(() => {})
        else this.ctx?.resume()
      })
    }
    return this.ready
  }

  start() {
    if (this.playing) return
    this.playing = true
    // iOS: toca mesmo com a chave de silencioso ligada (Safari 16.4+).
    try {
      if (navigator.audioSession) navigator.audioSession.type = 'playback'
    } catch {}

    if (this.audio) {
      this.audio.volume = 0.55
      this.audio.play().catch(() => this.#startSynth())
      return
    }
    this.#startSynth()
  }

  stop() {
    this.playing = false
    if (this.audio) this.audio.pause()
    clearInterval(this.timer)
    this.timer = null
    if (this.ctx) {
      const t = this.ctx.currentTime
      this.master.gain.cancelScheduledValues(t)
      this.master.gain.setTargetAtTime(0, t, 0.15)
      setTimeout(() => !this.playing && this.ctx?.suspend(), 600)
    }
  }

  async #loadFile() {
    for (const src of ['/musica/reveillon.mp3', '/musica/reveillon.ogg']) {
      try {
        const r = await fetch(src, { method: 'HEAD' })
        if (r.ok && (r.headers.get('content-type') || '').startsWith('audio')) {
          const a = new Audio(src)
          a.loop = true
          a.preload = 'auto'
          return a
        }
      } catch {}
    }
    return false
  }

  #setup() {
    const AC = window.AudioContext || window.webkitAudioContext
    const ctx = new AC()
    this.ctx = ctx
    this.master = ctx.createGain()
    this.master.gain.value = 0
    this.master.connect(ctx.destination)

    // Reverb simples: resposta ao impulso feita de ruído com decaimento.
    const len = ctx.sampleRate * 2.4
    const ir = ctx.createBuffer(2, len, ctx.sampleRate)
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch)
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3
    }
    const verb = ctx.createConvolver()
    verb.buffer = ir
    const wet = ctx.createGain()
    wet.gain.value = 0.35
    verb.connect(wet).connect(this.master)
    this.bus = ctx.createGain()
    this.bus.connect(this.master)
    this.bus.connect(verb)

    const noise = ctx.createBuffer(1, ctx.sampleRate * 0.3, ctx.sampleRate)
    const nd = noise.getChannelData(0)
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1
    this.noise = noise

    this.song = 0
    this.idx = 0
    this.nextTime = 0
  }

  #startSynth() {
    if (!this.ctx) this.#setup()
    const ctx = this.ctx
    ctx.resume()
    const t = ctx.currentTime
    this.master.gain.cancelScheduledValues(t)
    this.master.gain.setValueAtTime(this.master.gain.value, t)
    this.master.gain.linearRampToValueAtTime(0.5, t + 1.2)
    this.nextTime = Math.max(this.nextTime, t + 0.1)
    clearInterval(this.timer)
    this.timer = setInterval(() => this.#schedule(), 50)
  }

  #schedule() {
    const ctx = this.ctx
    while (this.nextTime < ctx.currentTime + 0.3) {
      const song = SONGS[this.song]
      const beat = 60 / song.bpm
      const n = song.notes[this.idx]
      if (n.midi !== null) this.#bell(n.midi, this.nextTime, Math.min(n.beats * beat * 2.2, 2.6))
      if (song.bells) {
        for (let b = 0; b < n.beats; b += 0.5) this.#jingle(this.nextTime + b * beat, b % 1 === 0 ? 0.05 : 0.03)
      }
      this.nextTime += n.beats * beat
      this.idx++
      if (this.idx >= song.notes.length) {
        this.idx = 0
        this.song = (this.song + 1) % SONGS.length
      }
    }
  }

  // Timbre de sino/caixinha de música: fundamental + parciais inarmônicos com decaimento rápido.
  #bell(midi, time, dur) {
    const ctx = this.ctx
    const f = freq(midi)
    const partials = [
      [1, 0.5],
      [2, 0.18],
      [3.01, 0.08],
      [4.2, 0.04],
    ]
    for (const [mult, amp] of partials) {
      const osc = ctx.createOscillator()
      const g = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.value = f * mult
      g.gain.setValueAtTime(0, time)
      g.gain.linearRampToValueAtTime(amp * 0.35, time + 0.006)
      g.gain.exponentialRampToValueAtTime(0.0001, time + dur / mult ** 0.5)
      osc.connect(g).connect(this.bus)
      osc.start(time)
      osc.stop(time + dur + 0.1)
    }
  }

  #jingle(time, amp) {
    const ctx = this.ctx
    const src = ctx.createBufferSource()
    src.buffer = this.noise
    const hp = ctx.createBiquadFilter()
    hp.type = 'highpass'
    hp.frequency.value = 7000
    const g = ctx.createGain()
    g.gain.setValueAtTime(amp, time)
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.18)
    src.connect(hp).connect(g).connect(this.bus)
    src.start(time)
    src.stop(time + 0.25)
  }
}

export const music = new MusicBox()
