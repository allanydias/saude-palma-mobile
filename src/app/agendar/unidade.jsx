import { useEffect, useState } from 'react'
import { useLocalSearchParams, useRouter } from 'expo-router'
import ListaEscolha from '@/lib/components/ListaEscolha'
import { listarUnidades } from '@/lib/agendamentoService'

export default function Unidade() {
  const router = useRouter()
  const { especialidadeId } = useLocalSearchParams()
  const [opcoes, setOpcoes] = useState([])
  const [carregando, setCarregando] = useState(true)

  useEffect(() => {
    listarUnidades(especialidadeId)
      .then((lista) =>
        setOpcoes(lista.map((u) => ({ id: u.id, titulo: u.nome, subtitulo: u.endereco })))
      )
      .finally(() => setCarregando(false))
  }, [especialidadeId])

  return (
    <ListaEscolha
      titulo="UNIDADE"
      subtitulo="Escolher unidade"
      etapa={2}
      opcoes={opcoes}
      carregando={carregando}
      rotuloBusca="Pesquisar unidade"
      mensagemVazia="Nenhuma unidade encontrada."
      aoEscolher={(o) =>
        router.push({
          pathname: '/agendar/profissional',
          params: { especialidadeId, unidadeId: String(o.id) },
        })
      }
    />
  )
}