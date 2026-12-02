import { requisitarApi } from './apiService'

export const listarEspecialidades = () => requisitarApi('/especialidades')
export const listarClinicas = () => requisitarApi('/clinicas')
export const listarProfissionais = () => requisitarApi('/profissionais')
export const listarExames = () => requisitarApi('/exames')

export function listarDisponibilidades({ data, clinicaId, especialidadeId }) {
  const parametros = new URLSearchParams({
    data,
    clinicaId: String(clinicaId),
    especialidadeId: String(especialidadeId),
  })
  return requisitarApi(`/disponibilidades?${parametros}`)
}

export function listarDisponibilidadesExame({ data, clinicaId, exameId }) {
  const parametros = new URLSearchParams({
    data,
    clinicaId: String(clinicaId),
    exameId: String(exameId),
  })
  return requisitarApi(`/disponibilidades-exame?${parametros}`)
}

export function agendarConsulta(disponibilidade) {
  return requisitarApi('/agendamentos', {
    metodo: 'POST',
    dados: { disponibilidadeId: disponibilidade.id },
  })
}

export function agendarExame(disponibilidade) {
  return requisitarApi('/agendamentos-exame', {
    metodo: 'POST',
    dados: { disponibilidadeId: disponibilidade.id },
  })
}

export const listarMeusAgendamentos = () => requisitarApi('/agendamentos/me')

export async function listarConsultasComDetalhes() {
  const [agendamentos, profissionais, clinicas, especialidades] =
    await Promise.all([
      listarMeusAgendamentos(),
      listarProfissionais(),
      listarClinicas(),
      listarEspecialidades(),
    ])

  return agendamentos.map((agendamento) => ({
    ...agendamento,
    profissional: profissionais.find(
      (item) => item.id === agendamento.profissionalId
    ),
    clinica: clinicas.find((item) => item.id === agendamento.clinicaId),
    especialidade: especialidades.find(
      (item) => item.id === agendamento.especialidadeId
    ),
  }))
}

export const cancelarConsulta = (id) =>
  requisitarApi(`/agendamentos/${id}/cancelar`, { metodo: 'PATCH' })
