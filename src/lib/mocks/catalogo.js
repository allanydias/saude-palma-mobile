export const especialidades = [
  { id: 1, nome: 'Cardiologia' },
  { id: 2, nome: 'Clínica Geral' },
  { id: 3, nome: 'Endocrinologia' },
  { id: 4, nome: 'Fisioterapia' },
  { id: 5, nome: 'Geriatria' },
  { id: 6, nome: 'Neurologia' },
  { id: 7, nome: 'Ortopedia e Traumatologia' },
]

export const unidades = [
  { id: 1, nome: 'Clínica Boa Viagem', endereco: 'Av. Conselheiro Aguiar, 123 - Boa Viagem' },
  { id: 2, nome: 'Clínica Casa Forte', endereco: 'Rua Dr. José Maria, 456 - Casa Forte' },
  { id: 3, nome: 'Policlínica Boa Vista', endereco: 'Av. Conde da Boa Vista, 789 - Boa Vista' },
]

export const profissionais = [
  { id: 1, nome: 'Dr. Antônio Costa', especialidadeId: 1, unidadeId: 1 },
  { id: 2, nome: 'Dra. Helena Duarte', especialidadeId: 1, unidadeId: 2 },
  { id: 3, nome: 'Dr. Paulo Menezes', especialidadeId: 2, unidadeId: 1 },
  { id: 4, nome: 'Dra. Juliana Prado', especialidadeId: 2, unidadeId: 3 },
  { id: 5, nome: 'Dra. Marta Siqueira', especialidadeId: 3, unidadeId: 1 },
  { id: 6, nome: 'Dr. Ricardo Lins', especialidadeId: 3, unidadeId: 3 },
  { id: 7, nome: 'Dra. Beatriz Aguiar', especialidadeId: 4, unidadeId: 2 },
  { id: 8, nome: 'Dr. Fernando Alves', especialidadeId: 5, unidadeId: 1 },
  { id: 9, nome: 'Dra. Sandra Lopes', especialidadeId: 5, unidadeId: 3 },
  { id: 10, nome: 'Dr. Gustavo Neves', especialidadeId: 6, unidadeId: 2 },
  { id: 11, nome: 'Dra. Camila Rocha', especialidadeId: 6, unidadeId: 3 },
  { id: 12, nome: 'Dr. Eduardo Farias', especialidadeId: 7, unidadeId: 2 },
  { id: 13, nome: 'Dra. Larissa Moura', especialidadeId: 7, unidadeId: 3 },
]

export const horarios = [
  { id: '2026-12-04-0830', dia: '4', mes: 'DEZ', horario: '8:30 da manhã' },
  { id: '2026-12-04-0930', dia: '4', mes: 'DEZ', horario: '9:30 da manhã' },
  { id: '2026-12-04-1030', dia: '4', mes: 'DEZ', horario: '10:30 da manhã' },
  { id: '2026-12-04-1400', dia: '4', mes: 'DEZ', horario: '2:00 da tarde' },
  { id: '2026-12-04-1530', dia: '4', mes: 'DEZ', horario: '3:30 da tarde' },
]