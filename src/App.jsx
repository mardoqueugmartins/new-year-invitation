import { useCallback, useEffect, useState } from 'react'
import Fireworks from './components/Fireworks.jsx'
import Drift from './components/Drift.jsx'
import { MusicToggle, Progress } from './components/Decor.jsx'
import {
  Gate,
  Invite,
  CouplePicker,
  Declined,
  ChoiceStep,
  Question,
  Notice,
  Thanks,
} from './screens.jsx'
import Admin from './Admin.jsx'
import { api, tokens } from './lib/api.js'
import { music } from './lib/music.js'
import { COUPLES, MAIN_DISHES, SIDES, DESSERTS, DRINKS } from './data/options.js'

// Posição de cada tela na barra de progresso do fluxo de aceite.
const PROGRESS = {
  identify: 1,
  main: 2,
  side: 3,
  extra: 4,
  'dessert-pick': 5,
  'drink-pick': 5,
  portions: 6,
}
const TOTAL = 6
// Telas que dependem do que as outras duplas escolheram: atualizam sozinhas.
const LIVE = new Set(['identify', 'decline-who', 'main', 'side', 'dessert-pick', 'drink-pick'])

const EMPTY_CHOICES = { mainDish: null, side: null, drink: null, dessert: null }

export default function App() {
  const [isAdmin, setIsAdmin] = useState(() => location.hash === '#/painel')
  const [history, setHistory] = useState(['gate'])
  const [couples, setCouples] = useState([])
  const [session, setSession] = useState(null)
  const [choices, setChoices] = useState(EMPTY_CHOICES)
  const [busy, setBusy] = useState(false)
  const [toast, setToast] = useState(null)

  const step = history[history.length - 1]
  const go = (next) => {
    setHistory((h) => [...h, next])
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const back = () => setHistory((h) => (h.length > 2 ? h.slice(0, -1) : h))
  const restart = (to = 'invite') => setHistory(['gate', to])

  useEffect(() => {
    const onHash = () => setIsAdmin(location.hash === '#/painel')
    window.addEventListener('hashchange', onHash)
    music.prepare()
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const refresh = useCallback(async () => {
    try {
      setCouples((await api.state()).couples)
    } catch {}
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  useEffect(() => {
    if (!LIVE.has(step)) return
    refresh()
    const id = setInterval(refresh, 6000)
    window.addEventListener('focus', refresh)
    return () => {
      clearInterval(id)
      window.removeEventListener('focus', refresh)
    }
  }, [step, refresh])

  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(null), 4500)
    return () => clearTimeout(id)
  }, [toast])

  const fail = (err) => {
    setToast(err.message)
    if (err.data?.state) setCouples(err.data.state.couples)
    if (err.status === 409) refresh()
    if (err.status === 403) {
      setSession(null)
      restart('identify')
    }
  }

  const run = async (fn) => {
    setBusy(true)
    try {
      await fn()
    } catch (err) {
      fail(err)
    } finally {
      setBusy(false)
    }
  }

  const identify = (coupleId) =>
    run(async () => {
      const { token, state } = await api.rsvp(coupleId, 'accept', tokens.get(coupleId))
      tokens.set(coupleId, token)
      setCouples(state.couples)
      setSession({ coupleId, token })
      const saved = state.couples.find((c) => c.id === coupleId)
      setChoices({ ...EMPTY_CHOICES, ...pick(saved) })
      go('main')
    })

  const decline = (coupleId) =>
    run(async () => {
      const { state } = await api.rsvp(coupleId, 'decline', tokens.get(coupleId))
      tokens.set(coupleId, null)
      setCouples(state.couples)
      setSession(null)
      go('declined')
    })

  // also: campos que o servidor zera junto (ex.: escolher sobremesa apaga a bebida).
  const save = (field, value, next, also = {}) =>
    run(async () => {
      const { state } = await api.choose(session, field, value)
      setCouples(state.couples)
      setChoices((c) => ({ ...c, ...also, [field]: value }))
      if (next === 'thanks') {
        await api.choose(session, 'completed', true)
      }
      go(next)
    })

  // Última etapa: marca o convite como respondido e mostra o agradecimento.
  const finish = () =>
    run(async () => {
      await api.choose(session, 'completed', true)
      go('thanks')
    })

  const ownIds = COUPLES.map((c) => c.id).filter((id) => tokens.get(id))
  const common = { couples, me: session?.coupleId, busy, onBack: back }

  let screen
  switch (step) {
    case 'gate':
      screen = (
        <Gate
          onOpen={() => {
            music.start()
            setTimeout(() => go('invite'), 1100)
          }}
        />
      )
      break
    case 'invite':
      screen = (
        <Invite
          onAccept={() => {
                go('identify')
          }}
          onDecline={() => go('decline-who')}
        />
      )
      break
    case 'decline-who':
      screen = (
        <CouplePicker
          mode="decline"
          title="Quem está nos avisando?"
          intro="Selecione a sua dupla para sabermos quem não poderá vir desta vez."
          couples={couples}
          ownIds={ownIds}
          busy={busy}
          onPick={decline}
          onBack={back}
        />
      )
      break
    case 'declined':
      screen = <Declined onChangeMind={() => restart('invite')} />
      break
    case 'identify':
      screen = (
        <CouplePicker
          title="Quem são vocês?"
          intro="Selecione a sua dupla. Basta um de vocês preencher o convite, e aqui dá para ver quem já confirmou."
          couples={couples}
          ownIds={ownIds}
          busy={busy}
          onPick={identify}
          onBack={back}
        />
      )
      break
    case 'main':
      screen = (
        <ChoiceStep
          {...common}
          key="main"
          title="Qual carne vocês vão trazer?"
          intro="Cada carne só pode ser escolhida por um casal. As que já foram escolhidas aparecem bloqueadas."
          items={MAIN_DISHES}
          field="mainDish"
          unique
          initial={choices.mainDish}
          onConfirm={(v) => save('mainDish', v, 'side')}
        />
      )
      break
    case 'side':
      screen = (
        <ChoiceStep
          {...common}
          key="side"
          title="E o acompanhamento?"
          intro="Escolham um acompanhamento para completar a mesa. Aqui também não pode repetir."
          items={SIDES}
          field="side"
          unique
          initial={choices.side}
          onConfirm={(v) => save('side', v, 'extra')}
        />
      )
      break
    case 'extra':
      screen = (
        <Question
          {...common}
          title="Sobremesa ou bebida?"
          yes="Vamos levar sobremesa"
          no="Vamos levar bebida"
          onYes={() => go('dessert-pick')}
          onNo={() => go('drink-pick')}
        >
          <p>
            Para fechar, cada casal traz <strong>uma sobremesa ou uma bebida</strong>. Escolham o que preferirem!
          </p>
        </Question>
      )
      break
    case 'dessert-pick':
      screen = (
        <ChoiceStep
          {...common}
          key="dessert"
          title="Que delícia! Qual vai ser a sobremesa?"
          intro="Cada sobremesa só pode ser escolhida por um casal. As que já foram escolhidas aparecem bloqueadas."
          items={DESSERTS}
          field="dessert"
          unique
          initial={choices.dessert}
          onConfirm={(v) => save('dessert', v, 'portions', { drink: null })}
        />
      )
      break
    case 'drink-pick':
      screen = (
        <ChoiceStep
          {...common}
          key="drink"
          title="Qual bebida vocês vão trazer?"
          intro="Cada bebida só pode ser escolhida por um casal. As que já foram escolhidas aparecem bloqueadas."
          items={DRINKS}
          field="drink"
          unique
          initial={choices.drink}
          onConfirm={(v) => save('drink', v, 'portions', { dessert: null })}
        />
      )
      break
    case 'portions':
      screen = (
        <Notice title="Tragam prontinho!" button={busy ? 'Salvando…' : 'Combinado!'} onNext={finish} onBack={back}>
          <p>
            Como é um <strong>churrasco sem churrasqueira</strong>, cada casal traz a sua parte já pronta, e a airfryer
            daqui dá aquela esquentada na hora de servir.
          </p>
          <p>
            Capriche nas <strong>porções</strong> para dar para todo mundo na virada e ainda sobrar para o{' '}
            <strong>almoço do dia 1º</strong>!
          </p>
        </Notice>
      )
      break
    case 'thanks':
      screen = <Thanks me={session?.coupleId} choices={choices} onEdit={() => setHistory(['gate', 'invite', 'identify'])} />
      break
    default:
      screen = null
  }

  if (isAdmin) return <Admin />

  return (
    <div className={`app step-${step}`}>
      <Drift />
      <Fireworks />
      <MusicToggle visible={step !== 'gate'} />
      <main className="stage">
        {PROGRESS[step] && <Progress step={PROGRESS[step]} total={TOTAL} />}
        <div className="screen" key={step}>
          {screen}
        </div>
      </main>
      {toast && (
        <div className="toast" role="alert">
          {toast}
        </div>
      )}
    </div>
  )
}

function pick(c) {
  if (!c) return {}
  const { mainDish, side, drink, dessert } = c
  return { mainDish, side, drink, dessert }
}
