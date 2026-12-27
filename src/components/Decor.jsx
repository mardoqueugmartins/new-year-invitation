import { useEffect, useState } from 'react'
import { music } from '../lib/music.js'

export function MusicToggle({ visible }) {
  const [on, setOn] = useState(music.playing)

  useEffect(() => {
    setOn(music.playing)
  }, [visible])

  if (!visible) return null
  const toggle = () => {
    if (music.playing) music.stop()
    else music.start()
    setOn(music.playing)
  }
  return (
    <button className="music-toggle" onClick={toggle} aria-label={on ? 'Pausar música' : 'Tocar música'}>
      <span className={on ? 'eq on' : 'eq'} aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      {on ? 'Música' : 'Sem som'}
    </button>
  )
}

// Progresso discreto: um fio com um ponto por etapa.
export function Progress({ step, total }) {
  return (
    <div className="progress" role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={step}>
      <ol className="steps" aria-hidden="true">
        {Array.from({ length: total }, (_, i) => (
          <li key={i} className={i + 1 < step ? 'done' : i + 1 === step ? 'now' : ''} />
        ))}
      </ol>
      <span className="progress-label">
        {step} de {total}
      </span>
    </div>
  )
}
