// Recife não tem horário de verão: UTC-3 fixo. Evita depender de Intl no Hermes.
const MESES = ['JAN','FEV','MAR','ABR','MAI','JUN','JUL','AGO','SET','OUT','NOV','DEZ']
const dois = (n) => String(n).padStart(2, '0')

function emRecife(iso) {
  return new Date(new Date(iso).getTime() - 3 * 60 * 60 * 1000)
}

export function partesData(iso) {
  const d = emRecife(iso)
  return {
    dia: dois(d.getUTCDate()),
    mes: MESES[d.getUTCMonth()],
    ano: d.getUTCFullYear(),
    hora: `${dois(d.getUTCHours())}:${dois(d.getUTCMinutes())}`,
  }
}

export function dataHoraCurta(iso) {
  const p = partesData(iso)
  const m = dois(MESES.indexOf(p.mes) + 1)
  return `${p.dia}/${m}/${p.ano} às ${p.hora}`
}

export function dataIsoLocal(d = new Date()) {
  return `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`
}

export function dataBr(iso) {
  if (!iso) return 'Não informado'
  const [a, m, d] = iso.split('-')
  return `${d}/${m}/${a}`
}

export function enderecoClinica(c) {
  return [c?.logradouro, c?.numero, c?.bairro, c?.cidade, c?.uf].filter(Boolean).join(', ')
}

export function iniciais(nome = '') {
  const p = nome.trim().split(/\s+/)
  return ((p[0]?.[0] ?? '') + (p[1]?.[0] ?? '')).toUpperCase()
}
