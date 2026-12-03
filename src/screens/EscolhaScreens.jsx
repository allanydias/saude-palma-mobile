import { useEffect, useMemo, useState } from 'react'
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { listarClinicas, listarEspecialidades } from '../services/agendamentoService'
import { Estado } from '../components/Basicos'
import { cores, fonte, raio } from '../theme'

const norm = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

function ListaEscolha({ subtitulo, etapa, carregar, rotuloBusca, vazio, aoSelecionar }) {
  const [opcoes, setOpcoes] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [busca, setBusca] = useState('')
  const [tentativa, setTentativa] = useState(0)

  useEffect(() => {
    let ativa = true
    setCarregando(true)
    setErro('')
    carregar()
      .then((r) => ativa && setOpcoes(r.filter((i) => i.ativo !== false)))
      .catch((err) => ativa && setErro(err.message))
      .finally(() => ativa && setCarregando(false))
    return () => { ativa = false }
  }, [tentativa])

  const filtradas = useMemo(
    () => opcoes.filter((o) => norm(o.nome).includes(norm(busca))),
    [opcoes, busca]
  )

  return (
    <View style={e.tela}>
      <Text style={e.sub} accessibilityRole="header">{subtitulo}</Text>
      <Text style={e.etapa} accessibilityLabel={`Etapa ${etapa} de 3`}>Etapa {etapa} de 3</Text>
      <TextInput style={e.busca} placeholder={rotuloBusca} accessibilityLabel={rotuloBusca} placeholderTextColor={cores.cinza} value={busca} onChangeText={setBusca} />
      <Estado carregando={carregando} erro={erro} aoTentar={() => setTentativa((t) => t + 1)} />
      {!carregando && !erro ? (
        <FlatList
          data={filtradas}
          keyExtractor={(i) => String(i.id)}
          ListEmptyComponent={<Estado vazio={vazio} />}
          renderItem={({ item }) => (
            <Pressable style={e.item} accessibilityRole="button" onPress={() => aoSelecionar(item)}>
              <Text style={e.itemTxt}>{item.nome}</Text>
              {item.bairro || item.logradouro ? <Text style={e.itemSub}>{[item.logradouro, item.bairro].filter(Boolean).join(', ')}</Text> : null}
            </Pressable>
          )}
        />
      ) : null}
    </View>
  )
}

export function EscolherEspecialidadeScreen({ navigation }) {
  return (
    <ListaEscolha
      subtitulo="Escolher especialidade"
      etapa={1}
      carregar={listarEspecialidades}
      rotuloBusca="Pesquisar especialidade"
      vazio="Nenhuma especialidade encontrada."
      aoSelecionar={(especialidade) => navigation.navigate('Unidade', { especialidade })}
    />
  )
}

export function EscolherUnidadeScreen({ navigation, route }) {
  const { especialidade } = route.params
  return (
    <ListaEscolha
      subtitulo={`Escolher unidade para ${especialidade.nome}`}
      etapa={2}
      carregar={listarClinicas}
      rotuloBusca="Pesquisar unidade"
      vazio="Nenhuma unidade encontrada."
      aoSelecionar={(unidade) => navigation.navigate('Horario', { especialidade, unidade })}
    />
  )
}

const e = StyleSheet.create({
  tela: { flex: 1, padding: 24, backgroundColor: cores.branco },
  sub: { fontSize: fonte.corpo + 2, fontWeight: '700', color: cores.verdeEscuro },
  etapa: { fontSize: fonte.pequena, color: cores.cinza, marginBottom: 12 },
  busca: { minHeight: 56, borderWidth: 2, borderColor: cores.borda, borderRadius: raio, paddingHorizontal: 14, fontSize: fonte.corpo, marginBottom: 12, color: cores.preto },
  item: { minHeight: 64, justifyContent: 'center', paddingVertical: 12, paddingHorizontal: 16, borderRadius: raio, backgroundColor: cores.verdeClaro, marginBottom: 10 },
  itemTxt: { fontSize: fonte.corpo, fontWeight: '700', color: cores.verdeEscuro },
  itemSub: { fontSize: fonte.pequena, color: cores.cinza },
})
