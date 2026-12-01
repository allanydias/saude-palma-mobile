import { useMemo, useState } from 'react'
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { useRouter } from 'expo-router'
import { cores } from '../tema'

const semAcento = (texto) =>
  texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

export default function ListaEscolha({
  titulo,
  subtitulo,
  etapa,
  totalEtapas = 5,
  opcoes,
  carregando,
  rotuloBusca,
  mensagemVazia,
  aoEscolher,
}) {
  const router = useRouter()
  const [busca, setBusca] = useState('')

  const filtradas = useMemo(() => {
    const termo = semAcento(busca.trim())
    if (!termo) return opcoes
    return opcoes.filter((o) => semAcento(o.titulo).includes(termo))
  }, [busca, opcoes])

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
        <Text style={estilos.titulo}>{titulo}</Text>
      </View>

      <Text style={estilos.subtitulo}>{subtitulo}</Text>

      <View
        style={estilos.etapas}
        accessibilityRole="progressbar"
        accessibilityLabel={`Etapa ${etapa} de ${totalEtapas}`}
      >
        {Array.from({ length: totalEtapas }, (_, i) => (
          <View key={i} style={[estilos.etapa, i < etapa && estilos.etapaAtiva]} />
        ))}
      </View>

      <View style={estilos.busca}>
        <Ionicons name="search-outline" size={22} color={cores.cinzaTexto} />
        <TextInput
          style={estilos.buscaInput}
          value={busca}
          onChangeText={setBusca}
          placeholder={rotuloBusca}
          placeholderTextColor={cores.cinzaTexto}
          accessibilityLabel={rotuloBusca}
          autoCorrect={false}
        />
      </View>

      {carregando ? (
        <ActivityIndicator size="large" color={cores.verde} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={filtradas}
          keyExtractor={(o) => String(o.id)}
          contentContainerStyle={estilos.lista}
          ListEmptyComponent={<Text style={estilos.vazio}>{mensagemVazia}</Text>}
          renderItem={({ item }) => (
            <Pressable
              style={estilos.item}
              onPress={() => aoEscolher(item)}
              accessibilityRole="button"
              accessibilityLabel={item.titulo}
            >
              <View style={{ flex: 1 }}>
                <Text style={estilos.itemTitulo}>{item.titulo}</Text>
                {item.subtitulo ? (
                  <Text style={estilos.itemSub}>{item.subtitulo}</Text>
                ) : null}
              </View>
              <Ionicons name="chevron-forward" size={26} color={cores.verde} />
            </Pressable>
          )}
        />
      )}
    </SafeAreaView>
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
  busca: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 56,
    marginHorizontal: 24,
    marginTop: 18,
    paddingHorizontal: 16,
    backgroundColor: cores.campo,
    borderRadius: 10,
  },
  buscaInput: { flex: 1, fontSize: 18, fontWeight: '600', color: '#000' },
  lista: { padding: 24, paddingBottom: 40, gap: 12 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 68,
    paddingVertical: 12,
    paddingHorizontal: 18,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: 10,
  },
  itemTitulo: { fontSize: 20, fontWeight: '700' },
  itemSub: { marginTop: 4, fontSize: 16, color: cores.cinzaTexto },
  vazio: { marginTop: 20, fontSize: 18, textAlign: 'center', color: cores.cinzaTexto },
})