export const proximaConsultaMock = {
  id: 1,
  dia: '24',
  mes: 'SET',
  horario: '9:30 da manhã',
  medico: 'Dr Antônio Costa',
  especialidade: 'Cardiologista',
  clinica: 'Clínica Boa Viagem',
  endereco: 'Av Conselheiro Aguiar, 123',
  status: 'CONFIRMADA',
}

export function confirmarConsultaMock(dados) {
  Object.assign(proximaConsultaMock, dados)
  proximaConsultaMock.status = 'CONFIRMADA'
  return proximaConsultaMock
}