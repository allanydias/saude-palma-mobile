import { requisitarApi } from './apiService'

// CONTRATO ASSUMIDO (combinar com quem faz o backend):
//   POST /pre-triagem  { mensagem: string, historico?: [{papel, texto}] }
//   -> { resposta: string, especialidades: [{ id, nome }] }
// A chave da IA fica só no backend. Ajustar aqui se o contrato for outro.
export function enviarPreTriagem(mensagem, historico = []) {
  return requisitarApi('/pre-triagem', { metodo: 'POST', dados: { mensagem, historico } })
}
