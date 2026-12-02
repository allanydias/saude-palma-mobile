import { useState } from 'react'
import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { useAuth } from '../hooks/useAuth'
import { BotaoPrincipal, Campo } from '../components/Basicos'
import { cores, fonte } from '../theme'

export default function LoginScreen({ navigation, route }) {
  const { entrar } = useAuth()
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erros, setErros] = useState({})
  const [erroGeral, setErroGeral] = useState('')
  const [carregando, setCarregando] = useState(false)

  async function enviar() {
    const novos = {}
    if (!email.trim()) novos.email = 'Digite seu e-mail'
    else if (!/\S+@\S+\.\S+/.test(email)) novos.email = 'E-mail inválido'
    if (!senha) novos.senha = 'Digite sua senha'
    setErros(novos)
    setErroGeral('')
    if (Object.keys(novos).length) return
    setCarregando(true)
    try {
      await entrar(email.trim(), senha)
    } catch (err) {
      setErroGeral(err?.message || 'Não foi possível entrar. Tente novamente.')
    } finally {
      setCarregando(false)
    }
  }

  return (
    <ScrollView contentContainerStyle={e.tela} keyboardShouldPersistTaps="handled">
      <Text style={e.saudacao}>Bem vindo(a)</Text>
      <Text style={e.titulo} accessibilityRole="header">Entrar</Text>
      <Text style={e.sub}>Digite seu email e sua senha para entrar</Text>
      {route.params?.cadastrado ? (
        <Text style={e.sucesso} accessibilityLiveRegion="polite">Conta criada! Entre com seu e-mail e senha.</Text>
      ) : null}
      <Campo rotulo="Email" value={email} onChangeText={setEmail} placeholder="Digite seu E-mail" keyboardType="email-address" autoCapitalize="none" autoComplete="email" erro={erros.email} />
      <Campo rotulo="Senha" value={senha} onChangeText={setSenha} placeholder="Digite a sua senha" secureTextEntry autoComplete="password" erro={erros.senha} />
      {erroGeral ? <Text style={e.erro} accessibilityRole="alert">{erroGeral}</Text> : null}
      <BotaoPrincipal titulo={carregando ? 'ENTRANDO...' : 'ENTRAR'} aoPressionar={enviar} carregando={carregando} />
      <View style={{ alignItems: 'center', marginTop: 8 }}>
        <Text style={e.rodape}>Não possui uma conta?</Text>
        <BotaoPrincipal titulo="Criar conta" aoPressionar={() => navigation.navigate('Cadastro')} secundario />
      </View>
    </ScrollView>
  )
}

const e = StyleSheet.create({
  tela: { flexGrow: 1, padding: 28, justifyContent: 'center', backgroundColor: cores.branco },
  saudacao: { fontSize: fonte.titulo, fontWeight: '700', color: cores.verde },
  titulo: { fontSize: 34, fontWeight: '700', color: cores.verdeEscuro, marginBottom: 4 },
  sub: { fontSize: fonte.corpo, color: cores.cinza, marginBottom: 24 },
  sucesso: { fontSize: fonte.corpo, color: cores.verde, marginBottom: 16, fontWeight: '600' },
  erro: { fontSize: fonte.corpo, color: cores.erro, marginBottom: 12 },
  rodape: { fontSize: fonte.corpo, color: cores.cinza, marginBottom: 8 },
})
