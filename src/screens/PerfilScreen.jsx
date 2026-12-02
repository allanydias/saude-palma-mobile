import { useEffect, useState } from 'react'
import { ScrollView, StyleSheet, Text } from 'react-native'
import { useAuth } from '../hooks/useAuth'
import { atualizarPerfilPaciente, buscarPerfilPaciente } from '../services/gestaoService'
import { BotaoPrincipal, Campo, Estado, Titulo } from '../components/Basicos'
import { dataBr } from '../utils/datas'
import { cores, fonte } from '../theme'

export default function PerfilScreen() {
  const { atualizarUsuario, sair } = useAuth()
  const [perfil, setPerfil] = useState(null)
  const [nome, setNome] = useState('')
  const [telefone, setTelefone] = useState('')
  const [carregando, setCarregando] = useState(true)
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState('')
  const [aviso, setAviso] = useState('')
  const [tentativa, setTentativa] = useState(0)

  useEffect(() => {
    let ativa = true
    setCarregando(true)
    setErro('')
    buscarPerfilPaciente()
      .then((p) => {
        if (!ativa) return
        setPerfil(p)
        setNome(p.nome || '')
        setTelefone(p.telefone || '')
      })
      .catch((err) => ativa && setErro(err.message))
      .finally(() => ativa && setCarregando(false))
    return () => { ativa = false }
  }, [tentativa])

  async function salvar() {
    setSalvando(true)
    setErro('')
    setAviso('')
    try {
      const novo = await atualizarPerfilPaciente({ nome, telefone })
      setPerfil(novo)
      await atualizarUsuario({ nome: novo.nome, email: novo.email, telefone: novo.telefone })
      setAviso('Seus dados foram atualizados.')
    } catch (err) {
      setErro(err.message)
    } finally {
      setSalvando(false)
    }
  }

  return (
    <ScrollView contentContainerStyle={e.tela} keyboardShouldPersistTaps="handled">
      <Titulo>Meu perfil</Titulo>
      <Text style={e.sub}>Consulte e atualize seus dados pessoais.</Text>
      <Estado carregando={carregando} erro={!perfil ? erro : ''} aoTentar={() => setTentativa((t) => t + 1)} texto="Carregando seus dados..." />
      {aviso ? <Text style={e.aviso} accessibilityLiveRegion="polite">{aviso}</Text> : null}
      {perfil && erro ? <Text style={e.erro} accessibilityRole="alert">{erro}</Text> : null}
      {perfil ? (
        <>
          <Campo rotulo="Nome completo" value={nome} onChangeText={setNome} maxLength={150} />
          <Campo rotulo="E-mail (não pode ser alterado)" value={perfil.email || ''} editable={false} />
          <Campo rotulo="Telefone" value={telefone} onChangeText={setTelefone} keyboardType="phone-pad" maxLength={20} />
          <Campo rotulo="CPF" value={perfil.cpf || ''} editable={false} />
          <Campo rotulo="Data de nascimento" value={dataBr(perfil.dataNascimento)} editable={false} />
          <BotaoPrincipal titulo={salvando ? 'Salvando...' : 'Salvar alterações'} aoPressionar={salvar} carregando={salvando} />
        </>
      ) : null}
      <BotaoPrincipal titulo="Sair da conta" aoPressionar={sair} perigo />
    </ScrollView>
  )
}

const e = StyleSheet.create({
  tela: { padding: 24, backgroundColor: cores.branco },
  sub: { fontSize: fonte.corpo, color: cores.cinza, marginBottom: 16 },
  aviso: { fontSize: fonte.corpo, color: cores.verde, fontWeight: '600', marginBottom: 12 },
  erro: { fontSize: fonte.corpo, color: cores.erro, marginBottom: 12 },
})
