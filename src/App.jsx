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
  DrinkStep,
  Question,
  Notice,
  Thanks,
} from './screens.jsx'
import Admin from './Admin.jsx'
import { api, tokens } from './lib/api.js'
import { music } from './lib/music.js'
import { COUPLES, MAIN_DISHES, SIDES, DESSERTS } from './data/options.js'

// Posição de cada tela na barra de progresso do fluxo de aceite.
const PROGRESS = {
  identify: 1,
  main: 2,
  side: 3,
  drink: 4,
  dessert: 5,
  'dessert-ok': 5,
  'dessert-pick': 5,
  portions: 6,
}
const TOTAL = 6
// Telas que dependem do que as outras duplas escolheram: atualizam sozinhas.
const LIVE = new Set(['identify', 'decline-who', 'main', 'side', 'dessert-pick'])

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

  const save = (field, value, next) =>
    run(async () => {
      const { state } = await api.choose(session, field, value)
      setCouples(state.couples)
      setChoices((c) => ({ ...c, [field]: value }))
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
          title="Qual prato principal vocês vão trazer?"
          intro="Cada prato só pode ser escolhido por uma dupla. Os que já foram escolhidos aparecem bloqueados."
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
          onConfirm={(v) => save('side', v, 'drink')}
        />
      )
      break
    case 'drink':
      screen = <DrinkStep {...common} initial={choices.drink} onConfirm={(v) => save('drink', v, 'dessert')} />
      break
    case 'dessert':
      screen = (
        <Question
          {...common}
          title="Vocês desejam trazer uma sobremesa?"
          yes="Sim, vamos levar!"
          no="Dessa vez não"
          onYes={() => go('dessert-pick')}
          onNo={() => save('dessert', { bring: false }, 'dessert-ok')}
        >
          <p>A sobremesa é opcional. Fiquem totalmente à vontade para escolher.</p>
        </Question>
      )
      break
    case 'dessert-ok':
      screen = (
        <Notice title="Sem problema nenhum!" onNext={() => go('portions')} onBack={back}>
          <p>
            A mesa já vai estar repleta de delícias, e ninguém vai sair de lá com vontade de doce, prometemos! O mais
            doce da noite vai ser ter vocês por perto.
          </p>
        </Notice>
      )
      break
    case 'dessert-pick':
      screen = (
        <ChoiceStep
          {...common}
          key="dessert"
          title="Que delícia! Qual vai ser?"
          intro="Escolham a sobremesa que vão trazer. Mostramos o que as outras duplas já escolheram para ajudar a variar."
          items={DESSERTS}
          field="dessert"
          initial={choices.dessert?.bring ? choices.dessert.item : null}
          onConfirm={(v) => save('dessert', { bring: true, item: v }, 'portions')}
        />
      )
      break
    case 'portions':
      screen = (
        <Notice title="A festa continua em 2027" button={busy ? 'Salvando…' : 'Combinado!'} onNext={finish} onBack={back}>
          <p>
            Nossa celebração vai além da virada! Pedimos, com carinho, que tragam <strong>porções generosas</strong> do
            que escolheram, para que dê para todos na <strong>ceia de Réveillon</strong> e ainda sobre para o{' '}
            <strong>almoço do dia 1º</strong>.
          </p>
          <p>Afinal, ano novo bom é aquele que já começa com a mesa cheia!</p>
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
