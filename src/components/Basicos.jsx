import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { alturaBotao, cores, fonte, raio } from '../theme'

export function BotaoPrincipal({ titulo, aoPressionar, carregando, desabilitado, secundario, perigo }) {
  const inativo = carregando || desabilitado
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={titulo}
      accessibilityState={{ disabled: !!inativo, busy: !!carregando }}
      disabled={inativo}
      onPress={aoPressionar}
      style={[
        e.botao,
        secundario && e.botaoSecundario,
        perigo && e.botaoPerigo,
        inativo && { opacity: 0.6 },
      ]}
    >
      {carregando ? (
        <ActivityIndicator color={secundario ? cores.verde : cores.branco} />
      ) : (
        <Text style={[e.textoBotao, secundario && { color: cores.verde }, perigo && { color: cores.erro }]}>
          {titulo}
        </Text>
      )}
    </Pressable>
  )
}

export function Campo({ rotulo, erro, ...props }) {
  return (
    <View style={{ marginBottom: 16 }}>
      <Text style={e.rotulo}>{rotulo}</Text>
      <TextInput
        accessibilityLabel={rotulo}
        placeholderTextColor={cores.cinza}
        style={[e.campo, erro && { borderColor: cores.erro }]}
        {...props}
      />
      {erro ? <Text style={e.erro} accessibilityLiveRegion="polite">{erro}</Text> : null}
    </View>
  )
}

export function Estado({ carregando, erro, aoTentar, vazio, texto }) {
  if (carregando) {
    return (
      <View style={e.estado} accessibilityLiveRegion="polite">
        <ActivityIndicator size="large" color={cores.verde} />
        <Text style={e.estadoTexto}>{texto || 'Carregando...'}</Text>
      </View>
    )
  }
  if (erro) {
    return (
      <View style={e.estado} accessibilityRole="alert">
        <Text style={[e.estadoTexto, { color: cores.erro }]}>{erro}</Text>
        {aoTentar ? <BotaoPrincipal titulo="Tentar novamente" aoPressionar={aoTentar} secundario /> : null}
      </View>
    )
  }
  if (vazio) return <View style={e.estado}><Text style={e.estadoTexto}>{vazio}</Text></View>
  return null
}

export function Titulo({ children }) {
  return <Text accessibilityRole="header" style={e.titulo}>{children}</Text>
}

const e = StyleSheet.create({
  botao: { minHeight: alturaBotao, backgroundColor: cores.verde, borderRadius: raio, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16, marginBottom: 12 },
  botaoSecundario: { backgroundColor: cores.branco, borderWidth: 2, borderColor: cores.verde },
  botaoPerigo: { backgroundColor: cores.branco, borderWidth: 2, borderColor: cores.erro },
  textoBotao: { color: cores.branco, fontSize: fonte.botao, fontWeight: '700' },
  rotulo: { fontSize: fonte.corpo, color: cores.preto, marginBottom: 6, fontWeight: '600' },
  campo: { minHeight: 56, borderWidth: 2, borderColor: cores.borda, borderRadius: raio, paddingHorizontal: 14, fontSize: fonte.corpo, color: cores.preto, backgroundColor: cores.branco },
  erro: { color: cores.erro, fontSize: fonte.pequena, marginTop: 4 },
  estado: { padding: 24, alignItems: 'center', gap: 12 },
  estadoTexto: { fontSize: fonte.corpo, textAlign: 'center', color: cores.preto },
  titulo: { fontSize: fonte.titulo, fontWeight: '700', color: cores.verdeEscuro, marginBottom: 12 },
})
