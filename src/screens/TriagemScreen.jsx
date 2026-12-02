import { useRef, useState } from 'react'
import { FlatList, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { enviarPreTriagem } from '../services/triagemService'
import { BotaoPrincipal } from '../components/Basicos'
import { cores, fonte, raio } from '../theme'

const AVISO = 'Esta é uma orientação inicial e não substitui a avaliação de um profissional de saúde.'

export default function TriagemScreen({ navigation }) {
  const [msgs, setMsgs] = useState([
    { id: 'a0', papel: 'ia', texto: 'Olá! Descreva seus sintomas, há quanto tempo sentem e a intensidade. ' + AVISO },
  ])
  const [texto, setTexto] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState('')
  const [sugestoes, setSugestoes] = useState([])
  const lista = useRef(null)

  async function enviar() {
    const t = texto.trim()
    if (!t || enviando) return
    const hist = msgs.map((m) => ({ papel: m.papel, texto: m.texto }))
    setMsgs((a) => [...a, { id: `u${Date.now()}`, papel: 'usuario', texto: t }])
    setTexto('')
    setErro('')
    setEnviando(true)
    try {
      const r = await enviarPreTriagem(t, hist)
      setMsgs((a) => [...a, { id: `i${Date.now()}`, papel: 'ia', texto: r?.resposta || 'Sem resposta.' }])
      setSugestoes(Array.isArray(r?.especialidades) ? r.especialidades : [])
    } catch (err) {
      setErro(err.message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <KeyboardAvoidingView style={e.tela} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      <FlatList
        ref={lista}
        data={msgs}
        keyExtractor={(m) => m.id}
        onContentSizeChange={() => lista.current?.scrollToEnd({ animated: true })}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
          <View style={[e.bolha, item.papel === 'usuario' ? e.usuario : e.ia]}>
            <Text style={[e.bolhaTxt, item.papel === 'usuario' && { color: cores.branco }]}>{item.texto}</Text>
          </View>
        )}
        ListFooterComponent={
          <View>
            {enviando ? <Text style={e.status} accessibilityLiveRegion="polite">Analisando...</Text> : null}
            {erro ? <Text style={e.erro} accessibilityRole="alert">{erro}</Text> : null}
            {sugestoes.length ? <Text style={e.sug}>Especialidades sugeridas:</Text> : null}
            {sugestoes.map((s) => (
              <BotaoPrincipal key={s.id} titulo={`Agendar ${s.nome}`} aoPressionar={() => navigation.navigate('Unidade', { especialidade: s })} />
            ))}
          </View>
        }
      />
      <View style={e.entrada}>
        <TextInput style={e.campo} value={texto} onChangeText={setTexto} placeholder="Descreva seus sintomas" accessibilityLabel="Descreva seus sintomas" placeholderTextColor={cores.cinza} multiline />
        <Pressable style={[e.enviar, (!texto.trim() || enviando) && { opacity: 0.5 }]} disabled={!texto.trim() || enviando} accessibilityRole="button" accessibilityLabel="Enviar" onPress={enviar}>
          <Text style={e.enviarTxt}>Enviar</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  )
}

const e = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.branco },
  bolha: { maxWidth: '88%', padding: 14, borderRadius: raio, marginBottom: 10 },
  ia: { alignSelf: 'flex-start', backgroundColor: cores.verdeClaro },
  usuario: { alignSelf: 'flex-end', backgroundColor: cores.verde },
  bolhaTxt: { fontSize: fonte.corpo, color: cores.preto },
  status: { fontSize: fonte.pequena, color: cores.cinza, marginBottom: 8 },
  erro: { fontSize: fonte.corpo, color: cores.erro, marginBottom: 8 },
  sug: { fontSize: fonte.corpo, fontWeight: '700', color: cores.verdeEscuro, marginVertical: 8 },
  entrada: { flexDirection: 'row', gap: 8, padding: 12, borderTopWidth: 1, borderColor: cores.borda },
  campo: { flex: 1, minHeight: 56, maxHeight: 120, borderWidth: 2, borderColor: cores.borda, borderRadius: raio, paddingHorizontal: 12, fontSize: fonte.corpo, color: cores.preto },
  enviar: { minWidth: 88, backgroundColor: cores.verde, borderRadius: raio, alignItems: 'center', justifyContent: 'center' },
  enviarTxt: { color: cores.branco, fontSize: fonte.corpo, fontWeight: '700' },
})
