import { usuariosMock } from './mocks/usuarios'
import { requisitarApi } from './apiService'

// Sem variável definida, usa dados de teste (mock)
const USE_MOCK = process.env.EXPO_PUBLIC_USE_MOCK !== 'false'

const esperar = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export async function login(email, senha) {
  if (USE_MOCK) {
    await esperar(500)
    const usuario = usuariosMock.find(
      (u) => u.email === email && u.senha === senha
    )
    if (!usuario) throw new Error('E-mail ou senha incorretos')

    return {
      token: 'token-falso-' + usuario.id,
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        tipoUsuario: usuario.tipoUsuario,
      },
    }
  }

  const dados = await requisitarApi('/auth/login', {
    metodo: 'POST',
    dados: { email, senha },
  })
  if (!dados || typeof dados !== 'object' || Array.isArray(dados)) {
    throw new Error('A resposta de login da API está inválida.')
  }

  const usuarioApi = dados.usuario ?? {}
  const tipoUsuario =
    typeof dados.tipoUsuario === 'string'
      ? dados.tipoUsuario
      : usuarioApi.tipoUsuario
  if (typeof dados.token !== 'string' || typeof tipoUsuario !== 'string') {
    throw new Error('A resposta de login da API deve conter token e tipoUsuario.')
  }

  return {
    token: dados.token,
    usuario: {
      ...usuarioApi,
      nome: usuarioApi.nome || dados.nome || email.split('@')[0],
      email: usuarioApi.email || dados.email || email,
      tipoUsuario: tipoUsuario === 'ADMIN' ? 'ADMINISTRADOR' : tipoUsuario,
    },
  }
}

export async function cadastrar(dados) {
  if (USE_MOCK) {
    await esperar(500)
    if (usuariosMock.some((u) => u.email === dados.email)) {
      throw new Error('Este e-mail já está cadastrado')
    }
    const novo = { id: usuariosMock.length + 1, ...dados, tipoUsuario: 'PACIENTE' }
    usuariosMock.push(novo)
    return { id: novo.id }
  }

  return requisitarApi('/auth/cadastro', {
    metodo: 'POST',
    dados: {
      nome: dados.nome,
      email: dados.email,
      senha: dados.senha,
      telefone: dados.telefone,
      cpf: dados.cpf,
      dataNascimento: dados.dataNascimento,
    },
  })
}