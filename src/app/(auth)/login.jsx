import { useState } from 'react'
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useLocalSearchParams, useRouter } from 'expo-router'
import Campo from '@/lib/components/Campo'
import BotaoPrincipal from '@/lib/components/BotaoPrincipal'
import { useAuth } from '@/lib/AuthContext'
import { emailValido } from '@/lib/validacoes'
import { cores } from '@/lib/tema'

export default function Login() {
  const { entrar } = useAuth()
  const router = useRouter()
  const { cadastrado } = useLocalSearchParams()

  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erros, setErros] = useState({})
  const [erroGeral, setErroGeral] = useState('')
  const [carregando, setCarregando] = useState(false)

  function validar() {
    const novos = {}
    if (!email.trim()) novos.email = 'Digite seu e-mail'
    else if (!emailValido(email)) novos.email = 'E-mail inválido'
    if (!senha) novos.senha = 'Digite sua senha'
    return novos
  }

  async function aoEnviar() {
    setErroGeral('')
    const novos = validar()
    setErros(novos)
    if (Object.keys(novos).length > 0) return

    setCarregando(true)
    try {
      // Ao logar, o layout (auth) redireciona sozinho para o início
      await entrar(email.trim(), senha)
    } catch (err) {
      setErroGeral(err.message)
      setCarregando(false)
    }
  }

  return (
    <SafeAreaView style={estilos.tela}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={estilos.conteudo}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={estilos.saudacao}>Bem vindo(a)</Text>
          <Text style={estilos.titulo}>Entrar</Text>
          <Text style={estilos.subtitulo}>Digite seu email e sua senha para entrar</Text>

          {cadastrado ? (
            <Text style={estilos.sucesso} accessibilityRole="alert">
              Conta criada! Entre com seu e-mail e senha.
            </Text>
          ) : null}

          <Campo
            rotulo="Email"
            valor={email}
            aoMudar={setEmail}
            placeholder="Digite seu E-mail"
            erro={erros.email}
            teclado="email-address"
            autoComplete="email"
          />
          <Campo
            rotulo="Senha"
            valor={senha}
            aoMudar={setSenha}
            placeholder="Digita a sua senha"
            erro={erros.senha}
            senha
            autoComplete="password"
          />

          {erroGeral ? (
            <Text style={estilos.erroGeral} accessibilityRole="alert">
              {erroGeral}
            </Text>
          ) : null}

          <BotaoPrincipal titulo="ENTRAR" carregando={carregando} aoPressionar={aoEnviar} />

          <Text style={estilos.rodape}>
            Não possui uma conta?{' '}
            <Text
              style={estilos.link}
              accessibilityRole="link"
              onPress={() => router.push('/cadastro')}
            >
              Criar conta
            </Text>
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: '#fff' },
  conteudo: { padding: 27, paddingBottom: 40 },
  saudacao: { fontSize: 26, fontWeight: '700', textAlign: 'center', color: cores.verde },
  titulo: { marginTop: 36, fontSize: 26, fontWeight: '700' },
  subtitulo: {
    marginTop: 14,
    marginBottom: 32,
    fontSize: 18,
    fontWeight: '700',
    color: cores.cinzaTexto,
  },
  sucesso: {
    marginBottom: 20,
    padding: 14,
    fontSize: 18,
    fontWeight: '600',
    color: cores.verdeEscuro,
    backgroundColor: cores.verdeClaro,
    borderRadius: 10,
  },
  erroGeral: { marginBottom: 16, fontSize: 18, textAlign: 'center', color: cores.erro },
  rodape: {
    marginTop: 28,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '600',
    color: cores.cinzaTexto,
  },
  link: { fontWeight: '700', color: cores.verdeEscuro, textDecorationLine: 'underline' },
})