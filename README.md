# Sistema de Eleição Eletrônica

Sistema web para gerenciamento de eleições, inscrições de eleitores, candidaturas, votação e apuração de resultados.

## Entregáveis

- **Repositório Git:** [GitHub](https://github.com/lucas-souuza/backend-eleicao-eletronica/tree/develop)
- **Documentação da API (Swagger):** [GitHub Pages](https://lucas-souuza.github.io/backend-eleicao-eletronica/)
- **Integrantes:** Cristiano Reis, Gabriel Viola, Guilherme Roupe, Lucas Martins

> O endereço local do Swagger funcionando com o try out, bearer token e execute, como `http://localhost:3000/docs`, funciona apenas para quem está executando a API na própria máquina.

## Arquitetura

A aplicação utiliza uma arquitetura de **monólito modular** com NestJS. O sistema é executado como uma aplicação, mas seu código é dividido em módulos por responsabilidade do domínio. Cada módulo pode concentrar entidades, regras de negócio, serviços e endpoints relacionados à sua funcionalidade.

A API utiliza PostgreSQL como banco de dados e TypeORM para mapeamento das entidades e execução das migrations. As alterações de estrutura do banco são controladas por migrations; a sincronização automática de entidades está desativada (`synchronize: false`).

A autenticação utiliza JWT. O perfil do usuário determina o acesso às operações protegidas. A aplicação conecta-se ao PostgreSQL hospedado no Neon.

## Modularização

Os módulos representam as principais áreas funcionais do sistema:

- **Auth:** autenticação, emissão de token e identificação do usuário autenticado.
- **Usuario e Perfil:** contas de acesso e seus perfis.
- **Eleitor:** cadastro e dados dos eleitores.
- **Candidato:** cadastro e dados dos candidatos.
- **Eleicao e SituacaoEleicao:** eleições e seus estados, incluindo abertura e encerramento.
- **Cargo e Partido:** cargos em disputa e partidos.
- **InscricaoEleitor:** vínculo de eleitores com eleições.
- **Candidatura:** associação de candidato, eleição, cargo e partido, incluindo o número eleitoral.
- **Voto:** registro da escolha computada para uma candidatura.
- **ControleVotacao:** registro usado para controlar a participação do eleitor por eleição e cargo.
- **Apuração/Resultados:** consulta da quantidade de votos computados para as candidaturas.

## Modelagem do banco de dados

As tabelas usam nomes no plural, enquanto as classes e entidades TypeScript usam nomes no singular. As chaves primárias são do tipo `BIGINT` no PostgreSQL e são representadas como `string` no TypeScript para evitar perda de precisão.

Principais relações:

- Um perfil pode estar associado a vários usuários.
- Um usuário pode estar associado a um cadastro de eleitor ou de candidato.
- Uma eleição possui uma situação.
- Uma inscrição associa um eleitor a uma eleição.
- Uma candidatura associa candidato, eleição, cargo e partido.
- Um voto referencia a candidatura que recebeu o voto.
- O controle de votação associa eleitor, eleição e cargo para impedir que o mesmo eleitor vote mais de uma vez no mesmo cargo daquela eleição.

Para preservar a separação entre participação e escolha, a tabela `votos` não possui relacionamento direto com `eleitores`. A tabela `controles_votacao` registra a participação, enquanto `votos` permite a apuração por candidatura.

Restrições de unicidade no banco protegem regras como e-mail, CPF, título eleitoral, número eleitoral por eleição e cargo, inscrição e voto duplicados, conforme definido no esquema e nas migrations.

## Tecnologias

- Node.js 26.13.0
- npm 12.2.0
- NestJS
- TypeScript
- TypeORM
- PostgreSQL
- JWT
- Docker e Docker Compose

## Executar localmente com Docker

1. Clone o repositório:

   ```bash
   git clone https://github.com/lucas-souuza/backend-eleicao-eletronica.git
   cd backend-eleicao-eletronica
   ```

2. Crie o arquivo de ambiente local:

   ```powershell
   Copy-Item .env.example .env
   ```

3. Preencha o `.env` com as configurações necessárias, como a URL do banco e o segredo JWT. **Não compartilhe nem versione esse arquivo.**

4. Inicie a aplicação:

   ```bash
   docker compose up --build
   ```

5. A API ficará disponível em `http://localhost:3000/v1/api`. A documentação Swagger fica em `http://localhost:3000/docs`.

> **Celular na mesma rede (app Ionic):** o `compose.yaml` publica a porta 3000 em todas as interfaces. Use o IP local do computador e libere a porta 3000 no firewall. O Capacitor está configurado para permitir HTTP nos testes locais; para uso publicado, use a API com HTTPS (veja **Deploy**).

Para encerrar a aplicação:

```bash
docker compose down
```

## Gerar e testar o APK Android

O APK de depuração acessa a API pela rede local. O celular e o computador precisam estar no mesmo Wi-Fi, e a API precisa permanecer ligada durante o teste.

1. Instale o Android Studio e, pelo **SDK Manager**, instale um Android SDK API 26 ou superior. Este projeto usa Capacitor 9, que requer Android Studio 2026.1.4 ou superior. Veja a [configuração oficial do Capacitor](https://capacitorjs.com/docs/getting-started/environment-setup).
2. Inicie a API na raiz do projeto:

   ```powershell
   docker compose up --build
   ```

3. Descubra o IPv4 do computador com `ipconfig` e atualize `apiUrl` em `frontend/src/environments/environment.prod.ts`, por exemplo:

   ```ts
   apiUrl: 'http://192.168.0.155:3000/v1/api',
   ```

   Use o IPv4 da interface Wi-Fi/Ethernet que está na mesma rede do celular, não `localhost` nem os endereços de adaptadores virtuais. Se o IP mudar, atualize esse valor e gere o APK novamente. Se a API não abrir no celular, permita conexões de entrada na porta 3000 pela rede privada no Firewall do Windows.

4. Na primeira configuração do app, adicione o projeto nativo Android uma única vez. Depois gere e sincronize os arquivos web e abra o projeto no Android Studio:

   ```powershell
   cd frontend
   npx cap add android
   npm run build:android
   npx cap open android
   ```

   `npx cap add android` já foi executado neste repositório. Em builds seguintes, não repita esse comando; rode `npm run build:android` e `npx cap open android`. Na primeira abertura, aguarde a sincronização do Gradle e instale o Android SDK solicitado pelo Android Studio, se necessário. O projeto usa Capacitor 9; consulte os [requisitos atuais do Android](https://capacitorjs.com/docs/getting-started/environment-setup).

5. No Android Studio, escolha **Build > Build Bundle(s)/APK(s) > Build APK(s)**. O APK de depuração fica em:

   ```text
   frontend/android/app/build/outputs/apk/debug/app-debug.apk
   ```

   Para testar sem copiar o arquivo, conecte o celular por USB com **Opções do desenvolvedor** e **Depuração USB** ativadas, selecione o aparelho no Android Studio e pressione **Run**. Para compartilhar ou instalar manualmente, use **Build APK(s)**: o botão **Run** gera um APK de teste destinado à instalação pelo Android Studio/ADB. Veja a documentação oficial de [build por linha de comando](https://developer.android.com/build/building-cmdline) e de [execução em aparelho físico](https://developer.android.com/studio/run/device). O APK debug serve para instalar e testar; para publicar na Play Store é necessário gerar uma versão assinada.

6. Com o celular e o computador no mesmo Wi-Fi e a API ainda rodando, teste login, cadastro e chamadas à API. Se instalar o APK manualmente, copie-o para o celular e abra o arquivo para concluir a instalação. Em aparelhos com Android 17 (API 37), permita **Dispositivos próximos** quando o app solicitar acesso à rede local na primeira abertura.

## Variáveis de ambiente

| Variável | Obrigatória | Descrição |
|---|---|---|
| `DATABASE_URL` | sim | URL de conexão do PostgreSQL. |
| `DATABASE_SSL` | não | SSL do banco. Padrão `true`; use `false` só para Postgres local sem SSL. |
| `JWT_SECRET` | sim | Segredo usado para assinar os tokens. |
| `JWT_EXPIRES_IN` | não | Validade do token (`15m`, `60m`, `8h`...). Padrão `60m`. |
| `CORS_ORIGINS` | não | Origens permitidas, separadas por vírgula. Vazio = origens de desenvolvimento do Ionic/Capacitor. |
| `PORT` | não | Porta da API. Padrão `3000`. |
| `INITIAL_ADMIN_EMAIL` / `INITIAL_ADMIN_PASSWORD` | para o seed | Usuário inicial (chefe de seção) criado por `npm run seed:chefe`. |
| `SEED_VOTACAO_PASSWORD` | para o seed | Senha dos usuários de demonstração de `npm run seed:votacao`. |

## Endpoints

Prefixo `/v1/api`. Documentação interativa em `/docs`. As rotas de login e cadastro são públicas; as demais exigem `Authorization: Bearer <token>`.

| Método e rota | Perfis | Descrição |
|---|---|---|
| `POST /auth/login` | público | Login. Devolve `access_token`, `perfil` e `expires_in` (segundos). |
| `POST /auth/cadastro` | público | Cria conta e cadastro de eleitor com perfil `ELEITOR`; requer nome, e-mail, senha, CPF e título eleitoral (telefone opcional). Retorna o ID do eleitor para futura inscrição em eleição pelo chefe de seção. |
| `GET /auth/me` | todos | `usuarioId`, `perfil`, `email` e `nome` (`null` para o chefe). |
| `GET /eleicoes` | chefe, eleitor, candidato | Chefe: todas. Eleitor: a eleição em que está inscrito. Candidato: as eleições em que concorre. |
| `POST /eleicoes` | chefe | Cadastra eleição (situação `AGENDADA`). |
| `PATCH /eleicoes/:id` | chefe | Altera data, turno e horários. Só `AGENDADA`. |
| `DELETE /eleicoes/:id` | chefe | Exclui. Só `AGENDADA` e sem inscrições/candidaturas. |
| `PATCH /eleicoes/:id/abrir` | chefe | `AGENDADA` → `ABERTA`. |
| `PATCH /eleicoes/:id/encerrar` | chefe | `ABERTA` → `ENCERRADA`. |
| `GET /eleicoes/:id/candidaturas` | chefe, eleitor | **Cédula** agrupada por cargo, com `jaVotou` por cargo (eleitor). Sem contagem de votos. |
| `GET /eleicoes/:id/resultados` | chefe, eleitor, candidato | Votos por candidatura. Candidato vê só o próprio cargo. |
| `GET /cargos` | todos | Lista de cargos. |
| `GET /partidos` | todos | Lista de partidos. |
| `POST /partidos` | chefe | Cadastra partido. |
| `PATCH /partidos/:id` | chefe | Altera nome e/ou sigla. |
| `DELETE /partidos/:id` | chefe | Exclui (409 se houver candidaturas). |
| `GET /candidatos` · `POST /candidatos` | chefe | Lista (sem CPF/senha) e cadastra. |
| `GET /eleitores` · `POST /eleitores` | chefe | Lista (sem CPF/título/senha) e cadastra. |
| `POST /candidaturas` | chefe | Cadastra candidatura (eleição `AGENDADA`). |
| `DELETE /candidaturas/:id` | chefe | Exclui (eleição `AGENDADA`). |
| `POST /inscricoes-eleitor` | chefe | Inscreve eleitor em uma eleição `AGENDADA`. |
| `DELETE /inscricoes-eleitor/:id` | chefe | Exclui a inscrição (eleição `AGENDADA`). |
| `POST /votos` | eleitor | Registra voto (eleição `ABERTA`, um voto por cargo). |

**Convenções:** todos os IDs trafegam como **texto**; horários podem vir como `HH:mm` ou `HH:mm:ss`; erros têm `message` em português pronta para exibir ao usuário.

**Códigos de erro que o app deve tratar:** `401` (token ausente/expirado ou credenciais inválidas), `403` (perfil sem permissão ou eleitor não inscrito), `404` (não encontrado), `409` (regra de negócio: eleição fechada, voto repetido, duplicidade).

## Deploy

O banco já pode ficar em um serviço gerenciado (ex.: Neon). Para publicar a API com HTTPS (recomendado para o APK, que não aceita HTTP por padrão no Android):

1. Crie um *Web Service* em Render, Railway ou similar apontando para este repositório, usando o `Dockerfile` com o estágio `production` (`docker build --target production .`).
2. Configure as variáveis: `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CORS_ORIGINS` e `PORT` (a plataforma costuma definir a porta).
3. Aplique as migrations uma vez, de uma máquina com acesso ao banco:

   ```bash
   npm run typeorm -- migration:run -d src/database/data-source.ts
   npm run seed:chefe      # cria o chefe de seção inicial
   npm run seed:votacao    # opcional: cenário de demonstração
   ```

4. Use a URL pública (`https://<seu-servico>/v1/api`) como `apiUrl` do app Ionic.

## Migrations

As migrations registram as mudanças no esquema do banco. Ao alterar a modelagem, crie uma nova migration e revise o arquivo gerado antes de aplicá-la ao banco.

## Testes

Os testes unitários (Jest) ficam ao lado do código, em arquivos `*.spec.ts`, e usam mocks no lugar do banco. Exigem o Node indicado no `.nvmrc`.

```bash
npm test             # todos os testes unitários
npm test -- voto     # só os arquivos que contêm "voto" no nome
npm run test:cov     # relatório de cobertura
npm run test:e2e     # testes e2e (exigem TEST_DATABASE_URL de um banco exclusivo de testes)
```

O que é coberto: regras de negócio dos services (voto único e sigiloso, ciclo da eleição, cédula, resultados por perfil, alteração e exclusão), controle de acesso por perfil (`PerfisGuard`), login e `/auth/me`, configuração de CORS e validação dos DTOs.
