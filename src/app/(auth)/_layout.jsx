import { Redirect, Stack } from 'expo-router'
import { useAuth } from '@/lib/AuthContext'

export default function AuthLayout() {
  const { usuario, carregando } = useAuth()

  if (carregando) return null
  if (usuario) return <Redirect href="/inicio" />

  return <Stack screenOptions={{ headerShown: false }} />
}