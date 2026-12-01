import { useEffect, useState } from 'react'
import { useLocalSearchParams, useRouter } from 'expo-router'
import ListaEscolha from '@/lib/components/ListaEscolha'
import { listarProfissionais } from '@/lib/agendamentoService'

export default function Profissional() {
  const router = useRouter()
  const { especialidadeId, unidadeId } = useLocalSearchParams()
  const [opcoes, setOpcoes] = useState([])
  const [carregando, setCarregando] = useState(true)

  useEffect(() => {
    listarProfissionais(especialidadeId, unidadeId)
      .then((lista) => setOpcoes(lista.map((p) => ({ id: p.id, titulo: p.nome }))))
      .finally(() => setCarregando(false))
  }, [especialidadeId, unidadeId])

  return (
    <ListaEscolha
      titulo="PROFISSIONAL"
      subtitulo="Escolher profissional"
      etapa={3}
      opcoes={opcoes}
      carregando={carregando}
      rotuloBusca="Pesquisar profissional"
      mensagemVazia="Nenhum profissional encontrado."
      aoEscolher={(o) =>
        router.push({
          pathname: '/agendar/horario',
          params: { especialidadeId, unidadeId, profissionalId: String(o.id) },
        })
      }
    />
  )
}