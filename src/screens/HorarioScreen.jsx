import { useEffect, useState } from 'react'
import { ScrollView, StyleSheet, Text, Pressable, View } from 'react-native'
import Calendario from '../components/Calendario'
import { BotaoPrincipal, Estado } from '../components/Basicos'
import { agendarConsulta, listarDisponibilidades, listarProfissionais } from '../services/agendamentoService'
import { dataIsoLocal } from '../utils/datas'
import { cores, fonte, raio } from '../theme'

export default function HorarioScreen({ navigation, route }) {
  const { especialidade, unidade } = route.params
  const [data, setData] = useState(() => dataIsoLocal())
  const [profissionais, setProfissionais] = useState([])
  const [horarios, setHorarios] = useState([])
  const [escolhido, setEscolhido] = useState(null)
  const [filtroProf, setFiltroProf] = useState(null)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [erroAg, setErroAg] = useState('')
  const [confirmando, setConfirmando] = useState(false)
  const [tentativa, setTentativa] = useState(0)

  useEffect(() => {
    listarProfissionais().then(setProfissionais).catch(() => {})
  }, [])

  useEffect(() => {
    let ativa = true
    setCarregando(true)
    setErro('')
    setEscolhido(null)
    setFiltroProf(null)
    listarDisponibilidades({ data, clinicaId: unidade.id, especialidadeId: especialidade.id })
      .then((r) => ativa && setHorarios(r))
      .catch((err) => ativa && setErro(err.message))
      .finally(() => ativa && setCarregando(false))
    return () => { ativa = false }
  }, [data, tentativa])

  const nomeProf = (id) => profissionais.find((p) => p.id === id)?.nome

  // Profissionais que têm horário na data escolhida (para o filtro)
  const idsProf = [...new Set(horarios.map((h) => h.profissionalId).filter((id) => id != null))]
  const horariosVisiveis = filtroProf == null ? horarios : horarios.filter((h) => h.profissionalId === filtroProf)

  function escolherFiltro(id) {
    setFiltroProf(id)
    if (escolhido && id != null && escolhido.profissionalId !== id) setEscolhido(null)
  }

  async function confirmar() {
    if (!escolhido) return
    setConfirmando(true)
    setErroAg('')
    try {
      const agendamento = await agendarConsulta(escolhido)
      navigation.replace('Confirmacao', {
        agendamento,
        profissionalNome:
          nomeProf(agendamento.profissionalId ?? escolhido.profissionalId) ??
          escolhido.profissionalNome,
        unidadeNome: escolhido.clinicaNome || unidade.nome,
        especialidadeNome: escolhido.especialidadeNome || especialidade.nome,
      })
    } catch (err) {
      setErroAg(err.message)
      setEscolhido(null)
      setTentativa((t) => t + 1)
    } finally {
      setConfirmando(false)
    }
  }

  return (
    <ScrollView contentContainerStyle={e.tela}>
      <Text style={e.sub}>{especialidade.nome} · {unidade.nome}</Text>
      <Text style={e.etapa}>Etapa 3 de 3 · Selecione data e horário</Text>
      <Calendario data={data} aoMudarData={(d) => { setData(d); setErroAg('') }} />
      <Text style={e.secao} accessibilityRole="header">Horários disponíveis</Text>
      <Estado carregando={carregando} erro={erro} aoTentar={() => setTentativa((t) => t + 1)} texto="Buscando horários..." />
      {!carregando && !erro && horarios.length === 0 ? (
        <Text style={e.vazio}>Não há horários disponíveis nesta data.</Text>
      ) : null}
      {idsProf.length > 1 ? (
        <View accessibilityRole="radiogroup" style={e.filtro}>
          <Text style={e.filtroRot}>Profissional</Text>
          <View style={e.chips}>
            {[null, ...idsProf].map((id) => {
              const sel = filtroProf === id
              const disponibilidadeDoProfissional = horarios.find((h) => h.profissionalId === id)
              const nome = id == null
                ? 'Todos'
                : nomeProf(id) || disponibilidadeDoProfissional?.profissionalNome || `Profissional ${id}`
              return (
                <Pressable key={String(id)} accessibilityRole="radio" accessibilityState={{ selected: sel }} onPress={() => escolherFiltro(id)} style={[e.chip, sel && e.chipSel]}>
                  <Text style={[e.chipTxt, sel && { color: cores.branco }]}>{nome}</Text>
                </Pressable>
              )
            })}
          </View>
        </View>
      ) : null}
      <View style={e.horarios}>
        {horariosVisiveis.map((h) => {
          const sel = escolhido?.id === h.id
          return (
            <Pressable key={h.id} accessibilityRole="button" accessibilityState={{ selected: sel }} onPress={() => { setEscolhido(h); setErroAg('') }} style={[e.horario, sel && e.horarioSel]}>
              <Text style={[e.horarioTxt, sel && { color: cores.branco }]}>{String(h.horaInicio).slice(0, 5)}</Text>
              {(nomeProf(h.profissionalId) || h.profissionalNome) ? (
                <Text style={[e.horarioProf, sel && { color: cores.branco }]}>
                  {nomeProf(h.profissionalId) || h.profissionalNome}
                </Text>
              ) : null}
            </Pressable>
          )
        })}
      </View>
      {erroAg ? <Text style={e.erro} accessibilityRole="alert">{erroAg}</Text> : null}
      <BotaoPrincipal titulo={confirmando ? 'CONFIRMANDO...' : 'CONFIRMAR AGENDAMENTO'} aoPressionar={confirmar} carregando={confirmando} desabilitado={!escolhido} />
    </ScrollView>
  )
}

const e = StyleSheet.create({
  tela: { padding: 24, backgroundColor: cores.branco },
  sub: { fontSize: fonte.corpo + 2, fontWeight: '700', color: cores.verdeEscuro },
  etapa: { fontSize: fonte.pequena, color: cores.cinza, marginBottom: 12 },
  secao: { fontSize: fonte.corpo + 2, fontWeight: '700', color: cores.verdeEscuro, marginTop: 16, marginBottom: 8 },
  vazio: { fontSize: fonte.corpo, color: cores.cinza, marginBottom: 12 },
  horarios: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 16 },
  horario: { minWidth: 110, minHeight: 56, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: cores.verde, borderRadius: raio },
  horarioSel: { backgroundColor: cores.verde },
  horarioTxt: { fontSize: fonte.corpo, fontWeight: '700', color: cores.verde },
  filtro: { marginBottom: 12 },
  filtroRot: { fontSize: fonte.pequena, fontWeight: '700', color: cores.verdeEscuro, marginBottom: 6 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { minHeight: 44, paddingHorizontal: 14, justifyContent: 'center', borderWidth: 2, borderColor: cores.verde, borderRadius: 22 },
  chipSel: { backgroundColor: cores.verde },
  chipTxt: { fontSize: fonte.pequena, fontWeight: '700', color: cores.verde },
  horarioProf: { fontSize: 13, color: cores.cinza },
  erro: { fontSize: fonte.corpo, color: cores.erro, marginBottom: 12 },
})
