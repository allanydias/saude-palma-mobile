import { requisitarApi } from './apiService'

// Contrato real do backend (o mesmo usado pelo PWA):
//   POST /pre-triagens
//   corpo:    { descricao (até 3000), duracao (até 120), intensidade (1 a 5),
//               faixaEtaria, informacoesExtras? (até 1500) }
//   resposta: { nivelPrioridade, resumo, aviso, origem ('IA' ou fallback),
//               especialidades: [{ id, nome }] }
// A chave da IA fica só no backend; o app nunca fala direto com o provedor.
export function enviarPreTriagem(dados) {
  return requisitarApi('/pre-triagens', { metodo: 'POST', dados })
}