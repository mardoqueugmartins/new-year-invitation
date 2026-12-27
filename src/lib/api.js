async function request(path, { method = 'GET', body, headers } = {}) {
  let res
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', ...headers },
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw Object.assign(new Error('Sem conexão. Verifique a internet e tente de novo.'), { status: 0 })
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw Object.assign(new Error(data.error || 'Algo deu errado.'), { status: res.status, data })
  return data
}

export const api = {
  state: () => request('/state'),
  rsvp: (coupleId, answer, token) => request('/rsvp', { method: 'POST', body: { coupleId, answer, token } }),
  choose: (session, field, value) =>
    request('/choice', { method: 'POST', body: { coupleId: session.coupleId, token: session.token, field, value } }),
  admin: (key) => request('/admin', { headers: { 'x-admin-key': key } }),
  adminReset: (key, coupleId) =>
    request('/admin/reset', { method: 'POST', headers: { 'x-admin-key': key }, body: { coupleId } }),
}

// Tokens por dupla ficam no aparelho, para quem já confirmou poder voltar e editar.
const TOKENS_KEY = 'reveillon:tokens'

export const tokens = {
  get(coupleId) {
    try {
      return JSON.parse(localStorage.getItem(TOKENS_KEY) || '{}')[coupleId] || null
    } catch {
      return null
    }
  },
  set(coupleId, token) {
    try {
      const all = JSON.parse(localStorage.getItem(TOKENS_KEY) || '{}')
      if (token) all[coupleId] = token
      else delete all[coupleId]
      localStorage.setItem(TOKENS_KEY, JSON.stringify(all))
    } catch {}
  },
}
