// Enfeites de Réveillon em traço fino passando devagar pelo fundo azul-noite.
const ICONS = {
  star: <path d="M32 6l7.6 16.4 17.9 2-13.3 12.2 3.7 17.6L32 45.4 16.1 54.2l3.7-17.6L6.5 24.4l17.9-2z" />,
  glasses: (
    <>
      <path d="M14 10h14l-1 14a6 6 0 01-12 0zM15 24v20M10 46h11M50 10H36l1 14a6 6 0 0012 0zM49 24v20M43 46h11" />
      <path d="M32 4v4M24 6l2 3M40 6l-2 3" />
    </>
  ),
  clock: (
    <>
      <circle cx="32" cy="34" r="22" />
      <path d="M32 18v16l9 6M26 8h12M32 8v4" />
    </>
  ),
  burst: (
    <path d="M32 6v12M32 46v12M6 32h12M46 32h12M13.6 13.6l8.5 8.5M41.9 41.9l8.5 8.5M13.6 50.4l8.5-8.5M41.9 22.1l8.5-8.5" />
  ),
  sparkle: <path d="M32 8c2 14 6 18 20 24-14 6-18 10-20 24-2-14-6-18-20-24 14-6 18-10 20-24z" />,
  bottle: (
    <>
      <path d="M27 6h10v10c0 4 7 6 7 16v24H20V32c0-10 7-12 7-16z" />
      <path d="M20 38h24M27 10h10" />
    </>
  ),
  moon: <path d="M40 8a24 24 0 1016 40A20 20 0 0140 8z" />,
  confetti: <path d="M10 14l6 4M48 10l-4 6M22 48l6-2M54 40l-6 2M34 24l2 8M14 34h6M40 52l2-6" />,
}

// Posições fixas (sem aleatoriedade) para o desenho ser estável entre renderizações.
const ITEMS = [
  ['star', 8, 0, 42],
  ['glasses', 22, -18, 56],
  ['clock', 38, -6, 48],
  ['sparkle', 55, -30, 60],
  ['bottle', 70, -12, 50],
  ['burst', 84, -40, 46],
  ['moon', 15, -48, 58],
  ['confetti', 46, -24, 52],
  ['sparkle', 62, -52, 54],
  ['star', 92, -20, 44],
  ['clock', 30, -60, 62],
  ['glasses', 78, -66, 58],
]

export default function Drift() {
  return (
    <div className="drift" aria-hidden="true">
      {ITEMS.map(([icon, top, delay, duration], i) => (
        <svg
          key={i}
          viewBox="0 0 64 64"
          style={{ top: `${top}%`, animationDelay: `${delay}s`, animationDuration: `${duration}s` }}
        >
          {ICONS[icon]}
        </svg>
      ))}
    </div>
  )
}
