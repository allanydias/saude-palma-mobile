import AsyncStorage from '@react-native-async-storage/async-storage'

const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? '').trim().replace(/\/+$/, '')

export async function requisitarApi(caminho, { metodo = 'GET', dados } = {}) {
  if (!API_URL) {
    throw new Error(
      'API não configurada. Defina EXPO_PUBLIC_API_URL no arquivo .env.'
    )
  }

  const cabecalhos = { Accept: 'application/json' }
  const token = await AsyncStorage.getItem('token')
  if (token && !token.startsWith('token-falso-')) {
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
      'Não foi possível conectar à API. Verifique sua internet e se o back-end está ativo.'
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
    throw new Error(
      corpo?.detail ||
        corpo?.message ||
        corpo?.mensagem ||
        corpo?.erro ||
        `A API respondeu com erro HTTP ${resposta.status}.`
    )
  }

  return corpo
}