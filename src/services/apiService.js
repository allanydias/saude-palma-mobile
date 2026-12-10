import * as SecureStore from 'expo-secure-store'

const API_URL =
  process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/+$/, '') || ''

export async function requisitarApi(caminho, { metodo = 'GET', dados } = {}) {
  if (!API_URL) {
    throw new Error('API não configurada. Defina EXPO_PUBLIC_API_URL.')
  }

  const cabecalhos = { Accept: 'application/json' }
  const token = await SecureStore.getItemAsync('token')
  if (token) {
    cabecalhos.Authorization = `Bearer ${token}`
  }
  if (dados !== undefined) {
    cabecalhos['Content-Type'] = 'application/json'
  }

  let resposta
  try {
    resposta = await fetch(`${API_URL}${caminho}`, {
      method: metodo,
      headers: cabecalhos,
      body: dados === undefined ? undefined : JSON.stringify(dados),
    })
  } catch {
    throw new Error(
      'Não foi possível conectar à API. Verifique sua conexão.'
    )
  }

  const texto = await resposta.text()
  let corpo = null
  if (texto) {
    try {
      corpo = JSON.parse(texto)
    } catch {
      corpo = { message: texto }
    }
  }

  if (!resposta.ok) {
    const primeiroErroValidacao =
      corpo?.erros && typeof corpo.erros === 'object'
        ? Object.values(corpo.erros)[0]
        : null

    throw new Error(
      corpo?.detail ||
        corpo?.message ||
        corpo?.mensagem ||
        corpo?.erro ||
        primeiroErroValidacao ||
        `A API respondeu com erro HTTP ${resposta.status}.`
    )
  }

  return corpo
}
