import { useEffect, useState } from 'react'
import { useLocalSearchParams, useRouter } from 'expo-router'
import ListaEscolha from '@/lib/components/ListaEscolha'
import { listarHorarios } from '@/lib/agendamentoService'

export default function Horario() {
  const router = useRouter()
  const { especialidadeId, unidadeId, profissionalId } = useLocalSearchParams()
  const [opcoes, setOpcoes] = useState([])
  const [carregando, setCarregando] = useState(true)

  useEffect(() => {
    listarHorarios(profissionalId)
      .then((lista) =>
        setOpcoes(
          lista.map((h) => ({
            id: h.id,
            titulo: h.horario,
            subtitulo: `${h.dia} de ${h.mes}`,
            dia: h.dia,
            mes: h.mes,
            horario: h.horario,
          }))
        )
      )
      .finally(() => setCarregando(false))
  }, [profissionalId])

  return (
    <ListaEscolha
      titulo="HORARIO"
      subtitulo="Escolher horário"
      etapa={4}
      opcoes={opcoes}
      carregando={carregando}
      rotuloBusca="Pesquisar horário"
      mensagemVazia="Nenhum horário encontrado."
      aoEscolher={(o) =>
        router.push({
          pathname: '/agendar/confirmar',
          params: {
            especialidadeId,
            unidadeId,
            profissionalId,
            horarioId: String(o.id),
            dia: o.dia,
            mes: o.mes,
            horario: o.horario,
          },
        })
      }
    />
  )
}