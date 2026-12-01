import { createContext, useContext, useEffect, useState } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import * as authService from './authService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null)
  const [carregando, setCarregando] = useState(true)

  // Ao abrir o app, recupera quem estava logado
  useEffect(() => {
    AsyncStorage.getItem('usuario')
      .then((salvo) => {
        if (salvo) setUsuario(JSON.parse(salvo))
      })
      .finally(() => setCarregando(false))
  }, [])

  async function entrar(email, senha) {
    const dados = await authService.login(email, senha)
    await AsyncStorage.setItem('token', dados.token)
    await AsyncStorage.setItem('usuario', JSON.stringify(dados.usuario))
    setUsuario(dados.usuario)
    return dados.usuario
  }

  async function sair() {
    await AsyncStorage.multiRemove(['token', 'usuario'])
    setUsuario(null)
  }

  return (
    <AuthContext.Provider value={{ usuario, carregando, entrar, sair }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}