import { useEffect, useState } from 'react'
import { api } from './lib/api.js'
import { COUPLES, MAIN_DISHES, SIDES, JUICES, SODAS, DESSERTS, STATUS_LABEL } from './data/options.js'

const KEY = 'reveillon:admin'
const name = (list, id) => list.find((o) => o.id === id)?.name ?? '—'

// Painel dos anfitriões: /#/painel
export default function Admin() {
  const [key, setKey] = useState(() => sessionStorage.getItem(KEY) || '')
  const [input, setInput] = useState('')
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)

  const load = async (k = key) => {
    try {
      setData(await api.admin(k))
      setError(null)
      sessionStorage.setItem(KEY, k)
      setKey(k)
    } catch (err) {
      setError(err.message)
      setData(null)
      if (err.status === 401) sessionStorage.removeItem(KEY)
    }
  }

  useEffect(() => {
    if (key) load(key)
  }, [])

  const reset = async (id) => {
    if (!confirm(`Apagar a resposta de ${COUPLES.find((c) => c.id === id).name}? A dupla volta para "Aguardando".`)) return
    try {
      await api.adminReset(key, id)
      load()
    } catch (err) {
      setError(err.message)
    }
  }

  if (!data) {
    return (
      <div className="admin">
        <form
          className="card"
          onSubmit={(e) => {
            e.preventDefault()
            load(input)
          }}
        >
          <h2 className="card-title">Painel dos anfitriões</h2>
          <label className="field">
            <span>Senha</span>
            <input type="password" value={input} onChange={(e) => setInput(e.target.value)} autoFocus />
          </label>
          {error && <p className="error">{error}</p>}
          <div className="actions">
            <button className="btn primary">Entrar</button>
          </div>
        </form>
      </div>
    )
  }

  const confirmed = data.couples.filter((c) => c.status === 'confirmed')
  return (
    <div className="admin">
      <header className="admin-head">
        <h1>Respostas do convite</h1>
        <ul className="admin-stats">
          <li>
            <strong>{confirmed.length}</strong> confirmadas
          </li>
          <li>
            <strong>{data.couples.filter((c) => c.status === 'declined').length}</strong> recusadas
          </li>
          <li>
            <strong>{data.couples.filter((c) => c.status === 'pending').length}</strong> aguardando
          </li>
        </ul>
        <button className="btn ghost" onClick={() => load()}>
          Atualizar
        </button>
      </header>
      {error && <p className="error">{error}</p>}
      <div className="admin-grid">
        {data.couples.map((c) => {
          const meta = COUPLES.find((x) => x.id === c.id)
          const drink = c.drink
            ? c.drink.type === 'suco'
              ? `Suco de ${name(JUICES, c.drink.flavor)}`
              : name(SODAS, c.drink.flavor)
            : '—'
          return (
            <article key={c.id} className="admin-card">
              <header>
                <img src={meta.photo} alt="" />
                <div>
                  <strong>{meta.name}</strong>
                  <span className={`badge ${c.status}`}>
                    {STATUS_LABEL[c.status]}
                    {c.status === 'confirmed' && !c.completed ? ' (incompleto)' : ''}
                  </span>
                </div>
              </header>
              {c.status === 'confirmed' && (
                <dl className="summary">
                  <div>
                    <dt>Prato</dt>
                    <dd>{name(MAIN_DISHES, c.mainDish)}</dd>
                  </div>
                  <div>
                    <dt>Acompanhamento</dt>
                    <dd>{name(SIDES, c.side)}</dd>
                  </div>
                  <div>
                    <dt>Bebida</dt>
                    <dd>{drink}</dd>
                  </div>
                  <div>
                    <dt>Sobremesa</dt>
                    <dd>{c.dessert ? (c.dessert.bring ? name(DESSERTS, c.dessert.item) : 'Não vai trazer') : '—'}</dd>
                  </div>
                </dl>
              )}
              {c.updatedAt && <p className="small">Atualizado em {new Date(c.updatedAt).toLocaleString('pt-BR')}</p>}
              {c.status !== 'pending' && (
                <button className="btn ghost small-btn" onClick={() => reset(c.id)}>
                  Zerar resposta
                </button>
              )}
            </article>
          )
        })}
      </div>
    </div>
  )
}
