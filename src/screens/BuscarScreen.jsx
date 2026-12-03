import { useEffect, useMemo, useState } from 'react'
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { listarClinicas, listarEspecialidades, listarProfissionais } from '../services/agendamentoService'
import { Estado } from '../components/Basicos'
import { cores, fonte, raio } from '../theme'

const norm = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

// Pesquisa unificada de especialidades, clínicas e profissionais (API real).
// Ideia da tela de busca do Vinicius (T26), adaptada ao React Navigation e à API.
export default function BuscarScreen({ navigation }) {
  const [dados, setDados] = useState({ esp: [], cli: [], prof: [] })
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [termo, setTermo] = useState('')
  const [tentativa, setTentativa] = useState(0)

  useEffect(() => {
    let ativa = true
    setCarregando(true)
    setErro('')
    Promise.all([listarEspecialidades(), listarClinicas(), listarProfissionais()])
      .then(([esp, cli, prof]) => ativa && setDados({
        esp: esp.filter((i) => i.ativo !== false),
        cli: cli.filter((i) => i.ativo !== false),
        prof: prof.filter((i) => i.ativo !== false),
      }))
      .catch((err) => ativa && setErro(err.message))
      .finally(() => ativa && setCarregando(false))
    return () => { ativa = false }
  }, [tentativa])

  const opcoes = useMemo(() => {
    const b = norm(termo.trim())
    const nomeEsp = (id) => dados.esp.find((x) => x.id === id)?.nome
    return [
      ...dados.esp.filter((i) => norm(i.nome).includes(b)).map((i) => ({
        chave: `e-${i.id}`, tipo: 'especialidade', titulo: i.nome, sub: 'Especialidade', valor: i,
      })),
      ...dados.cli.filter((i) => norm(`${i.nome} ${i.logradouro} ${i.bairro}`).includes(b)).map((i) => ({
        chave: `c-${i.id}`, tipo: 'clinica', titulo: i.nome,
        sub: [i.logradouro, i.bairro].filter(Boolean).join(', ') || 'Unidade', valor: i,
      })),
      ...dados.prof.filter((i) => norm(`${i.nome} ${nomeEsp(i.especialidadeId)}`).includes(b)).map((i) => ({
        chave: `p-${i.id}`, tipo: 'profissional', titulo: i.nome,
        sub: nomeEsp(i.especialidadeId) || 'Profissional', valor: i,
      })),
    ]
  }, [dados, termo])

  function selecionar(o) {
    if (o.tipo === 'especialidade') return navigation.navigate('Unidade', { especialidade: o.valor })
    if (o.tipo === 'profissional') {
      const esp = dados.esp.find((x) => x.id === o.valor.especialidadeId)
      if (esp) return navigation.navigate('Unidade', { especialidade: esp })
    }
    // Clínica (ou profissional sem especialidade conhecida): escolhe a especialidade primeiro
    navigation.navigate('Especialidade')
  }

  return (
    <View style={e.tela}>
      <TextInput
        style={e.busca}
        placeholder="Clínica, profissional ou especialidade"
        accessibilityLabel="Pesquisar clínica, profissional ou especialidade"
        placeholderTextColor={cores.cinza}
        value={termo}
        onChangeText={setTermo}
        autoCorrect={false}
      />
      <Estado carregando={carregando} erro={erro} aoTentar={() => setTentativa((t) => t + 1)} texto="Carregando..." />
      {!carregando && !erro ? (
        <FlatList
          data={opcoes}
          keyExtractor={(i) => i.chave}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={<Estado vazio="Nenhum resultado encontrado." />}
          renderItem={({ item }) => (
            <Pressable style={e.item} accessibilityRole="button" onPress={() => selecionar(item)}>
              <Text style={e.itemTxt}>{item.titulo}</Text>
              <Text style={e.itemSub}>{item.sub}</Text>
            </Pressable>
          )}
        />
      ) : null}
    </View>
  )
}

const e = StyleSheet.create({
  tela: { flex: 1, padding: 24, backgroundColor: cores.branco },
  busca: { minHeight: 56, borderWidth: 2, borderColor: cores.borda, borderRadius: raio, paddingHorizontal: 14, fontSize: fonte.corpo, marginBottom: 12, color: cores.preto },
  item: { minHeight: 64, justifyContent: 'center', paddingVertical: 12, paddingHorizontal: 16, borderRadius: raio, backgroundColor: cores.verdeClaro, marginBottom: 10 },
  itemTxt: { fontSize: fonte.corpo, fontWeight: '700', color: cores.verdeEscuro },
  itemSub: { fontSize: fonte.pequena, color: cores.cinza },
})
