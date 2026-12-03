import { ScrollView, StyleSheet, Text } from 'react-native'
import { BotaoPrincipal } from '../components/Basicos'
import { dataHoraCurta } from '../utils/datas'
import { cores, fonte } from '../theme'

export default function ConfirmacaoScreen({ navigation, route }) {
  const { agendamento, profissionalNome, unidadeNome, especialidadeNome } = route.params
  return (
    <ScrollView contentContainerStyle={e.tela}>
      <Text style={e.titulo} accessibilityRole="header">Consulta agendada!</Text>
      <Text style={e.txt}>{dataHoraCurta(agendamento.inicio)}</Text>
      <Text style={e.txt}>{profissionalNome || 'Profissional selecionado'}</Text>
      <Text style={e.txt}>{especialidadeNome}</Text>
      <Text style={e.txt}>{unidadeNome}</Text>
      <Text style={e.codigo}>Código de confirmação: {agendamento.codigoConfirmacao}</Text>
      <BotaoPrincipal titulo="Ver minhas consultas" aoPressionar={() => navigation.getParent()?.navigate('Consultas')} />
      <BotaoPrincipal titulo="Voltar ao início" aoPressionar={() => navigation.popToTop()} secundario />
    </ScrollView>
  )
}

const e = StyleSheet.create({
  tela: { padding: 28, backgroundColor: cores.branco, flexGrow: 1, justifyContent: 'center' },
  titulo: { fontSize: 32, fontWeight: '700', color: cores.verde, marginBottom: 16 },
  txt: { fontSize: fonte.corpo + 1, color: cores.preto, marginBottom: 6 },
  codigo: { fontSize: fonte.corpo + 1, fontWeight: '700', color: cores.verdeEscuro, marginVertical: 20 },
})
