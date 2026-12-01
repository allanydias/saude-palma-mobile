import { especialidades, horarios, unidades, profissionais } from './mocks/catalogo'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { proximaConsultaMock } from './mocks/consultas'

const CHAVE_CONSULTAS = 'consultas'

const esperar = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export async function listarEspecialidades() {
  await esperar(200)
  return especialidades
}

// Só aparecem as unidades que têm médico daquela especialidade
export async function listarUnidades(especialidadeId) {
  await esperar(200)
  const ids = new Set(
    profissionais
      .filter((p) => p.especialidadeId === Number(especialidadeId))
      .map((p) => p.unidadeId)
  )
  return unidades.filter((u) => ids.has(u.id))
}

export async function listarProfissionais(especialidadeId, unidadeId) {
  await esperar(200)
  return profissionais.filter(
    (p) =>
      p.especialidadeId === Number(especialidadeId) &&
      p.unidadeId === Number(unidadeId)
  )
}

export async function listarHorarios(profissionalId) {
  await esperar(200)
  return profissionais.some((p) => p.id === Number(profissionalId))
    ? horarios
    : []
}

export function buscarEspecialidade(especialidadeId) {
  return especialidades.find((e) => e.id === Number(especialidadeId))
}

export function buscarUnidade(unidadeId) {
  return unidades.find((u) => u.id === Number(unidadeId))
}

export function buscarProfissional(profissionalId) {
  return profissionais.find((p) => p.id === Number(profissionalId))
}

export async function listarConsultas() {
  const salvo = await AsyncStorage.getItem(CHAVE_CONSULTAS)
  if (salvo) return JSON.parse(salvo)
  return proximaConsultaMock ? [proximaConsultaMock] : []
}

export async function salvarConsulta(consulta) {
  const consultas = await listarConsultas()
  const atualizadas = [consulta, ...consultas.filter((item) => item.id !== consulta.id)]
  await AsyncStorage.setItem(CHAVE_CONSULTAS, JSON.stringify(atualizadas))
  return atualizadas
}

export async function cancelarConsulta(id) {
  const consultas = await listarConsultas()
  const atualizadas = consultas.filter((consulta) => consulta.id !== id)
  await AsyncStorage.setItem(CHAVE_CONSULTAS, JSON.stringify(atualizadas))
  return atualizadas
}