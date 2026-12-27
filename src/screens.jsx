import { useEffect, useMemo, useState } from 'react'
import {
  FAMILY,
  EVENT,
  COUPLES,
  STATUS_LABEL,
  summaryRows,
  JUICES,
  SODAS,
  DRINK_SIZE,
} from './data/options.js'
import { downloadList } from './lib/pdf.js'

const coupleName = (id) => COUPLES.find((c) => c.id === id)?.name ?? ''
const optionName = (list, id) => list.find((o) => o.id === id)?.name ?? id
// 9 itens ficam 3×3; o resto em 4 colunas (2 no celular), sem foto sozinha na última linha.
const gridClass = (n) => (n % 4 !== 0 && n % 3 === 0 ? 'options cols-3' : 'options')

// Contagem regressiva até a festa e até a meia-noite da virada. Atualiza a cada segundo.
function useCountdown() {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])
  const party = new Date(EVENT.startsAt).getTime()
  const midnight = new Date(EVENT.midnight).getTime()
  const target = now < party ? party : midnight
  const left = Math.max(0, target - now)
  return {
    phase: now >= midnight ? 'happy' : now >= party ? 'party' : 'before',
    days: Math.floor(left / 86400000),
    hours: Math.floor(left / 3600000) % 24,
    minutes: Math.floor(left / 60000) % 60,
    seconds: Math.floor(left / 1000) % 60,
  }
}

const pad = (n) => String(n).padStart(2, '0')

function Countdown() {
  const c = useCountdown()
  if (c.phase === 'happy') return <p className="countdown-done">Feliz {EVENT.newYear}!</p>
  const units = [
    c.days > 0 && [c.days, c.days === 1 ? 'dia' : 'dias'],
    [pad(c.hours), 'horas'],
    [pad(c.minutes), 'min'],
    [pad(c.seconds), 'seg'],
  ].filter(Boolean)
  return (
    <div className="countdown-box" aria-live="off">
      <span className="countdown-label">{c.phase === 'party' ? 'Faltam para a meia-noite' : 'Faltam para a festa'}</span>
      <div className="countdown-units">
        {units.map(([v, l]) => (
          <span key={l} className="cd-unit">
            <b>{v}</b>
            <small>{l}</small>
          </span>
        ))}
      </div>
    </div>
  )
}

export function Card({ eyebrow, title, children, actions, wide, onBack }) {
  return (
    <section className={wide ? 'card wide' : 'card'}>
      {onBack && (
        <button className="back" onClick={onBack} aria-label="Voltar">
          ←
        </button>
      )}
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      {title && <h2 className="card-title">{title}</h2>}
      <div className="card-body">{children}</div>
      {actions && <div className="actions">{actions}</div>}
    </section>
  )
}

export function Gate({ onOpen }) {
  const [opening, setOpening] = useState(false)
  const open = () => {
    if (opening) return
    setOpening(true)
    onOpen()
  }
  return (
    <div className="gate">
      <p className="gate-kicker">Você recebeu um convite especial</p>
      <button className={opening ? 'envelope opening' : 'envelope'} onClick={open} aria-label="Abrir o convite">
        <span className="env-back" />
        <span className="env-letter">
          <span className="script">Feliz {EVENT.newYear}</span>
        </span>
        <span className="env-front" />
        <span className="env-flap" />
        <span className="env-seal">M&amp;K</span>
      </button>
      <p className="gate-hint">Toque no envelope para abrir</p>
      <p className="gate-sound">Aumente o volume: tem música de Ano Novo</p>
    </div>
  )
}

export function Invite({ onAccept, onDecline }) {
  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(EVENT.mapsQuery)}`
  return (
    <section className="invite">
      <div className="hero" aria-hidden="true">
        <svg className="hero-art" viewBox="0 0 400 400">
          <g className="hero-burst">
            {Array.from({ length: 16 }, (_, i) => (
              <line key={i} x1="200" y1="112" x2="200" y2="58" transform={`rotate(${i * 22.5} 200 140)`} />
            ))}
          </g>
          <g className="hero-sparks">
            <circle cx="96" cy="92" r="3" />
            <circle cx="312" cy="70" r="2.5" />
            <circle cx="70" cy="190" r="2" />
            <circle cx="336" cy="176" r="3" />
          </g>
        </svg>
        <p className="hero-year">
          <span className="script">Feliz</span>
          {EVENT.newYear}
        </p>
      </div>
      <div className="invite-paper">
        <p className="eyebrow">Réveillon {EVENT.newYear}</p>
        <h1 className="invite-family">
          <span className="script">Família</span>
          {FAMILY}
        </h1>
        <p className="invite-text">
          Este ano a nossa ceia vai ser diferente: um <strong>churrasco sem churrasqueira</strong>! Cada casal traz a
          sua parte prontinha para a gente começar o ano juntos, com a mesa cheia.
        </p>
        <div className="how">
          <p className="how-title">Como funciona: cada casal escolhe</p>
          <ul>
            <li>1 carne</li>
            <li>1 acompanhamento</li>
            <li>1 sobremesa</li>
            <li>1 bebida (suco ou refrigerante de 2 litros)</li>
          </ul>
          <p className="how-note">Carne e acompanhamento devem servir 10 pessoas, durante 2 dias.</p>
          <p className="how-note">Carne, acompanhamento e sobremesa: escolheu primeiro, garantiu!</p>
        </div>
        <blockquote className="verse">
          “Eis que faço novas todas as coisas.”
          <cite>Apocalipse 21:5</cite>
        </blockquote>
        <div className="info-row">
          <div className="info">
            <div>
              <strong>Churrasco de Ano Novo</strong>
              <span>
                {EVENT.date}, às {EVENT.time}
              </span>
            </div>
          </div>
          <a className="info" href={maps} target="_blank" rel="noreferrer">
            <div>
              <strong>Nossa casa</strong>
              <span>{EVENT.address}</span>
              <span className="link">Abrir no mapa</span>
            </div>
          </a>
        </div>
        <Countdown />
        <div className="actions">
          <button className="btn primary" onClick={onAccept}>
            Aceitar convite
          </button>
          <button className="btn ghost" onClick={onDecline}>
            Não poderei ir
          </button>
        </div>
      </div>
    </section>
  )
}

function StatusBadge({ status }) {
  return <span className={`badge ${status}`}>{STATUS_LABEL[status]}</span>
}

export function CouplePicker({ title, intro, couples, ownIds, onPick, busy, onBack, mode }) {
  return (
    <Card title={title} wide onBack={onBack}>
      <p className="lead">{intro}</p>
      <div className="couples">
        {COUPLES.map((c) => {
          const s = couples.find((x) => x.id === c.id) || { status: 'pending' }
          const mine = ownIds.includes(c.id)
          const locked = s.status === 'confirmed' && !mine
          return (
            <button
              key={c.id}
              className={`couple ${s.status}${locked ? ' locked' : ''}`}
              disabled={locked || busy}
              onClick={() => onPick(c.id)}
            >
              <img src={c.photo} alt="" loading="lazy" />
              <span className="couple-name">{c.name}</span>
              <StatusBadge status={s.status} />
              {mine && s.status === 'confirmed' && <span className="couple-note">Toque para revisar</span>}
            </button>
          )
        })}
      </div>
      <ul className="legend">
        <li>
          <i className="dot confirmed" /> Confirmado
        </li>
        <li>
          <i className="dot pending" /> Aguardando aceitação
        </li>
        <li>
          <i className="dot declined" /> Recusado
        </li>
      </ul>
    </Card>
  )
}

export function Declined({ onChangeMind }) {
  return (
    <Card title="Sentiremos a sua falta!">
      <p>
        Entendemos que nem sempre é possível estar presente, e agradecemos muito por nos avisar com tanto carinho.
      </p>
      <p>
        Que o seu ano novo comece repleto de paz, amor e alegria ao lado de quem você ama. Você estará em nossas orações
        e no nosso coração na hora da virada.
      </p>
      <p className="signature">
        Com carinho,
        <span className="script">Mardoqueu &amp; Karina</span>
      </p>
      <div className="actions">
        <button className="btn ghost" onClick={onChangeMind}>
          Mudei de ideia, quero ir
        </button>
      </div>
    </Card>
  )
}

function OptionCard({ option, selected, takenBy, hint, onSelect }) {
  const taken = Boolean(takenBy)
  return (
    <button
      className={`option${selected ? ' selected' : ''}${taken ? ' taken' : ''}`}
      disabled={taken}
      onClick={() => onSelect(option.id)}
      aria-pressed={selected}
    >
      <img src={option.photo} alt="" loading="lazy" />
      <span className="option-name">{option.name}</span>
      {taken && <span className="option-note">Escolhido por {takenBy}</span>}
      {!taken && hint && <span className="option-hint">{hint}</span>}
      {selected && (
        <span className="check" aria-hidden="true">
          ✓
        </span>
      )}
    </button>
  )
}

// Passo de escolha com fotos. unique=true bloqueia o que outra dupla já pegou.
// Separa as opções por grupo (ex.: Bovinas, Suínas), mantendo a ordem do cardápio.
function groupItems(items) {
  const groups = []
  for (const o of items) {
    const last = groups[groups.length - 1]
    if (last && last[0] === (o.group || null)) last[1].push(o)
    else groups.push([o.group || null, [o]])
  }
  return groups
}

export function ChoiceStep({ eyebrow, title, intro, notice, items, field, unique, couples, me, initial, busy, onConfirm, onBack }) {
  const [selected, setSelected] = useState(initial)
  useEffect(() => setSelected(initial), [initial])

  const owners = useMemo(() => {
    const map = {}
    for (const c of couples) {
      if (c.id === me || c.status !== 'confirmed') continue
      const v = c[field]
      if (v) (map[v] ||= []).push(coupleName(c.id))
    }
    return map
  }, [couples, field, me])

  const selectedTaken = unique && selected && owners[selected]

  return (
    <Card eyebrow={eyebrow} title={title} wide onBack={onBack}>
      <p className="lead">{intro}</p>
      {notice && <p className="serves">{notice}</p>}
      {groupItems(items).map(([group, list]) => (
        <section key={group || 'all'} className="option-group">
          {group && <h3 className="group-title">{group}</h3>}
          <div className={gridClass(list.length)}>
            {list.map((o) => (
              <OptionCard
                key={o.id}
                option={o}
                selected={selected === o.id}
                takenBy={unique ? owners[o.id]?.join(', ') : null}
                hint={!unique && owners[o.id] ? `Também vem de ${owners[o.id].join(', ')}` : null}
                onSelect={setSelected}
              />
            ))}
          </div>
        </section>
      ))}
      <div className="actions sticky">
        <button
          className="btn primary"
          disabled={!selected || selectedTaken || busy}
          onClick={() => onConfirm(selected)}
        >
          {busy ? 'Salvando…' : selected ? `Confirmar: ${optionName(items, selected)}` : 'Escolha uma opção'}
        </button>
      </div>
    </Card>
  )
}

export function DrinkStep({ initial, busy, onConfirm, onBack }) {
  const [type, setType] = useState(initial?.type || 'suco')
  const [flavor, setFlavor] = useState(initial?.flavor || null)
  const items = type === 'suco' ? JUICES : SODAS
  const valid = items.some((i) => i.id === flavor)

  const pickType = (t) => {
    setType(t)
    setFlavor(null)
  }

  return (
    <Card title="O que vocês vão trazer para beber?" wide onBack={onBack}>
      <p className="lead">
        Suco ou refrigerante, sempre de <strong>{DRINK_SIZE}</strong>. Aqui pode repetir à vontade, sem problema nenhum!
      </p>
      <div className="segmented" role="tablist">
        <button role="tab" aria-selected={type === 'suco'} className={type === 'suco' ? 'on' : ''} onClick={() => pickType('suco')}>
          Suco
        </button>
        <button
          role="tab"
          aria-selected={type === 'refrigerante'}
          className={type === 'refrigerante' ? 'on' : ''}
          onClick={() => pickType('refrigerante')}
        >
          Refrigerante
        </button>
      </div>
      <div className={gridClass(items.length)} key={type}>
        {items.map((o) => (
          <OptionCard
            key={o.id}
            option={o}
            selected={flavor === o.id}
            hint={type === 'suco' ? `Suco de ${DRINK_SIZE}` : `Garrafa de ${DRINK_SIZE}`}
            onSelect={setFlavor}
          />
        ))}
      </div>
      <div className="actions sticky">
        <button className="btn primary" disabled={!valid || busy} onClick={() => onConfirm({ type, flavor })}>
          {busy
            ? 'Salvando…'
            : valid
              ? `Confirmar: ${type === 'suco' ? 'suco de ' + optionName(items, flavor).toLowerCase() : optionName(items, flavor)} (${DRINK_SIZE})`
              : 'Escolha um sabor'}
        </button>
      </div>
    </Card>
  )
}

export function Question({ eyebrow, title, children, yes, no, onYes, onNo, busy, onBack }) {
  return (
    <Card
      eyebrow={eyebrow}
      title={title}
      onBack={onBack}
      actions={
        <>
          <button className="btn primary" disabled={busy} onClick={onYes}>
            {yes}
          </button>
          <button className="btn ghost" disabled={busy} onClick={onNo}>
            {no}
          </button>
        </>
      }
    >
      {children}
    </Card>
  )
}

export function Notice({ eyebrow, title, children, button = 'Continuar', onNext, onBack }) {
  return (
    <Card
      eyebrow={eyebrow}
      title={title}
      onBack={onBack}
      actions={
        <button className="btn primary" onClick={onNext}>
          {button}
        </button>
      }
    >
      {children}
    </Card>
  )
}

export function Thanks({ me, choices, onEdit }) {
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const rows = summaryRows(choices)

  const download = async () => {
    setSaving(true)
    setError(null)
    try {
      await downloadList({ coupleName: coupleName(me), choices })
    } catch {
      setError('Não foi possível gerar o PDF. Tente de novo.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card eyebrow={`Obrigado, ${coupleName(me)}!`} title={`O nosso ${EVENT.newYear} começa mais lindo com vocês`}>
      <p>
        A presença de vocês é o que faz a nossa virada ser tão especial. Obrigado por aceitarem agradecer a Deus conosco
        por mais um ano e receber juntos o ano que chega.
      </p>
      <p>
        Já estamos em contagem regressiva e <strong>ansiosos para receber vocês</strong> no dia {EVENT.date}, às{' '}
        {EVENT.time}, com muito carinho, mesa farta e o coração em festa.
      </p>
      <dl className="summary">
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <p className="signature">
        Com amor,
        <span className="script">Mardoqueu &amp; Karina</span>
      </p>
      {error && <p className="error">{error}</p>}
      <div className="actions">
        <button className="btn primary" disabled={saving} onClick={download}>
          {saving ? 'Gerando PDF…' : 'Baixar a listinha em PDF'}
        </button>
        <button className="btn ghost" onClick={onEdit}>
          Revisar escolhas
        </button>
      </div>
    </Card>
  )
}
