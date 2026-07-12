# Implantação do GABASIS

## 1. Configurar o Firebase para web e Android

O projeto usa o Firebase JavaScript SDK, que funciona no build web e no aplicativo Expo Android com a mesma configuração. Nesta arquitetura gerenciada do Expo, `google-services.json` não é necessário; ele só passa a ser necessário se o projeto migrar para módulos Firebase nativos.

1. Acesse o [Console do Firebase](https://console.firebase.google.com/) e crie um projeto.
2. Em **Configurações do projeto > Seus apps**, registre um aplicativo Web.
3. Copie `.env.example` para `.env`.
4. Preencha as variáveis com os valores do objeto `firebaseConfig` do aplicativo Web:

   ```dotenv
   EXPO_PUBLIC_FIREBASE_API_KEY=...
   EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=seu-projeto.firebaseapp.com
   EXPO_PUBLIC_FIREBASE_PROJECT_ID=seu-projeto
   EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=seu-projeto.firebasestorage.app
   EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
   EXPO_PUBLIC_FIREBASE_APP_ID=...
   ```

   As variáveis `EXPO_PUBLIC_*` são incluídas no aplicativo compilado. A configuração do cliente Firebase identifica o projeto, mas não é um segredo; a proteção dos dados depende das regras e da autenticação.

5. No Console, abra **Authentication > Sign-in method** e habilite **Anonymous**.
6. Abra **Firestore Database**, crie o banco em modo de produção e escolha a região desejada.
7. Copie `.firebaserc.example` para `.firebaserc` e troque o ID do projeto.
8. Autentique e publique as regras incluídas:

   ```bash
   npx firebase-tools login
   npx firebase-tools deploy --only firestore
   ```

As regras permitem acesso apenas a sessões Firebase autenticadas na coleção de escalas. Os dados usam a estrutura:

```text
routeSchedules/{AAAA-MM_rota_animais}/entries/{AAAA-MM-DD}
```

Cada entrada contém `dateKey`, `volunteerName`, `note` e `updatedAt`.

Para builds EAS, cadastre as seis variáveis Firebase no ambiente do projeto pelo painel do Expo ou com `eas env:create`. Use os mesmos nomes presentes em `.env.example`.

## 2. Gerar APK Android

O perfil `preview` de `eas.json` gera um APK instalável. O perfil `production` gera AAB para Google Play.

1. Crie uma conta em [Expo](https://expo.dev/), se necessário.
2. Entre e associe o projeto:

   ```bash
   npx eas-cli login
   npx eas-cli init
   ```

   O comando adicionará o `projectId` válido à configuração Expo.

3. Garanta que as variáveis Firebase estão configuradas no EAS.
4. Gere o APK:

   ```bash
   npx eas-cli build --platform android --profile preview
   ```

5. Ao final, o EAS fornece a URL do `.apk`. Para gerar o pacote da Play Store:

   ```bash
   npx eas-cli build --platform android --profile production
   ```

O identificador Android padrão é `org.gaba.gabasis`. Altere `android.package` em `app.config.ts` antes do primeiro envio à loja caso a organização use outro domínio.

## 3. Publicar no GitHub Pages

Para um repositório chamado `gabasis`, a aplicação precisa ser exportada com a base `/gabasis`.

### PowerShell

```powershell
$env:EXPO_PUBLIC_GITHUB_PAGES_BASE_URL = "/gabasis"
npm run deploy:github
```

### macOS/Linux

```bash
EXPO_PUBLIC_GITHUB_PAGES_BASE_URL=/gabasis npm run deploy:github
```

O comando exporta o site e publica a pasta `dist` na branch `gh-pages` com Jekyll desabilitado. No GitHub, abra **Settings > Pages**, selecione **Deploy from a branch**, escolha `gh-pages` e a pasta `/ (root)`.

Para um site de usuário/organização na raiz (`usuario.github.io`), deixe `EXPO_PUBLIC_GITHUB_PAGES_BASE_URL` vazio. Se o nome do repositório for diferente, use exatamente `/<nome-do-repositorio>`.

## 4. Publicar no Firebase Hosting

O Firebase Hosting deve ser gerado sem a base do GitHub Pages.

### PowerShell

```powershell
Remove-Item Env:EXPO_PUBLIC_GITHUB_PAGES_BASE_URL -ErrorAction SilentlyContinue
npm run deploy:firebase
```

### macOS/Linux

```bash
unset EXPO_PUBLIC_GITHUB_PAGES_BASE_URL
npm run deploy:firebase
```

O script cria `dist/` e executa `firebase deploy --only hosting`. A reescrita de SPA já está configurada em `firebase.json`.

## 5. Verificações antes de publicar

```bash
npm run typecheck
npm run build:web
npx expo-doctor
```

Teste as quatro combinações de escala, confirme a criação dos documentos no Firestore e valide o aplicativo em uma tela pequena e em um navegador desktop.
