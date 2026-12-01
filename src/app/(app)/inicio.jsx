import { useEffect, useState } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { useRouter } from 'expo-router'
import { useAuth } from '@/lib/AuthContext'
import { listarConsultas } from '@/lib/agendamentoService'
import { cores } from '@/lib/tema'

function doisPrimeirosNomes(nome = '') {
    return nome.trim().split(/\s+/).slice(0, 2).join(' ')
}

function iniciais(nome = '') {
    const partes = nome.trim().split(/\s+/)
    return ((partes[0]?.[0] ?? '') + (partes[1]?.[0] ?? '')).toUpperCase()
}

function Atalho({ icone, linhas, aoPressionar }) {
    return (
        <Pressable
            accessibilityRole="button"
            onPress={aoPressionar}
            accessibilityLabel={linhas.join(' ')}
            style={estilos.atalho}
        >
            <Ionicons name={icone} size={52} color="#fff" />
            <Text style={estilos.atalhoTexto}>{linhas.join('\n')}</Text>
        </Pressable>
    )
}

export default function Inicio() {
    const { usuario } = useAuth()
    const router = useRouter()
    const [consulta, setConsulta] = useState(null)
    const marcarConsulta = () => router.push('/agendar/especialidade')

    useEffect(() => {
      let ativa = true
      listarConsultas().then((consultas) => {
        if (ativa) setConsulta(consultas[0] ?? null)
      })
      return () => {
        ativa = false
      }
    }, [])

    return (
        <SafeAreaView style={estilos.tela} edges={['top']}>
            <ScrollView contentContainerStyle={estilos.conteudo}>
                <View style={estilos.topo}>
                    <View style={estilos.avatar}>
                        <Text style={estilos.avatarTexto}>{iniciais(usuario?.nome)}</Text>
                    </View>
                    <View style={estilos.saudacao}>
                        <Text style={estilos.bemvindo}>Bem vindo</Text>
                        <Text style={estilos.nome}>{doisPrimeirosNomes(usuario?.nome)}</Text>
                    </View>
                    <Pressable
                        style={estilos.sino}
                        accessibilityRole="button"
                        accessibilityLabel="Notificações"
                    >
                        <Ionicons name="notifications-outline" size={30} color="#000" />
                        <View style={estilos.ponto} />
                    </Pressable>
                </View>

                <Pressable
                    style={estilos.busca}
                    accessibilityRole="button"
                    accessibilityLabel="Procurar clínica ou especialidade"
                    onPress={() => router.push('/buscar')}
                >
                    <Ionicons name="search-outline" size={22} color={cores.cinzaTexto} />
                    <Text style={estilos.buscaTexto}>Procurar clínica ou especialidade</Text>
                    <Ionicons name="mic-outline" size={22} color={cores.cinzaTexto} />
                </Pressable>

                <View style={estilos.atalhos}>
                    <Atalho
                        icone="calendar-outline"
                        linhas={['Marcar', 'Consulta']}
                        aoPressionar={marcarConsulta}
                    />
                    <Atalho icone="medkit-outline" linhas={['Marcar', 'Exame']} />
                </View>

                <View style={estilos.triagem}>
                    <Text style={estilos.triagemTitulo}>Triagem com IA</Text>
                    <Text style={estilos.triagemTexto}>
                        Descreva seus sintomas para a triagem inicial
                    </Text>
                </View>

                <Text style={estilos.secao}>Sua Próxima consulta</Text>

                {consulta ? (
                    <View style={estilos.consulta}>
                        <Text style={estilos.status}>{consulta.status}</Text>
                        <View style={estilos.data}>
                            <Text style={estilos.mes}>{consulta.mes}</Text>
                            <Text style={estilos.dia}>{consulta.dia}</Text>
                        </View>
                        <View style={estilos.info}>
                            <Text style={estilos.medico}>{consulta.medico}</Text>
                            <Text style={estilos.especialidade}>{consulta.especialidade}</Text>
                            <View style={estilos.linhaHora}>
                                <Ionicons name="time-outline" size={18} color={cores.verde} />
                                <Text style={estilos.hora}>{consulta.horario}</Text>
                            </View>
                            <Text style={estilos.local}>
                                {consulta.clinica}
                                {'\n'}
                                {consulta.endereco}
                            </Text>
                        </View>
                    </View>
                ) : (
                    <Text style={estilos.vazio}>Você ainda não tem consultas marcadas.</Text>
                )}
            </ScrollView>
        </SafeAreaView>
    )
}

const sombra = {
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 4 },
}

const estilos = StyleSheet.create({
    tela: { flex: 1, backgroundColor: '#fff' },
    conteudo: { padding: 24, paddingBottom: 32, gap: 20 },
    topo: { flexDirection: 'row', alignItems: 'center', gap: 14 },
    avatar: {
        width: 64,
        height: 64,
        borderRadius: 32,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: cores.verdeClaro,
    },
    avatarTexto: { fontSize: 22, fontWeight: '700', color: cores.verdeEscuro },
    saudacao: { flex: 1 },
    bemvindo: { fontSize: 17, fontWeight: '700', color: '#858585' },
    nome: { fontSize: 24, fontWeight: '600' },
    sino: { width: 52, height: 52, alignItems: 'center', justifyContent: 'center' },
    ponto: {
        position: 'absolute',
        top: 8,
        right: 10,
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: cores.erro,
    },
    busca: {
        height: 60,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingHorizontal: 18,
        backgroundColor: cores.campo,
        borderRadius: 10,
    },
    buscaTexto: { flex: 1, fontSize: 17, fontWeight: '600', color: cores.cinzaTexto },
    atalhos: { flexDirection: 'row', gap: 16 },
    atalho: {
        flex: 1,
        minHeight: 160,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        padding: 12,
        backgroundColor: cores.verde,
        borderRadius: 10,
        ...sombra,
    },
    atalhoTexto: { fontSize: 22, fontWeight: '700', textAlign: 'center', color: '#fff' },
    triagem: { padding: 24, backgroundColor: cores.bannerIA, borderRadius: 10 },
    triagemTitulo: { fontSize: 26, fontWeight: '700', color: '#fff' },
    triagemTexto: { marginTop: 8, maxWidth: 230, fontSize: 16, fontWeight: '600', color: '#fff' },
    secao: { fontSize: 20, fontWeight: '700' },
    consulta: {
        flexDirection: 'row',
        gap: 16,
        paddingTop: 44,
        paddingBottom: 20,
        paddingHorizontal: 16,
        backgroundColor: '#fff',
        borderLeftWidth: 18,
        borderLeftColor: cores.laranja,
        borderRadius: 14,
        ...sombra,
    },
    status: {
        position: 'absolute',
        top: 12,
        right: 14,
        paddingHorizontal: 12,
        paddingVertical: 3,
        fontSize: 13,
        fontWeight: '700',
        color: '#166534',
        backgroundColor: '#dcfce7',
        borderRadius: 14,
        overflow: 'hidden',
    },
    data: { minWidth: 56, alignItems: 'center' },
    mes: { fontSize: 20, fontWeight: '700', color: cores.verdeEscuro },
    dia: { fontSize: 28, fontWeight: '700' },
    info: { flex: 1, gap: 6 },
    medico: { fontSize: 20, fontWeight: '700' },
    especialidade: { fontSize: 16, fontWeight: '700', color: cores.verdeEscuro },
    linhaHora: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    hora: { fontSize: 16, color: '#475576' },
    local: { fontSize: 17, color: '#475576' },
    vazio: { fontSize: 18, color: cores.cinzaTexto },
})