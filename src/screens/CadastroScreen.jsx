import { useState } from 'react'
import { ScrollView, StyleSheet, Text } from 'react-native'
import { cadastrar } from '../services/authService'
import { mascaraCpf, mascaraData, mascaraTelefone, somenteDigitos, dataParaIso } from '../utils/formatadores'
import { cpfValido, dataValida, emailValido } from '../utils/validacoes'
import { BotaoPrincipal, Campo, Titulo } from '../components/Basicos'
import { cores, fonte } from '../theme'

const inicial = { nome: '', cpf: '', dataNascimento: '', senha: '', email: '', telefone: '' }

export default function CadastroScreen({ navigation }) {
  const [form, setForm] = useState(inicial)
  const [erros, setErros] = useState({})
  const [erroGeral, setErroGeral] = useState('')
  const [carregando, setCarregando] = useState(false)
  const set = (campo) => (valor) => setForm((f) => ({ ...f, [campo]: valor }))

  async function enviar() {
    const n = {}
    if (form.nome.trim().split(/\s+/).length < 2) n.nome = 'Digite seu nome completo'
    if (!cpfValido(form.cpf)) n.cpf = 'CPF inválido'
    if (!dataValida(form.dataNascimento)) n.dataNascimento = 'Data inválida (dd/mm/aaaa)'
    if (form.senha.length < 6) n.senha = 'A senha precisa ter pelo menos 6 caracteres'
    if (!emailValido(form.email)) n.email = 'E-mail inválido'
    if (somenteDigitos(form.telefone).length < 10) n.telefone = 'Telefone inválido'
    setErros(n)
    setErroGeral('')
    if (Object.keys(n).length) return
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
      navigation.navigate('Login', { cadastrado: true })
    } catch (err) {
      setErroGeral(err?.message || 'Não foi possível criar a conta.')
    } finally {
      setCarregando(false)
    }
  }

  return (
    <ScrollView contentContainerStyle={e.tela} keyboardShouldPersistTaps="handled">
      <Titulo>Criar sua conta</Titulo>
      <Campo rotulo="Nome completo" value={form.nome} onChangeText={set('nome')} placeholder="Digite seu nome completo" autoComplete="name" erro={erros.nome} />
      <Campo rotulo="CPF" value={form.cpf} onChangeText={(v) => set('cpf')(mascaraCpf(v))} placeholder="000.000.000-00" keyboardType="numeric" erro={erros.cpf} />
      <Campo rotulo="Data de nascimento" value={form.dataNascimento} onChangeText={(v) => set('dataNascimento')(mascaraData(v))} placeholder="dd/mm/aaaa" keyboardType="numeric" erro={erros.dataNascimento} />
      <Campo rotulo="Senha" value={form.senha} onChangeText={set('senha')} placeholder="Digite sua senha" secureTextEntry erro={erros.senha} />
      <Campo rotulo="Email" value={form.email} onChangeText={set('email')} placeholder="Digite seu E-mail" keyboardType="email-address" autoCapitalize="none" erro={erros.email} />
      <Campo rotulo="Telefone" value={form.telefone} onChangeText={(v) => set('telefone')(mascaraTelefone(v))} placeholder="(00) 00000-0000" keyboardType="phone-pad" erro={erros.telefone} />
      {erroGeral ? <Text style={e.erro} accessibilityRole="alert">{erroGeral}</Text> : null}
      <BotaoPrincipal titulo={carregando ? 'CRIANDO...' : 'CRIAR CONTA'} aoPressionar={enviar} carregando={carregando} />
      <BotaoPrincipal titulo="Voltar para o login" aoPressionar={() => navigation.goBack()} secundario />
    </ScrollView>
  )
}

const e = StyleSheet.create({
  tela: { padding: 28, backgroundColor: cores.branco },
  erro: { fontSize: fonte.corpo, color: cores.erro, marginBottom: 12 },
})
