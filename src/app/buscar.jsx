import { useMemo, useState } from 'react'
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { Redirect, useRouter } from 'expo-router'
import { useAuth } from '@/lib/AuthContext'
import { cores } from '@/lib/tema'
import { especialidades, unidades } from '@/lib/mocks/catalogo'

const normalizar = (texto) =>
  String(texto || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

export default function Buscar() {
  const router = useRouter()
  const { usuario, carregando } = useAuth()
  const [termo, setTermo] = useState('')

  const especialidadesFiltradas = useMemo(() => {
    const busca = normalizar(termo.trim())
    return especialidades.filter((item) => normalizar(item.nome).includes(busca))
  }, [termo])

  const unidadesFiltradas = useMemo(() => {
    const busca = normalizar(termo.trim())
    return unidades.filter((item) =>
      normalizar(`${item.nome} ${item.endereco}`).includes(busca)
    )
  }, [termo])

  const opcoes = [
    ...especialidadesFiltradas.map((item) => ({
      id: `especialidade-${item.id}`,
      tipo: 'especialidade',
      titulo: item.nome,
      subtitulo: 'Especialidade',
      valor: item,
    })),
    ...unidadesFiltradas.map((item) => ({
      id: `unidade-${item.id}`,
      tipo: 'unidade',
      titulo: item.nome,
      subtitulo: item.endereco,
      valor: item,
    })),
  ]

  if (carregando) return null
  if (!usuario) return <Redirect href="/login" />

  function selecionar(opcao) {
    if (opcao.tipo === 'especialidade') {
      router.push({
        pathname: '/agendar/unidade',
        params: { especialidadeId: String(opcao.valor.id) },
      })
    } else {
      router.push('/agendar/especialidade')
    }
  }

  return (
    <SafeAreaView style={estilos.tela}>
      <View style={estilos.topo}>
        <Pressable onPress={() => router.back()} style={estilos.voltar} accessibilityRole="button" accessibilityLabel="Voltar">
          <Ionicons name="arrow-back" size={30} color="#000" />
        </Pressable>
        <Text style={estilos.titulo}>BUSCAR</Text>
      </View>

      <View style={estilos.busca}>
        <Ionicons name="search-outline" size={22} color={cores.cinzaTexto} />
        <TextInput
          value={termo}
          onChangeText={setTermo}
          placeholder="Clínica ou especialidade"
          placeholderTextColor={cores.cinzaTexto}
          style={estilos.input}
          autoCorrect={false}
        />
      </View>

      <FlatList
        data={opcoes}
        keyExtractor={(item) => item.id}
        contentContainerStyle={estilos.lista}
        ListEmptyComponent={<Text style={estilos.vazio}>Nenhum resultado encontrado.</Text>}
        renderItem={({ item }) => (
          <Pressable style={estilos.item} onPress={() => selecionar(item)} accessibilityRole="button">
            <View style={{ flex: 1 }}>
              <Text style={estilos.itemTitulo}>{item.titulo}</Text>
              <Text style={estilos.itemSub}>{item.subtitulo}</Text>
            </View>
            <Ionicons name="chevron-forward" size={26} color={cores.verde} />
          </Pressable>
        )}
      />
    </SafeAreaView>
  )
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: '#fff' },
  topo: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingTop: 8 },
  voltar: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  titulo: { fontSize: 24, fontWeight: '700', color: cores.verde },
  busca: { height: 56, marginHorizontal: 24, marginTop: 18, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: cores.campo, borderRadius: 10 },
  input: { flex: 1, fontSize: 18, color: '#000' },
  lista: { padding: 24, gap: 12 },
  item: { minHeight: 68, padding: 16, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: cores.borda, borderRadius: 10 },
  itemTitulo: { fontSize: 20, fontWeight: '700' },
  itemSub: { marginTop: 4, fontSize: 16, color: cores.cinzaTexto },
  vazio: { marginTop: 20, fontSize: 18, textAlign: 'center', color: cores.cinzaTexto },
})
