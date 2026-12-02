import { useCallback, useMemo, useState } from 'react'
import { Alert, FlatList, StyleSheet, Text, TextInput, View } from 'react-native'
import { useFocusEffect } from '@react-navigation/native'
import { useAuth } from '../hooks/useAuth'
import { cancelarConsulta, listarConsultasComDetalhes } from '../services/agendamentoService'
import { BotaoPrincipal, Estado, Titulo } from '../components/Basicos'
import { dataHoraCurta, enderecoClinica, iniciais } from '../utils/datas'
import { cores, fonte, raio } from '../theme'

const norm = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

export default function ConsultasScreen() {
  const { usuario } = useAuth()
  const [itens, setItens] = useState([])
  const [busca, setBusca] = useState('')
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [erroCancel, setErroCancel] = useState('')
  const [cancelando, setCancelando] = useState(null)
  const [tentativa, setTentativa] = useState(0)

  useFocusEffect(
    useCallback(() => {
      let ativa = true
      setCarregando(true)
      setErro('')
      listarConsultasComDetalhes()
        .then((r) => ativa && setItens(r))
        .catch((err) => ativa && setErro(err.message))
        .finally(() => ativa && setCarregando(false))
      return () => { ativa = false }
    }, [tentativa])
  )

  const filtradas = useMemo(() => {
    const t = norm(busca.trim())
    return itens
      .filter((i) => !t || [i.profissional?.nome, i.especialidade?.nome, i.clinica?.nome, i.status, i.codigoConfirmacao].map(norm).some((v) => v.includes(t)))
      .sort((a, b) => {
        const ca = a.status === 'CANCELADO', cb = b.status === 'CANCELADO'
        if (ca !== cb) return Number(ca) - Number(cb)
        return new Date(a.inicio) - new Date(b.inicio)
      })
  }, [busca, itens])

  function cancelar(item) {
    Alert.alert('Cancelar consulta', `Deseja cancelar a consulta de ${dataHoraCurta(item.inicio)}?`, [
      { text: 'Não', style: 'cancel' },
      {
        text: 'Sim, cancelar',
        style: 'destructive',
        onPress: async () => {
          setCancelando(item.id)
          setErroCancel('')
          try {
            const atualizado = await cancelarConsulta(item.id)
            setItens((a) => a.map((c) => (c.id === item.id ? { ...c, ...atualizado } : c)))
          } catch (err) {
            setErroCancel(err.message)
          } finally {
            setCancelando(null)
          }
        },
      },
    ])
  }

  return (
    <View style={e.tela}>
      <Titulo>Consultas</Titulo>
      <TextInput style={e.busca} placeholder="Pesquisar consulta" accessibilityLabel="Pesquisar consulta" placeholderTextColor={cores.cinza} value={busca} onChangeText={setBusca} />
      {erroCancel ? <Text style={e.erro} accessibilityRole="alert">{erroCancel}</Text> : null}
      <Estado carregando={carregando} erro={erro} aoTentar={() => setTentativa((t) => t + 1)} texto="Carregando consultas..." />
      {!carregando && !erro ? (
        <FlatList
          data={filtradas}
          keyExtractor={(i) => String(i.id)}
          ListEmptyComponent={<Estado vazio={itens.length ? 'Nenhuma consulta corresponde à pesquisa.' : 'Você ainda não tem consultas agendadas.'} />}
          renderItem={({ item }) => {
            const cancelada = item.status === 'CANCELADO'
            const realizada = item.status === 'REALIZADO'
            const futura = new Date(item.inicio).getTime() > Date.now()
            return (
              <View style={[e.card, cancelada && { borderColor: cores.erro }]}>
                <Text style={[e.status, { color: cancelada ? cores.erro : cores.verde }]}>
                  {cancelada ? 'CANCELADA' : realizada ? 'REALIZADA' : 'CONFIRMADA'} · {dataHoraCurta(item.inicio)}
                </Text>
                <View style={{ flexDirection: 'row', gap: 12, marginVertical: 8 }}>
                  <View style={e.avatar}><Text style={e.avatarTxt}>{iniciais(item.profissional?.nome)}</Text></View>
                  <View style={{ flex: 1 }}>
                    <Text style={e.nome}>{item.profissional?.nome || 'Profissional não informado'}</Text>
                    <Text style={e.txt}>{item.especialidade?.nome || 'Especialidade não informada'}</Text>
                  </View>
                </View>
                <Text style={e.txt}><Text style={e.b}>Paciente: </Text>{usuario?.nome || 'Paciente'}</Text>
                <Text style={e.txt}><Text style={e.b}>Clínica: </Text>{item.clinica?.nome || 'Unidade não informada'}</Text>
                <Text style={e.txt}><Text style={e.b}>Endereço: </Text>{enderecoClinica(item.clinica) || 'Endereço não informado'}</Text>
                <Text style={e.txt}><Text style={e.b}>Código: </Text>{item.codigoConfirmacao || '—'}</Text>
                {!cancelada && futura ? (
                  <View style={{ marginTop: 12 }}>
                    <BotaoPrincipal titulo={cancelando === item.id ? 'CANCELANDO...' : 'CANCELAR CONSULTA'} aoPressionar={() => cancelar(item)} carregando={cancelando === item.id} perigo />
                  </View>
                ) : null}
              </View>
            )
          }}
        />
      ) : null}
    </View>
  )
}

const e = StyleSheet.create({
  tela: { flex: 1, padding: 24, backgroundColor: cores.branco },
  busca: { minHeight: 56, borderWidth: 2, borderColor: cores.borda, borderRadius: raio, paddingHorizontal: 14, fontSize: fonte.corpo, marginBottom: 12, color: cores.preto },
  erro: { color: cores.erro, fontSize: fonte.corpo, marginBottom: 8 },
  card: { borderWidth: 2, borderColor: cores.verde, borderRadius: raio, padding: 16, marginBottom: 14 },
  status: { fontSize: fonte.pequena, fontWeight: '700' },
  avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: cores.verdeClaro, alignItems: 'center', justifyContent: 'center' },
  avatarTxt: { fontWeight: '700', color: cores.verdeEscuro },
  nome: { fontSize: fonte.corpo, fontWeight: '700' },
  txt: { fontSize: fonte.pequena + 1, color: cores.cinza, marginBottom: 2 },
  b: { fontWeight: '700', color: cores.preto },
})
