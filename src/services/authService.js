import { requisitarApi } from './apiService'

export async function login(email, senha) {
  const dados = await requisitarApi('/auth/login', {
    metodo: 'POST',
    dados: { email, senha },
  })
  if (!dados || typeof dados !== 'object' || Array.isArray(dados)) {
    throw new Error('A resposta de login da API está inválida.')
  }
  const usuarioApi = dados.usuario ?? {}
  if (typeof usuarioApi !== 'object' || Array.isArray(usuarioApi)) {
    throw new Error('Os dados do usuário retornados pela API estão inválidos.')
  }
  const tipoUsuario =
    typeof dados.tipoUsuario === 'string'
      ? dados.tipoUsuario
      : usuarioApi.tipoUsuario
  if (typeof dados.token !== 'string' || typeof tipoUsuario !== 'string') {
    throw new Error(
      'A resposta de login da API deve conter token e tipoUsuario.'
    )
  }
  const perfil = tipoUsuario === 'ADMIN' ? 'ADMINISTRADOR' : tipoUsuario
  return {
    token: dados.token,
    usuario: {
      ...usuarioApi,
      nome: usuarioApi.nome || dados.nome || email.split('@')[0],
      email: usuarioApi.email || dados.email || email,
      tipoUsuario: perfil,
    },
  }
}

export async function cadastrar(dados) {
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
