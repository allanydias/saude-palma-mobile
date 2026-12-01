import { StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import BotaoPrincipal from '@/lib/components/BotaoPrincipal'
import { useAuth } from '@/lib/AuthContext'

export default function Perfil() {
  const { usuario, sair } = useAuth()

  return (
    <SafeAreaView style={estilos.tela}>
      <Text style={estilos.titulo}>Perfil</Text>
      <View style={estilos.dados}>
        <Text style={estilos.nome}>{usuario?.nome}</Text>
        <Text style={estilos.email}>{usuario?.email}</Text>
      </View>
      <BotaoPrincipal titulo="SAIR" aoPressionar={sair} />
    </SafeAreaView>
  )
}

const estilos = StyleSheet.create({
  tela: { flex: 1, padding: 27, backgroundColor: '#fff' },
  titulo: { fontSize: 26, fontWeight: '700' },
  dados: { marginVertical: 28 },
  nome: { fontSize: 22, fontWeight: '700' },
  email: { marginTop: 6, fontSize: 18, color: '#6b6b6b' },
})