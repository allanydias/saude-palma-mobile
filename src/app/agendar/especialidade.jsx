import { useEffect, useState } from 'react'
import { useRouter } from 'expo-router'
import ListaEscolha from '@/lib/components/ListaEscolha'
import { listarEspecialidades } from '@/lib/agendamentoService'

export default function Especialidade() {
  const router = useRouter()
  const [opcoes, setOpcoes] = useState([])
  const [carregando, setCarregando] = useState(true)

  useEffect(() => {
    listarEspecialidades()
      .then((lista) => setOpcoes(lista.map((e) => ({ id: e.id, titulo: e.nome }))))
      .finally(() => setCarregando(false))
  }, [])

  return (
    <ListaEscolha
      titulo="ESPECIALIDADE"
      subtitulo="Escolher especialidade"
      etapa={1}
      opcoes={opcoes}
      carregando={carregando}
      rotuloBusca="Pesquisar especialidade"
      mensagemVazia="Nenhuma especialidade encontrada."
      aoEscolher={(o) =>
        router.push({
          pathname: '/agendar/unidade',
          params: { especialidadeId: String(o.id) },
        })
      }
    />
  )
}