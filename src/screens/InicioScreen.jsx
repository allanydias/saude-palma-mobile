import { useCallback, useState } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { useFocusEffect } from '@react-navigation/native'
import { useAuth } from '../hooks/useAuth'
import { listarConsultasComDetalhes } from '../services/agendamentoService'
import { buscarPerfilPaciente } from '../services/gestaoService'
import { Estado } from '../components/Basicos'
import { enderecoClinica, iniciais, partesData } from '../utils/datas'
import { cores, fonte, raio } from '../theme'

export default function InicioScreen({ navigation }) {
  const { usuario } = useAuth()
  const [nome, setNome] = useState('')
  const [consulta, setConsulta] = useState(null)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [tentativa, setTentativa] = useState(0)

  useFocusEffect(
    useCallback(() => {
      let ativa = true
      setCarregando(true)
      setErro('')
      buscarPerfilPaciente()
        .then((p) => ativa && p?.nome && setNome(p.nome.trim()))
        .catch(() => {})
      listarConsultasComDetalhes()
        .then((lista) => {
          const agora = Date.now()
          const prox = lista
            .filter((c) => c.status === 'CONFIRMADO' && new Date(c.inicio).getTime() > agora)
            .sort((a, b) => new Date(a.inicio) - new Date(b.inicio))[0]
          if (ativa) setConsulta(prox || null)
        })
        .catch((err) => ativa && setErro(err.message))
        .finally(() => ativa && setCarregando(false))
      return () => { ativa = false }
    }, [tentativa])
  )

  const exibicao = nome || usuario?.nome || 'Paciente'
  const dois = exibicao.trim().split(/\s+/).slice(0, 2).join(' ')

  return (
    <ScrollView contentContainerStyle={e.tela}>
      <View style={e.topo}>
        <View style={e.avatar}><Text style={e.avatarTxt}>{iniciais(exibicao)}</Text></View>
        <View>
          <Text style={e.bemvindo}>Bem vindo</Text>
          <Text style={e.nome} accessibilityRole="header">{dois}</Text>
        </View>
      </View>

      <View style={e.atalhos}>
        <Pressable style={e.atalho} accessibilityRole="button" onPress={() => navigation.navigate('Especialidade')}>
          <Text style={e.atalhoTxt}>Marcar{'\n'}Consulta</Text>
        </Pressable>
        <Pressable style={e.atalho} accessibilityRole="button" onPress={() => navigation.navigate('Triagem')}>
          <Text style={e.atalhoTxt}>Triagem{'\n'}com IA</Text>
        </Pressable>
      </View>
      <Text style={e.triagemSub}>Descreva seus sintomas para a triagem inicial</Text>
      <Pressable style={e.buscar} accessibilityRole="button" accessibilityLabel="Buscar clínica, profissional ou especialidade" onPress={() => navigation.navigate('Buscar')}>
        <Text style={e.buscarTxt}>Buscar clínica, profissional ou especialidade</Text>
      </Pressable>

      <Text style={e.secao} accessibilityRole="header">Sua próxima consulta</Text>
      <Estado carregando={carregando} erro={erro} aoTentar={() => setTentativa((t) => t + 1)} texto="Carregando sua próxima consulta..." />
      {!carregando && !erro && !consulta ? <Text style={e.vazio}>Você ainda não tem consultas marcadas.</Text> : null}
      {consulta ? (
        <View style={e.cartao}>
          <Text style={e.status}>CONFIRMADA</Text>
          <View style={{ flexDirection: 'row', gap: 16 }}>
            <View style={e.data}>
              <Text style={e.dataMes}>{partesData(consulta.inicio).mes}</Text>
              <Text style={e.dataDia}>{partesData(consulta.inicio).dia}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={e.medico}>{consulta.profissional?.nome || 'Profissional não informado'}</Text>
              <Text style={e.txt}>{consulta.especialidade?.nome || 'Especialidade não informada'}</Text>
              <Text style={e.txt}>{partesData(consulta.inicio).hora}</Text>
              <Text style={e.txt}>{consulta.clinica?.nome || 'Unidade não informada'}</Text>
              <Text style={e.txt}>{enderecoClinica(consulta.clinica) || 'Endereço não informado'}</Text>
            </View>
          </View>
        </View>
      ) : null}
    </ScrollView>
  )
}

const e = StyleSheet.create({
  tela: { padding: 24, backgroundColor: cores.branco, flexGrow: 1 },
  topo: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 24 },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: cores.verde, alignItems: 'center', justifyContent: 'center' },
  avatarTxt: { color: cores.branco, fontSize: fonte.corpo, fontWeight: '700' },
  bemvindo: { fontSize: fonte.pequena, color: cores.cinza },
  nome: { fontSize: fonte.titulo, fontWeight: '700', color: cores.verdeEscuro },
  buscar: { minHeight: 56, marginTop: 14, borderWidth: 2, borderColor: cores.verde, borderRadius: raio, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 },
  buscarTxt: { fontSize: fonte.corpo, fontWeight: '700', color: cores.verde, textAlign: 'center' },
  atalhos: { flexDirection: 'row', gap: 14 },
  atalho: { flex: 1, minHeight: 110, backgroundColor: cores.verdeClaro, borderRadius: raio, alignItems: 'center', justifyContent: 'center', padding: 12 },
  atalhoTxt: { fontSize: fonte.corpo, fontWeight: '700', color: cores.verdeEscuro, textAlign: 'center' },
  triagemSub: { fontSize: fonte.pequena, color: cores.cinza, marginTop: 8, marginBottom: 24 },
  secao: { fontSize: fonte.corpo + 2, fontWeight: '700', color: cores.verdeEscuro, marginBottom: 12 },
  vazio: { fontSize: fonte.corpo, color: cores.cinza },
  cartao: { borderWidth: 2, borderColor: cores.verde, borderRadius: raio, padding: 16 },
  status: { alignSelf: 'flex-start', backgroundColor: cores.verde, color: cores.branco, fontWeight: '700', fontSize: fonte.pequena, paddingHorizontal: 10, paddingVertical: 2, borderRadius: 6, marginBottom: 12 },
  data: { width: 64, alignItems: 'center', backgroundColor: cores.verdeClaro, borderRadius: raio, paddingVertical: 8 },
  dataMes: { fontSize: fonte.pequena, fontWeight: '700', color: cores.verdeEscuro },
  dataDia: { fontSize: 28, fontWeight: '700', color: cores.verdeEscuro },
  medico: { fontSize: fonte.corpo, fontWeight: '700', color: cores.preto },
  txt: { fontSize: fonte.pequena + 1, color: cores.cinza },
})
