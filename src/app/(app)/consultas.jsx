import { useEffect, useState } from 'react'
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { cancelarConsulta, listarConsultas } from '@/lib/agendamentoService'
import { cores } from '@/lib/tema'

export default function Consultas() {
  const [consultas, setConsultas] = useState([])
  const [carregando, setCarregando] = useState(true)

  useEffect(() => {
    let ativa = true
    listarConsultas().then((lista) => {
      if (ativa) {
        setConsultas(lista)
        setCarregando(false)
      }
    })
    return () => {
      ativa = false
    }
  }, [])

  function confirmarCancelamento(consulta) {
    Alert.alert(
      'Cancelar consulta',
      'Deseja cancelar esta consulta agendada?',
      [
        { text: 'Não', style: 'cancel' },
        {
          text: 'Sim, cancelar',
          style: 'destructive',
          onPress: async () => {
            const atualizadas = await cancelarConsulta(consulta.id)
            setConsultas(atualizadas)
          },
        },
      ]
    )
  }

  return (
    <SafeAreaView style={estilos.tela}>
      <Text style={estilos.titulo}>Minhas consultas</Text>
      {carregando ? (
        <Text style={estilos.texto}>Carregando consultas...</Text>
      ) : consultas.length === 0 ? (
        <View style={estilos.vazio}>
          <Ionicons name="calendar-outline" size={64} color={cores.borda} />
          <Text style={estilos.texto}>Você ainda não tem consultas agendadas.</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={estilos.lista}>
          {consultas.map((consulta) => (
            <View key={consulta.id} style={estilos.consulta}>
              <Text style={estilos.status}>{consulta.status}</Text>
              <Text style={estilos.medico}>{consulta.medico}</Text>
              <Text style={estilos.especialidade}>{consulta.especialidade}</Text>
              <Text style={estilos.data}>{consulta.dia} de {consulta.mes} - {consulta.horario}</Text>
              <Text style={estilos.local}>{consulta.clinica}</Text>
              <Text style={estilos.endereco}>{consulta.endereco}</Text>
              <Pressable
                onPress={() => confirmarCancelamento(consulta)}
                accessibilityRole="button"
                style={estilos.cancelar}
              >
                <Text style={estilos.cancelarTexto}>CANCELAR CONSULTA</Text>
              </Pressable>
            </View>
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  )
}

const estilos = StyleSheet.create({
  tela: { flex: 1, padding: 27, backgroundColor: '#fff' },
  titulo: { fontSize: 26, fontWeight: '700' },
  texto: { marginTop: 12, fontSize: 18, color: '#6b6b6b' },
  vazio: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  lista: { paddingTop: 20, paddingBottom: 40, gap: 16 },
  consulta: {
    padding: 18,
    borderLeftWidth: 18,
    borderLeftColor: cores.laranja,
    borderRadius: 12,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: cores.borda,
  },
  status: {
    alignSelf: 'flex-end',
    marginBottom: 8,
    fontSize: 13,
    fontWeight: '700',
    color: cores.verdeEscuro,
  },
  medico: { fontSize: 20, fontWeight: '700' },
  especialidade: { marginTop: 4, fontSize: 17, fontWeight: '700', color: cores.verdeEscuro },
  data: { marginTop: 10, fontSize: 17, fontWeight: '600' },
  local: { marginTop: 8, fontSize: 17, color: '#475576' },
  endereco: { marginTop: 4, fontSize: 15, color: cores.cinzaTexto },
  cancelar: {
    height: 48,
    marginTop: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: cores.erro,
    borderRadius: 10,
  },
  cancelarTexto: { fontSize: 16, fontWeight: '700', color: cores.erro },
})