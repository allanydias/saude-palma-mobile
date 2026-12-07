import { useEffect, useState } from 'react'
import * as SecureStore from 'expo-secure-store'
import { AuthContext } from './AuthContext'
import * as authService from '../services/authService'

async function carregarUsuario() {
  const salvo = await SecureStore.getItemAsync('usuario')
  if (!salvo) return null

  try {
    const usuario = JSON.parse(salvo)
    if (
      !usuario ||
      typeof usuario !== 'object' ||
      typeof usuario.tipoUsuario !== 'string'
    ) {
      throw new Error('Dados de usuário inválidos')
    }
    return usuario
  } catch {
    await SecureStore.deleteItemAsync('usuario')
    await SecureStore.deleteItemAsync('token')
    return null
  }
}

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null)
  const [carregando, setCarregando] = useState(true)

  useEffect(() => {
    let ativo = true
    carregarUsuario()
      .then((salvo) => {
        if (ativo) setUsuario(salvo)
      })
      .finally(() => {
        if (ativo) setCarregando(false)
      })
    return () => {
      ativo = false
    }
  }, [])

  async function entrar(email, senha) {
    const dados = await authService.login(email, senha)
    if (
      !dados ||
      typeof dados.token !== 'string' ||
      !dados.usuario ||
      typeof dados.usuario !== 'object' ||
      Array.isArray(dados.usuario) ||
      typeof dados.usuario.tipoUsuario !== 'string'
    ) {
      throw new Error('A resposta de login não contém um usuário válido.')
    }

    await SecureStore.setItemAsync('token', dados.token)
    await SecureStore.setItemAsync('usuario', JSON.stringify(dados.usuario))
    setUsuario(dados.usuario)
    return dados.usuario
  }

  async function sair() {
    await SecureStore.deleteItemAsync('token')
    await SecureStore.deleteItemAsync('usuario')
    setUsuario(null)
  }

  async function atualizarUsuario(dadosAtualizados) {
    if (!usuario) return
    const atualizado = { ...usuario, ...dadosAtualizados }
    await SecureStore.setItemAsync('usuario', JSON.stringify(atualizado))
    setUsuario(atualizado)
  }

  return (
    <AuthContext.Provider
      value={{ usuario, carregando, entrar, sair, atualizarUsuario }}
    >
      {children}
    </AuthContext.Provider>
  )
}
