import { useMemo, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { cores, fonte, raio } from '../theme'
import { dataIsoLocal } from '../utils/datas'

const SEMANA = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S']
const MESES = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro']

export default function Calendario({ data, aoMudarData }) {
  const hoje = dataIsoLocal()
  const [mes, setMes] = useState(() => new Date(`${data}T12:00:00`))

  const dias = useMemo(() => {
    const ini = new Date(mes.getFullYear(), mes.getMonth(), 1)
    return Array.from({ length: 42 }, (_, i) => {
      const d = new Date(mes.getFullYear(), mes.getMonth(), i - ini.getDay() + 1)
      return { d, iso: dataIsoLocal(d), noMes: d.getMonth() === mes.getMonth() }
    })
  }, [mes])

  const mover = (n) => setMes((m) => new Date(m.getFullYear(), m.getMonth() + n, 1))
  const podeVoltar = dataIsoLocal(new Date(mes.getFullYear(), mes.getMonth(), 1)) > `${hoje.slice(0, 7)}-01`

  return (
    <View>
      <View style={e.cab}>
        <Pressable accessibilityLabel="Mês anterior" disabled={!podeVoltar} onPress={() => mover(-1)} style={[e.seta, !podeVoltar && { opacity: 0.3 }]}>
          <Text style={e.setaTxt}>‹</Text>
        </Pressable>
        <Text style={e.mes} accessibilityRole="header">{MESES[mes.getMonth()]} {mes.getFullYear()}</Text>
        <Pressable accessibilityLabel="Próximo mês" onPress={() => mover(1)} style={e.seta}>
          <Text style={e.setaTxt}>›</Text>
        </Pressable>
      </View>
      <View style={e.grade}>
        {SEMANA.map((s, i) => <Text key={i} style={e.sem}>{s}</Text>)}
        {dias.map(({ d, iso, noMes }) => {
          const off = !noMes || iso < hoje
          const sel = iso === data
          return (
            <Pressable
              key={iso}
              disabled={off}
              onPress={() => aoMudarData(iso)}
              accessibilityLabel={`Dia ${d.getDate()}`}
              accessibilityState={{ selected: sel, disabled: off }}
              style={[e.dia, sel && e.diaSel]}
            >
              <Text style={[e.diaTxt, off && { color: '#bbb' }, sel && { color: cores.branco, fontWeight: '700' }]}>
                {noMes ? d.getDate() : ''}
              </Text>
            </Pressable>
          )
        })}
      </View>
    </View>
  )
}

const e = StyleSheet.create({
  cab: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  seta: { width: 56, height: 56, alignItems: 'center', justifyContent: 'center' },
  setaTxt: { fontSize: 36, color: cores.verde },
  mes: { fontSize: fonte.corpo + 2, fontWeight: '700', color: cores.verdeEscuro },
  grade: { flexDirection: 'row', flexWrap: 'wrap' },
  sem: { width: `${100 / 7}%`, textAlign: 'center', fontSize: fonte.pequena, color: cores.cinza, marginBottom: 4 },
  dia: { width: `${100 / 7}%`, aspectRatio: 1, alignItems: 'center', justifyContent: 'center', borderRadius: raio },
  diaSel: { backgroundColor: cores.verde },
  diaTxt: { fontSize: fonte.corpo, color: cores.preto },
})
