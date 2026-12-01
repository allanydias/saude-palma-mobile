import { useState } from 'react'
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { cores } from '../tema'

export default function Campo({
  rotulo,
  valor,
  aoMudar,
  placeholder,
  erro,
  senha = false,
  teclado = 'default',
  autoComplete,
  capitalizar = 'none',
  maxLength,
}) {
  const [mostrar, setMostrar] = useState(false)

  return (
    <View style={estilos.campo}>
      <Text style={estilos.rotulo}>{rotulo}</Text>
      <View>
        <TextInput
          style={[estilos.input, senha && estilos.inputSenha, erro && estilos.inputErro]}
          value={valor}
          onChangeText={aoMudar}
          placeholder={placeholder}
          placeholderTextColor={cores.cinzaTexto}
          secureTextEntry={senha && !mostrar}
          keyboardType={teclado}
          autoComplete={autoComplete}
          autoCapitalize={capitalizar}
          autoCorrect={false}
          maxLength={maxLength}
          accessibilityLabel={rotulo}
        />
        {senha && (
          <Pressable
            style={estilos.olho}
            onPress={() => setMostrar(!mostrar)}
            accessibilityRole="button"
            accessibilityLabel={mostrar ? 'Ocultar senha' : 'Mostrar senha'}
          >
            <Text style={estilos.olhoTexto}>{mostrar ? 'Ocultar' : 'Mostrar'}</Text>
          </Pressable>
        )}
      </View>
      {erro ? (
        <Text style={estilos.erro} accessibilityRole="alert">
          {erro}
        </Text>
      ) : null}
    </View>
  )
}

const estilos = StyleSheet.create({
  campo: { marginBottom: 18 },
  rotulo: { fontSize: 20, fontWeight: '600', marginBottom: 8, color: '#000' },
  input: {
    height: 60,
    paddingHorizontal: 18,
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    backgroundColor: cores.campo,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: 10,
  },
  inputSenha: { paddingRight: 100 },
  inputErro: { borderColor: cores.erro, borderWidth: 2 },
  olho: {
    position: 'absolute',
    right: 6,
    top: 0,
    bottom: 0,
    paddingHorizontal: 12,
    justifyContent: 'center',
  },
  olhoTexto: { fontSize: 16, fontWeight: '700', color: cores.verde },
  erro: { marginTop: 6, fontSize: 16, color: cores.erro },
})