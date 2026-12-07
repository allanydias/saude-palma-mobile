# Saúde na Palma da Mão — app mobile

Aplicativo mobile do projeto integrador **Saúde na Palma da Mão** (ADS · Porto Digital), voltado ao paciente, com foco em acessibilidade para pessoas idosas. Evolução do MVP em PWA (React + Vite) para **React Native + Expo**, integrado à API REST do projeto e à pré-triagem com Inteligência Artificial.

## Funcionalidades

- **Cadastro, login e logout** com token guardado de forma segura (`expo-secure-store`)
- **Início:** saudação, próxima consulta e atalhos
- **Pré-triagem com IA:** conversa guiada (sintomas, duração, intensidade, faixa etária e informações extras) que devolve prioridade, resumo e especialidades recomendadas, sempre como orientação inicial
- **Pesquisa** de clínicas, profissionais e especialidades
- **Agendamento:** especialidade → unidade → data → horário (com filtro por profissional) → confirmação com código
- **Pré-triagem → agendamento:** as especialidades sugeridas pela IA levam direto à escolha de unidade e horário
- **Consultas:** próximas e histórico, busca e cancelamento
- **Perfil:** consulta e atualização dos dados do paciente
- Perfis de **médico e administrador** são atendidos pela versão web (PWA)

## Tecnologias

React Native 0.88 · Expo 58 · React Navigation (Stack + Bottom Tabs) · expo-secure-store · react-native-svg · JavaScript

Fluxo de integração: `App mobile → API REST (backend) → serviço de IA`. A chave da IA fica somente no backend; o app nunca fala direto com o provedor.

## Como executar

Pré-requisitos: Node.js 20+ e o app **Expo Go** no celular (ou um emulador Android).

```bash
git clone https://github.com/allanydias/saude-palma-mobile.git
cd saude-palma-mobile
git checkout develop
npm install
EXPO_PUBLIC_API_URL="https://URL-DA-API" npx expo start --tunnel
```

Escaneie o QR code com o Expo Go.

### Variáveis de ambiente

| Variável | Descrição |
|---|---|
| `EXPO_PUBLIC_API_URL` | URL base da API publicada, sem barra no final. Obrigatória |
| `EXPO_PUBLIC_MODO_DEMO` | `true` inclui os horários de demonstração do backend (`?demonstrativo=true`). Opcional |

## APK de teste

Build interno pelo EAS (`preview`, formato APK):

```bash
npx eas-cli build --platform android --profile preview
```

Antes do build, defina `EXPO_PUBLIC_API_URL` no ambiente `preview` do EAS, porque o valor fica embutido no app.

## Endpoints usados

`POST /auth/login` · `POST /auth/cadastro` · `GET /especialidades` · `GET /clinicas` · `GET /profissionais` · `GET /disponibilidades` · `POST /agendamentos` · `GET /agendamentos/me` · `PATCH /agendamentos/{id}/cancelar` · `POST /pre-triagens`

## Contas de teste

As contas de demonstração (paciente) são informadas junto com a entrega no Teams. Não versionamos credenciais.

## Estrutura

```
src/
  components/   BotaoPrincipal, Campo, Estado, Calendario
  context/      AuthContext e AuthProvider
  hooks/        useAuth
  navigation/   abas Início / Consultas / Perfil e fluxo de agendamento
  screens/      Login, Cadastro, Início, Buscar, Triagem, Horário, Confirmação, Consultas, Perfil
  services/     apiService e serviços de auth, agendamento, triagem e gestão
  utils/        datas, formatadores e validações
  theme.js      cores e tamanhos alinhados ao PWA
```

## Acessibilidade

Fontes grandes, alto contraste, botões com área de toque mínima de 56 dp, rótulos de acessibilidade, estados de carregamento, erro e vazio, e mensagens de erro de conexão em linguagem simples.

## Equipe

Projeto desenvolvido pela equipe do Projeto Integrador (ADS · Porto Digital). A tela de busca partiu de uma ideia do Vinicius Nascimento.