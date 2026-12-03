import { ActivityIndicator, Text, View } from 'react-native'
import { NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { useAuth } from '../hooks/useAuth'
import LoginScreen from '../screens/LoginScreen'
import CadastroScreen from '../screens/CadastroScreen'
import InicioScreen from '../screens/InicioScreen'
import ConsultasScreen from '../screens/ConsultasScreen'
import PerfilScreen from '../screens/PerfilScreen'
import { EscolherEspecialidadeScreen, EscolherUnidadeScreen } from '../screens/EscolhaScreens'
import HorarioScreen from '../screens/HorarioScreen'
import ConfirmacaoScreen from '../screens/ConfirmacaoScreen'
import TriagemScreen from '../screens/TriagemScreen'
import BuscarScreen from '../screens/BuscarScreen'
import { cores, fonte } from '../theme'

const Stack = createNativeStackNavigator()
const Tabs = createBottomTabNavigator()
const opcoesCab = { headerTintColor: cores.verdeEscuro, headerTitleStyle: { fontWeight: '700' }, headerBackTitle: 'Voltar' }

function FluxoInicio() {
  return (
    <Stack.Navigator screenOptions={opcoesCab}>
      <Stack.Screen name="InicioHome" component={InicioScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Especialidade" component={EscolherEspecialidadeScreen} options={{ title: 'Especialidade' }} />
      <Stack.Screen name="Unidade" component={EscolherUnidadeScreen} options={{ title: 'Unidade' }} />
      <Stack.Screen name="Horario" component={HorarioScreen} options={{ title: 'Data e horário' }} />
      <Stack.Screen name="Confirmacao" component={ConfirmacaoScreen} options={{ title: 'Confirmação', headerBackVisible: false }} />
      <Stack.Screen name="Buscar" component={BuscarScreen} options={{ title: 'Buscar' }} />
      <Stack.Screen name="Triagem" component={TriagemScreen} options={{ title: 'Triagem com IA' }} />
    </Stack.Navigator>
  )
}

const glifo = (g) => ({ color }) => <Text style={{ fontSize: 22, color }}>{g}</Text>

function AbasPaciente() {
  return (
    <Tabs.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: cores.verde,
        tabBarInactiveTintColor: cores.cinza,
        tabBarLabelStyle: { fontSize: fonte.pequena, fontWeight: '600' },
        tabBarStyle: { height: 68, paddingBottom: 8, paddingTop: 6 },
      }}
    >
      <Tabs.Screen name="Inicio" component={FluxoInicio} options={{ title: 'Início', tabBarIcon: glifo('⌂') }} />
      <Tabs.Screen name="Consultas" component={ConsultasScreen} options={{ tabBarIcon: glifo('◷') }} />
      <Tabs.Screen name="Perfil" component={PerfilScreen} options={{ tabBarIcon: glifo('☺') }} />
    </Tabs.Navigator>
  )
}

function NaoSuportado() {
  const { usuario, sair } = useAuth()
  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: 28 }}>
      <Text style={{ fontSize: fonte.corpo, marginBottom: 16 }}>
        O perfil {usuario?.tipoUsuario} é atendido pela versão web. O aplicativo é voltado ao paciente.
      </Text>
      <Text onPress={sair} style={{ fontSize: fonte.corpo, color: cores.verde, fontWeight: '700' }}>Sair</Text>
    </View>
  )
}

export default function Navegacao() {
  const { usuario, carregando } = useAuth()
  if (carregando) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', backgroundColor: cores.branco }}>
        <ActivityIndicator size="large" color={cores.verde} />
      </View>
    )
  }
  return (
    <NavigationContainer>
      {usuario ? (
        usuario.tipoUsuario === 'PACIENTE' ? <AbasPaciente /> : <NaoSuportado />
      ) : (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Cadastro" component={CadastroScreen} options={{ headerShown: true, title: 'Criar conta', ...opcoesCab }} />
        </Stack.Navigator>
      )}
    </NavigationContainer>
  )
}
