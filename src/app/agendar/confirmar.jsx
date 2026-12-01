import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { useLocalSearchParams, useRouter } from 'expo-router'
import BotaoPrincipal from '@/lib/components/BotaoPrincipal'
import {
  buscarEspecialidade,
  buscarProfissional,
  buscarUnidade,
  salvarConsulta,
} from '@/lib/agendamentoService'
import { cores } from '@/lib/tema'

export default function Confirmar() {
  const router = useRouter()
  const params = useLocalSearchParams()
  const [confirmando, setConfirmando] = useState(false)
  const [erro, setErro] = useState('')

  const especialidade = buscarEspecialidade(params.especialidadeId)
  const unidade = buscarUnidade(params.unidadeId)
  const profissional = buscarProfissional(params.profissionalId)

  const confirmar = async () => {
    setConfirmando(true)
    setErro('')
    try {
      await salvarConsulta({
        id: String(Date.now()),
        dia: String(params.dia),
        mes: String(params.mes),
        horario: String(params.horario),
        medico: profissional?.nome,
        especialidade: especialidade?.nome,
        clinica: unidade?.nome,
        endereco: unidade?.endereco,
        status: 'CONFIRMADA',
      })
      router.replace('/(app)/inicio')
    } catch (error) {
      setErro(error?.message || 'Não foi possível confirmar o agendamento.')
    } finally {
      setConfirmando(false)
    }
  }

  return (
    <SafeAreaView style={estilos.tela}>
      <View style={estilos.topo}>
        <Pressable
          onPress={() => router.back()}
          style={estilos.voltar}
          accessibilityRole="button"
          accessibilityLabel="Voltar"
        >
          <Ionicons name="arrow-back" size={30} color="#000" />
        </Pressable>
        <Text style={estilos.titulo}>CONFIRMAR</Text>
      </View>

      <Text style={estilos.subtitulo}>Revisar agendamento</Text>

      <View
        style={estilos.etapas}
        accessibilityRole="progressbar"
        accessibilityLabel="Etapa 5 de 5"
      >
        {[1, 2, 3, 4, 5].map((etapa) => (
          <View key={etapa} style={[estilos.etapa, estilos.etapaAtiva]} />
        ))}
      </View>

      <View style={estilos.resumo}>
        <Resumo titulo="Especialidade" valor={especialidade?.nome} />
        <Resumo titulo="Unidade" valor={unidade?.nome} subtitulo={unidade?.endereco} />
        <Resumo titulo="Profissional" valor={profissional?.nome} />
        <Resumo
          titulo="Data e horário"
          valor={`${params.dia} de ${params.mes}`}
          subtitulo={String(params.horario)}
        />
      </View>

      {erro ? (
        <Text style={estilos.erro} accessibilityRole="alert">{erro}</Text>
      ) : null}

      <View style={estilos.rodape}>
        <BotaoPrincipal
          titulo="CONFIRMAR AGENDAMENTO"
          aoPressionar={confirmar}
          carregando={confirmando}
        />
      </View>
    </SafeAreaView>
  )
}

function Resumo({ titulo, valor, subtitulo }) {
  return (
    <View style={estilos.campo}>
      <Text style={estilos.campoTitulo}>{titulo}</Text>
      <Text style={estilos.campoValor}>{valor}</Text>
      {subtitulo ? <Text style={estilos.campoSub}>{subtitulo}</Text> : null}
    </View>
  )
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: '#fff' },
  topo: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingTop: 8 },
  voltar: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  titulo: { fontSize: 24, fontWeight: '700', color: cores.verde },
  subtitulo: { paddingHorizontal: 24, marginTop: 8, fontSize: 22, fontWeight: '700' },
  etapas: { flexDirection: 'row', gap: 6, paddingHorizontal: 24, marginTop: 14 },
  etapa: { flex: 1, height: 6, borderRadius: 3, backgroundColor: cores.borda },
  etapaAtiva: { backgroundColor: cores.verde },
  resumo: { marginHorizontal: 24, marginTop: 24, gap: 12 },
  campo: { padding: 16, backgroundColor: cores.campo, borderRadius: 10 },
  campoTitulo: { fontSize: 14, fontWeight: '700', color: cores.cinzaTexto },
  campoValor: { marginTop: 4, fontSize: 18, fontWeight: '700' },
  campoSub: { marginTop: 4, fontSize: 15, color: cores.cinzaTexto },
  erro: { marginHorizontal: 24, marginTop: 16, fontSize: 16, textAlign: 'center', color: cores.erro },
  rodape: { marginTop: 'auto', paddingHorizontal: 24, paddingBottom: 24 },
})
