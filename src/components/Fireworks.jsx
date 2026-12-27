import { useEffect, useRef } from 'react'

// Céu de Réveillon em canvas: brilhos dourados piscando e fogos dourados estourando de vez em quando.
// Leve no celular e, com "reduzir movimento" ligado, mostra só as estrelas paradas piscando devagar.
// Tons de dourado que aparecem bem sobre o fundo claro.
const COLORS = ['#c9a35a', '#b8892f', '#d9b25e', '#a67c2e', '#e0bf6e', '#8a6a24']

export default function Fireworks() {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let stars = []
    let rockets = []
    let sparks = []
    let w = 0
    let h = 0
    let raf = 0
    let last = performance.now()
    let nextLaunch = 600

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const count = Math.round(Math.min((w * h) / 9000, 120))
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.1 + 0.3,
        phase: Math.random() * Math.PI * 2,
        speed: 0.6 + Math.random() * 1.4,
      }))
    }

    const launch = () => {
      const x = w * (0.15 + Math.random() * 0.7)
      rockets.push({
        x,
        y: h + 10,
        vx: (Math.random() - 0.5) * 40,
        vy: -(h * 0.75 + Math.random() * h * 0.35),
        targetY: h * (0.12 + Math.random() * 0.3),
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
      })
    }

    const burst = (x, y, color) => {
      const n = 70 + Math.floor(Math.random() * 40)
      const power = Math.min(w, 520) * (0.32 + Math.random() * 0.22)
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + Math.random() * 0.2
        const v = power * (0.55 + Math.random() * 0.45)
        sparks.push({
          x,
          y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v,
          life: 1,
          decay: 0.38 + Math.random() * 0.3,
          color: Math.random() < 0.25 ? '#e8cf8f' : color,
        })
      }
    }

    const tick = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      const t = now / 1000
      ctx.clearRect(0, 0, w, h)

      // Estrelas
      for (const s of stars) {
        ctx.globalAlpha = 0.15 + 0.35 * (0.5 + 0.5 * Math.sin(t * s.speed * (reduced ? 0.4 : 1) + s.phase))
        ctx.fillStyle = '#c9a35a'
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
        ctx.fill()
      }

      if (!reduced) {
        nextLaunch -= dt * 1000
        if (nextLaunch <= 0 && rockets.length < 4) {
          launch()
          nextLaunch = 900 + Math.random() * 1500
        }

        // Foguetes subindo
        ctx.globalAlpha = 0.8
        rockets = rockets.filter((r) => {
          r.x += r.vx * dt
          r.y += r.vy * dt
          r.vy += 260 * dt
          ctx.fillStyle = r.color
          ctx.beginPath()
          ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2)
          ctx.fill()
          if (r.y <= r.targetY || r.vy >= 0) {
            burst(r.x, r.y, r.color)
            return false
          }
          return true
        })

        // Faíscas
        sparks = sparks.filter((p) => {
          p.vx *= 1 - 1.6 * dt
          p.vy = p.vy * (1 - 1.6 * dt) + 60 * dt
          p.x += p.vx * dt
          p.y += p.vy * dt
          p.life -= p.decay * dt
          if (p.life <= 0) return false
          ctx.globalAlpha = Math.min(1, Math.max(0, p.life) * 1.15)
          ctx.fillStyle = p.color
          ctx.beginPath()
          ctx.arc(p.x, p.y, 2.2 * p.life + 0.6, 0, Math.PI * 2)
          ctx.fill()
          return true
        })
      }
      ctx.globalAlpha = 1
      raf = requestAnimationFrame(tick)
    }

    resize()
    window.addEventListener('resize', resize)
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return <canvas ref={ref} className="sky" aria-hidden="true" />
}
