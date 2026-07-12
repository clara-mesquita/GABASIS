# GABASIS

Aplicativo multiplataforma da GABA (Grupo de Apoio ao Bem-Estar Animal) para organizar escalas de rotas de cães e gatos. O projeto usa React Native, Expo e TypeScript e gera aplicações para Android e web.

## Funcionalidades

- Login local de superusuário.
- Tela inicial autenticada com menu lateral.
- Escalas separadas por rota externa/interna e cães/gatos.
- Seleção mensal a partir de junho de 2026 até o mês atual.
- Datas agrupadas por dia da semana.
- Nome de voluntário opcional e observação opcional em cada data.
- Persistência no Firebase Firestore, compartilhada entre web e Android.
- Layout responsivo e identidade visual baseada em `brand_guide.md` e `GABA_logo.svg`.

## Credenciais locais

```text
Usuário: superuser
Senha: 123456
```

O login local protege apenas a interface. Depois de validá-lo, o aplicativo inicia uma sessão anônima do Firebase para que as regras do Firestore possam exigir um usuário autenticado. Para produção com controle individual de acesso, substitua esse mecanismo pelo Firebase Authentication com contas reais.

## Requisitos

- Node.js 20 LTS ou superior.
- npm 10 ou superior.
- Expo Go no dispositivo, Android Studio ou um navegador moderno.
- Um projeto Firebase para usar a persistência.

## Desenvolvimento local

1. Instale as dependências:

   ```bash
   npm install
   ```

2. Copie `.env.example` para `.env` e preencha os dados do Firebase.
3. Habilite o login anônimo e crie o Firestore conforme [deploy_readme.md](deploy_readme.md).
4. Inicie o projeto:

   ```bash
   npm start
   ```

Use `npm run android` para abrir no Android ou `npm run web` para abrir no navegador.

## Comandos úteis

```bash
npm run typecheck       # valida o TypeScript
npm run build:web       # exporta o site para dist/
npm run deploy:github   # publica dist/ na branch gh-pages
npm run deploy:firebase # exporta e publica no Firebase Hosting
```

## Estrutura

```text
assets/                 identidade visual e ícones
src/components/         componentes reutilizáveis
src/hooks/              estado e carregamento da escala
src/i18n/               todos os textos visíveis em português
src/screens/            telas do aplicativo
src/services/           Firebase, Firestore e autenticação local
src/theme/              cores e tipografia da marca
src/types/              tipos compartilhados
src/utils/              geração de calendário
App.tsx                  raiz e controle da sessão
app.config.ts            configuração Expo Android/web
eas.json                 perfis de build Android
```

Os nomes de arquivos, componentes, funções e variáveis estão em inglês. Todos os textos exibidos ao usuário ficam centralizados em `src/i18n/ptBR.ts`.

## Observação sobre a fonte Intro Rust

O guia de marca cita Intro Rust, mas nenhum arquivo licenciável dessa fonte foi fornecido. O aplicativo usa Baloo 2 ExtraBold como fallback visual para títulos e Baloo 2/Montserrat nos demais elementos. Para usar Intro Rust, adicione o arquivo de fonte autorizado em `assets/fonts`, carregue-o em `App.tsx` com `expo-font` e altere `src/theme/typography.ts`.

Consulte [deploy_readme.md](deploy_readme.md) para APK, GitHub Pages, Firebase Hosting e configuração completa do Firebase.
