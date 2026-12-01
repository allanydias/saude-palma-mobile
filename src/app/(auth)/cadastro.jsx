import { useState } from 'react'
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter } from 'expo-router'
import Campo from '@/lib/components/Campo'
import BotaoPrincipal from '@/lib/components/BotaoPrincipal'
import { cadastrar } from '@/lib/authService'
import {
  mascaraCpf,
  mascaraData,
  mascaraTelefone,
  somenteDigitos,
  dataParaIso,
} from '@/lib/formatadores'
import { cpfValido, dataValida, emailValido } from '@/lib/validacoes'
import { cores } from '@/lib/tema'

const formInicial = {
  nome: '',
  cpf: '',
  dataNascimento: '',
  senha: '',
  email: '',
  telefone: '',
}

export default function Cadastro() {
  const router = useRouter()
  const [form, setForm] = useState(formInicial)
  const [erros, setErros] = useState({})
  const [erroGeral, setErroGeral] = useState('')
  const [carregando, setCarregando] = useState(false)

  function atualizar(campo, valor) {
    setForm((atual) => ({ ...atual, [campo]: valor }))
  }

  function validar() {
    const novos = {}
    if (form.nome.trim().split(/\s+/).length < 2) {
      novos.nome = 'Digite seu nome completo'
    }
    if (!cpfValido(form.cpf)) novos.cpf = 'CPF inválido'
    if (!dataValida(form.dataNascimento)) {
      novos.dataNascimento = 'Data inválida (dd/mm/aaaa)'
    }
    if (form.senha.length < 6) {
      novos.senha = 'A senha precisa ter pelo menos 6 caracteres'
    }
    if (!emailValido(form.email)) novos.email = 'E-mail inválido'
    if (somenteDigitos(form.telefone).length < 10) {
      novos.telefone = 'Telefone inválido'
    }
    return novos
  }

  async function aoEnviar() {
    setErroGeral('')
    const novos = validar()
    setErros(novos)
    if (Object.keys(novos).length > 0) return

    setCarregando(true)
    try {
      await cadastrar({
        nome: form.nome.trim(),
        cpf: somenteDigitos(form.cpf),
        dataNascimento: dataParaIso(form.dataNascimento),
        telefone: somenteDigitos(form.telefone),
        email: form.email.trim(),
        senha: form.senha,
      })
      router.replace({ pathname: '/login', params: { cadastrado: '1' } })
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
          <Text style={estilos.titulo}>Criar sua conta</Text>

          <Campo
            rotulo="Nome completo"
            valor={form.nome}
            aoMudar={(v) => atualizar('nome', v)}
            placeholder="Digite seu nome completo"
            erro={erros.nome}
            autoComplete="name"
            capitalizar="words"
          />
          <Campo
            rotulo="CPF"
            valor={form.cpf}
            aoMudar={(v) => atualizar('cpf', mascaraCpf(v))}
            placeholder="000.000.000-00"
            erro={erros.cpf}
            teclado="number-pad"
          />
          <Campo
            rotulo="Data de nascimento"
            valor={form.dataNascimento}
            aoMudar={(v) => atualizar('dataNascimento', mascaraData(v))}
            placeholder="dd/mm/aaaa"
            erro={erros.dataNascimento}
            teclado="number-pad"
          />
          <Campo
            rotulo="Senha"
            valor={form.senha}
            aoMudar={(v) => atualizar('senha', v)}
            placeholder="Digite sua senha"
            erro={erros.senha}
            senha
            autoComplete="password-new"
          />
          <Campo
            rotulo="Email"
            valor={form.email}
            aoMudar={(v) => atualizar('email', v)}
            placeholder="Digite seu E-mail"
            erro={erros.email}
            teclado="email-address"
            autoComplete="email"
          />
          <Campo
            rotulo="Número de telefone"
            valor={form.telefone}
            aoMudar={(v) => atualizar('telefone', mascaraTelefone(v))}
            placeholder="Digite seu número de celular"
            erro={erros.telefone}
            teclado="phone-pad"
            autoComplete="tel"
          />

          {erroGeral ? (
            <Text style={estilos.erroGeral} accessibilityRole="alert">
              {erroGeral}
            </Text>
          ) : null}

          <BotaoPrincipal titulo="CRIAR CONTA" carregando={carregando} aoPressionar={aoEnviar} />

          <Text style={estilos.rodape}>
            Já possui uma conta?{' '}
            <Text
              style={estilos.link}
              accessibilityRole="link"
              onPress={() => router.replace('/login')}
            >
              Entrar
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
  titulo: {
    marginBottom: 32,
    fontSize: 26,
    fontWeight: '700',
    textAlign: 'center',
    color: cores.verde,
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