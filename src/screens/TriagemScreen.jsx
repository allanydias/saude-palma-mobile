import { useRef, useState } from 'react'
import { FlatList, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { enviarPreTriagem } from '../services/triagemService'
import { BotaoPrincipal } from '../components/Basicos'
import { cores, fonte, raio } from '../theme'

const AVISO = 'Esta é uma orientação inicial e não substitui a avaliação de um profissional de saúde.'
const FAIXAS = ['Menos de 18 anos', '18 a 29 anos', '30 a 44 anos', '45 a 59 anos', '60 a 74 anos', '75 anos ou mais']
const INTENSIDADES = [
  { valor: 1, rotulo: '1 · Muito leve' },
  { valor: 2, rotulo: '2 · Leve' },
  { valor: 3, rotulo: '3 · Moderada' },
  { valor: 4, rotulo: '4 · Forte' },
  { valor: 5, rotulo: '5 · Muito forte' },
]

// Etapas da conversa: o chatbot pergunta passo a passo e monta o corpo do POST /pre-triagens.
const ETAPAS = [
  { chave: 'descricao', pergunta: 'Olá! Conte como você está se sentindo: quais são os sintomas?', tipo: 'texto', max: 3000, dica: 'Descreva seus sintomas' },
  { chave: 'duracao', pergunta: 'Há quanto tempo isso começou?', tipo: 'texto', max: 120, dica: 'Ex.: 3 dias, 2 semanas' },
  { chave: 'intensidade', pergunta: 'De 1 a 5, qual a intensidade do incômodo?', tipo: 'opcoes', opcoes: INTENSIDADES.map((i) => ({ valor: i.valor, rotulo: i.rotulo })) },
  { chave: 'faixaEtaria', pergunta: 'Qual a sua faixa etária?', tipo: 'opcoes', opcoes: FAIXAS.map((f) => ({ valor: f, rotulo: f })) },
  { chave: 'informacoesExtras', pergunta: 'Quer acrescentar algo? Doenças, remédios ou alergias. Se não, toque em "Não, enviar".', tipo: 'texto', max: 1500, dica: 'Informações complementares', opcional: true },
]

const novaConversa = () => [{ id: 'p0', papel: 'ia', texto: ETAPAS[0].pergunta }]

export default function TriagemScreen({ navigation }) {
  const [msgs, setMsgs] = useState(novaConversa)
  const [etapa, setEtapa] = useState(0)
  const [dados, setDados] = useState({})
  const [texto, setTexto] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState('')
  const [resultado, setResultado] = useState(null)
  const lista = useRef(null)

  const atual = ETAPAS[etapa]
  const concluida = etapa >= ETAPAS.length

  const add = (papel, txt) => setMsgs((a) => [...a, { id: `${papel}${a.length}${Date.now()}`, papel, texto: txt }])

  function responder(valor, rotulo) {
    const novos = { ...dados, [atual.chave]: valor }
    setDados(novos)
    add('usuario', rotulo ?? String(valor))
    setTexto('')
    setErro('')
    const prox = etapa + 1
    setEtapa(prox)
    if (prox < ETAPAS.length) add('ia', ETAPAS[prox].pergunta)
    else analisar(novos)
  }

  async function analisar(corpo) {
    setEnviando(true)
    setErro('')
    try {
      const { informacoesExtras, ...resto } = corpo
      const r = await enviarPreTriagem({
        ...resto,
        ...(informacoesExtras && informacoesExtras.trim() ? { informacoesExtras: informacoesExtras.trim() } : {}),
      })
      setResultado(r)
    } catch (err) {
      setErro(err.message)
    } finally {
      setEnviando(false)
    }
  }

  function reiniciar() {
    setMsgs(novaConversa())
    setEtapa(0)
    setDados({})
    setTexto('')
    setErro('')
    setResultado(null)
  }

  const enviarTexto = () => {
    const t = texto.trim()
    if (t) responder(t, t)
  }

  const especialidades = Array.isArray(resultado?.especialidades) ? resultado.especialidades : []

  return (
    <KeyboardAvoidingView style={e.tela} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      <FlatList
        ref={lista}
        data={msgs}
        keyExtractor={(m) => m.id}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={() => lista.current?.scrollToEnd({ animated: true })}
        contentContainerStyle={{ padding: 16 }}
        ListHeaderComponent={<Text style={e.aviso}>{AVISO}</Text>}
        renderItem={({ item }) => (
          <View style={[e.bolha, item.papel === 'usuario' ? e.usuario : e.ia]}>
            <Text style={[e.bolhaTxt, item.papel === 'usuario' && { color: cores.branco }]}>{item.texto}</Text>
          </View>
        )}
        ListFooterComponent={
          <View>
            {enviando ? <Text style={e.status} accessibilityLiveRegion="polite">Analisando suas informações...</Text> : null}
            {erro ? (
              <View>
                <Text style={e.erro} accessibilityRole="alert">{erro}</Text>
                {concluida ? <BotaoPrincipal titulo="Tentar novamente" aoPressionar={() => analisar(dados)} secundario /> : null}
              </View>
            ) : null}
            {resultado ? (
              <View style={e.resultado} accessibilityLiveRegion="polite">
                <Text style={e.resTitulo}>Orientação inicial</Text>
                <Text style={e.resTxt}>Prioridade: <Text style={e.b}>{resultado.nivelPrioridade}</Text></Text>
                {resultado.resumo ? <Text style={e.resTxt}>{resultado.resumo}</Text> : null}
                <Text style={e.resAviso}>{resultado.aviso || AVISO}</Text>
                <Text style={e.origem}>Resultado gerado por {resultado.origem === 'IA' ? 'IA' : 'modo de apoio (sem IA)'}. Em caso de emergência, ligue 192 (SAMU).</Text>
                {especialidades.length ? (
                  <View>
                    <Text style={e.sug}>Especialidades sugeridas:</Text>
                    {especialidades.map((s) => (
                      <View key={s.id} style={{ marginBottom: 10 }}>
                        <BotaoPrincipal titulo={`Agendar ${s.nome}`} aoPressionar={() => navigation.navigate('Unidade', { especialidade: s })} />
                      </View>
                    ))}
                  </View>
                ) : (
                  <View>
                    <Text style={e.resTxt}>Nenhuma especialidade foi indicada. Veja o catálogo completo.</Text>
                    <BotaoPrincipal titulo="Ver especialidades" aoPressionar={() => navigation.navigate('Especialidade')} />
                  </View>
                )}
                <BotaoPrincipal titulo="Nova triagem" aoPressionar={reiniciar} secundario />
              </View>
            ) : null}
          </View>
        }
      />

      {!concluida && !enviando ? (
        atual.tipo === 'opcoes' ? (
          <View style={e.opcoes}>
            {atual.opcoes.map((o) => (
              <Pressable key={String(o.valor)} style={e.opcao} accessibilityRole="button" accessibilityLabel={o.rotulo} onPress={() => responder(o.valor, o.rotulo)}>
                <Text style={e.opcaoTxt}>{o.rotulo}</Text>
              </Pressable>
            ))}
          </View>
        ) : (
          <View style={e.entradaBloco}>
            {atual.opcional ? (
              <Pressable style={e.pular} accessibilityRole="button" onPress={() => responder('', 'Não, enviar')}>
                <Text style={e.opcaoTxt}>Não, enviar</Text>
              </Pressable>
            ) : null}
            <View style={e.entrada}>
              <TextInput style={e.campo} value={texto} onChangeText={setTexto} maxLength={atual.max} placeholder={atual.dica} accessibilityLabel={atual.dica} placeholderTextColor={cores.cinza} multiline />
              <Pressable style={[e.enviar, !texto.trim() && { opacity: 0.5 }]} disabled={!texto.trim()} accessibilityRole="button" accessibilityLabel="Enviar" onPress={enviarTexto}>
                <Text style={e.enviarTxt}>Enviar</Text>
              </Pressable>
            </View>
          </View>
        )
      ) : null}
    </KeyboardAvoidingView>
  )
}

const e = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.branco },
  aviso: { fontSize: fonte.pequena, color: cores.cinza, marginBottom: 12 },
  bolha: { maxWidth: '88%', padding: 14, borderRadius: raio, marginBottom: 10 },
  ia: { alignSelf: 'flex-start', backgroundColor: cores.verdeClaro },
  usuario: { alignSelf: 'flex-end', backgroundColor: cores.verde },
  bolhaTxt: { fontSize: fonte.corpo, color: cores.preto },
  status: { fontSize: fonte.pequena, color: cores.cinza, marginBottom: 8 },
  erro: { fontSize: fonte.corpo, color: cores.erro, marginBottom: 8 },
  resultado: { borderWidth: 2, borderColor: cores.verde, borderRadius: raio, padding: 16, marginTop: 8 },
  resTitulo: { fontSize: fonte.corpo + 2, fontWeight: '700', color: cores.verdeEscuro, marginBottom: 8 },
  resTxt: { fontSize: fonte.corpo, color: cores.preto, marginBottom: 8 },
  b: { fontWeight: '700' },
  resAviso: { fontSize: fonte.pequena, color: cores.cinza, marginBottom: 6 },
  origem: { fontSize: fonte.pequena, color: cores.cinza, marginBottom: 8 },
  sug: { fontSize: fonte.corpo, fontWeight: '700', color: cores.verdeEscuro, marginVertical: 8 },
  opcoes: { padding: 12, gap: 8, borderTopWidth: 1, borderColor: cores.borda },
  opcao: { minHeight: 52, borderWidth: 2, borderColor: cores.verde, borderRadius: raio, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 },
  pular: { minHeight: 48, borderWidth: 2, borderColor: cores.verde, borderRadius: raio, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  opcaoTxt: { fontSize: fonte.corpo, fontWeight: '700', color: cores.verde },
  entradaBloco: { padding: 12, borderTopWidth: 1, borderColor: cores.borda },
  entrada: { flexDirection: 'row', gap: 8 },
  campo: { flex: 1, minHeight: 56, maxHeight: 120, borderWidth: 2, borderColor: cores.borda, borderRadius: raio, paddingHorizontal: 12, fontSize: fonte.corpo, color: cores.preto },
  enviar: { minWidth: 88, backgroundColor: cores.verde, borderRadius: raio, alignItems: 'center', justifyContent: 'center' },
  enviarTxt: { color: cores.branco, fontSize: fonte.corpo, fontWeight: '700' },
})