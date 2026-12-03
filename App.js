import { StatusBar } from 'expo-status-bar'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { AuthProvider } from './src/context/AuthProvider'
import Navegacao from './src/navigation/Navegacao'

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StatusBar style="dark" />
        <Navegacao />
      </AuthProvider>
    </SafeAreaProvider>
  )
}
