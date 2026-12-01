import { ActivityIndicator, View } from 'react-native'
import { Redirect } from 'expo-router'
import { useAuth } from '@/lib/AuthContext'
import { cores } from '@/lib/tema'

export default function Index() {
  const { usuario, carregando } = useAuth()

  if (carregando) {
    return (
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={cores.verde} />
      </View>
    )
  }

  return <Redirect href={usuario ? '/inicio' : '/login'} />
}