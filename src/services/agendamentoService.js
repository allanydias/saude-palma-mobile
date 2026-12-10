import { requisitarApi } from './apiService'

// Horários sintéticos do seed do backend só aparecem com ?demonstrativo=true.
// Ligue com EXPO_PUBLIC_MODO_DEMO=true no profile de build para a apresentação.
const MODO_DEMO = process.env.EXPO_PUBLIC_MODO_DEMO === 'true'

export const listarEspecialidades = () => requisitarApi('/especialidades')
export const listarClinicas = () => requisitarApi('/clinicas')
export const listarExames = () => requisitarApi('/exames')
export const listarProfissionais = () =>
  requisitarApi(`/profissionais${MODO_DEMO ? '?demonstrativo=true' : ''}`)

export function listarDisponibilidades({ data, clinicaId, especialidadeId }) {
  const p = new URLSearchParams({ data, clinicaId: String(clinicaId), especialidadeId: String(especialidadeId) })
  if (MODO_DEMO) p.set('demonstrativo', 'true')
  return requisitarApi(`/disponibilidades?${p}`)
}

export function listarDisponibilidadesExame({ data, clinicaId, exameId }) {
  const p = new URLSearchParams({ data, clinicaId: String(clinicaId), exameId: String(exameId) })
  return requisitarApi(`/disponibilidades-exame?${p}`)
}

export const agendarConsulta = (d) =>
  requisitarApi('/agendamentos', { metodo: 'POST', dados: { disponibilidadeId: d.id } })

export const agendarExame = (d) =>
  requisitarApi('/agendamentos-exame', { metodo: 'POST', dados: { disponibilidadeId: d.id } })

export const listarMeusAgendamentos = () => requisitarApi('/agendamentos/me')

export async function listarConsultasComDetalhes() {
  const [ag, prof, cli, esp] = await Promise.all([
    listarMeusAgendamentos(),
    listarProfissionais().catch(() => []),
    listarClinicas().catch(() => []),
    listarEspecialidades().catch(() => []),
  ])
  if (!Array.isArray(ag)) {
    throw new Error('A resposta de consultas da API está inválida.')
  }
  return ag.map((a) => ({
    ...a,
    profissional: prof.find((i) => i.id === a.profissionalId),
    clinica: cli.find((i) => i.id === a.clinicaId),
    especialidade: esp.find((i) => i.id === a.especialidadeId),
  }))
}

export const cancelarConsulta = (id) =>
  requisitarApi(`/agendamentos/${id}/cancelar`, { metodo: 'PATCH' })
