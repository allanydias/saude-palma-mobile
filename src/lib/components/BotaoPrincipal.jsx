import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native'
import { cores } from '../tema'

export default function BotaoPrincipal({ titulo, aoPressionar, carregando = false }) {
  return (
    <Pressable
      onPress={aoPressionar}
      disabled={carregando}
      accessibilityRole="button"
      accessibilityState={{ disabled: carregando }}
      style={({ pressed }) => [estilos.botao, (pressed || carregando) && estilos.opaco]}
    >
      {carregando ? (
        <ActivityIndicator color="#fff" />
      ) : (
        <Text style={estilos.texto}>{titulo}</Text>
      )}
    </Pressable>
  )
}

const estilos = StyleSheet.create({
  botao: {
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: cores.verde,
    borderRadius: 10,
  },
  opaco: { opacity: 0.7 },
  texto: { fontSize: 22, fontWeight: '700', color: '#fff' },
})