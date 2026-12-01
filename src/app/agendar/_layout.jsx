import { Redirect, Stack } from 'expo-router'
import { useAuth } from '@/lib/AuthContext'

export default function AgendarLayout() {
  const { usuario, carregando } = useAuth()

  if (carregando) return null
  if (!usuario) return <Redirect href="/login" />

  return <Stack screenOptions={{ headerShown: false }} />
}