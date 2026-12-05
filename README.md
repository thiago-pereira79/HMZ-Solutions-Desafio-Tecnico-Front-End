# HMZ Solutions — Desafio Técnico Front-end

Aplicação web responsiva de gerenciamento de usuários, desenvolvida para o desafio técnico da HMZ Solutions. O projeto demonstra autenticação com a ReqRes, consulta e gerenciamento de usuários, validação de formulários, acessibilidade por teclado e reconciliação local para as limitações da Fake API.

## Demonstração online

A aplicação publicada pode ser acessada diretamente, sem instalação local:

[![Acessar aplicação](https://img.shields.io/badge/Acessar%20aplica%C3%A7%C3%A3o-2563EB?style=for-the-badge&logo=github&logoColor=white)](https://thiago-pereira79.github.io/HMZ-Solutions-Desafio-Tecnico-Front-End/#/login)

[https://thiago-pereira79.github.io/HMZ-Solutions-Desafio-Tecnico-Front-End/#/login](https://thiago-pereira79.github.io/HMZ-Solutions-Desafio-Tecnico-Front-End/#/login)

Credenciais públicas exclusivamente demonstrativas:

| Campo  | Valor                |
| ------ | -------------------- |
| E-mail | `eve.holt@reqres.in` |
| Senha  | `Hmz#26Demo8!`       |

A senha alternativa foi aceita nos testes realizados com o endpoint da ReqRes, mas não é garantida pela documentação oficial do serviço.

## Capturas de tela

As capturas usam dados demonstrativos controlados somente durante sua geração. A aplicação permanece integrada à API ReqRes.

### Tela de login

![Tela de login](docs/capturas-release/01-login.png)

### Painel de gerenciamento de usuários

![Painel de usuários](docs/capturas-release/02-usuarios.png)

### Edição de usuário

![Edição de usuário](docs/capturas-release/03-edicao.png)

### Experiência mobile

![Painel em viewport mobile](docs/capturas-release/07-mobile.png)

## Funcionalidades

- Login demonstrativo, validação do formulário, alternância de visibilidade da senha e logout.
- Listagem de usuários com avatar, nome, sobrenome, e-mail e ID.
- Paginação com 5, 10 ou 25 registros por página.
- Consulta individual por ID e edição em modal.
- Criação complementar, exclusão com confirmação e restauração dos dados da demonstração.
- Estados de carregamento, vazio, falhas de rede e respostas inválidas.
- Layout responsivo, sidebar recolhível, navegação por teclado e gerenciamento de foco nos diálogos.

## Tecnologias

React 19, TypeScript 6 em modo estrito, Vite 8, React Router 7, Axios, Tailwind CSS 4, Lucide React, React Hook Form, Zod, Vitest, React Testing Library, Playwright, ESLint e Prettier.

## Pré-requisitos

- Node.js 22.22.2 ou superior na série 22, 24.15.0 ou superior na série 24, ou 26 ou superior, conforme as faixas declaradas pelas ferramentas do projeto.
- pnpm 11.25.0.

Foram validados Node.js 22.22.2 e pnpm 11.25.0 na preparação da release candidate. Também houve verificações locais com Node.js 24.22.3. A faixa declarada não significa que cada versão intermediária tenha sido executada.

## Instalação e execução

```sh
git clone https://github.com/thiago-pereira79/HMZ-Solutions-Desafio-Tecnico-Front-End.git
cd HMZ-Solutions-Desafio-Tecnico-Front-End
pnpm install --frozen-lockfile
cp .env.example .env
pnpm dev
```

Abra `http://127.0.0.1:5173`. O arquivo `.env` é opcional. `pnpm dev` usa a porta 5173 quando disponível; se estiver ocupada, o Vite escolhe outra e informa o endereço no terminal.

## Variáveis de ambiente

| Variável              | Uso                                                                                                                                        |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `VITE_API_BASE_URL`   | URL-base da API; por padrão, `https://reqres.in/api`.                                                                                      |
| `VITE_REQRES_API_KEY` | Chave opcional enviada no cabeçalho `x-api-key`. Sem ela, chamadas não autenticadas podem estar sujeitas a restrições e limites da ReqRes. |

O workflow do GitHub Actions fornece `VITE_REQRES_API_KEY` ao build usando o secret de mesmo nome. Qualquer variável com prefixo `VITE_` é incorporada ao JavaScript entregue ao navegador; portanto, uma chave incluída no bundle pode ser visualizada pelo público. O secret configura o processo de build, mas não mantém confidencial um valor que acaba publicado no front-end. Não configure credenciais privadas em variáveis `VITE_*`.

## Endpoints

A API usa `https://reqres.in/api` como base. As chamadas incluem `Accept: application/json`; quando `VITE_REQRES_API_KEY` está definida, também enviam `x-api-key`.

| Método | Endpoint                       | Uso                                                                                                  |
| ------ | ------------------------------ | ---------------------------------------------------------------------------------------------------- |
| POST   | `/api/login`                   | Login demonstrativo.                                                                                 |
| GET    | `/api/users?page=1&per_page=5` | Carrega o catálogo em páginas de cinco; o serviço consulta as páginas restantes informadas pela API. |
| GET    | `/api/users/{id}`              | Consulta individual e carregamento de usuário para edição.                                           |
| PUT    | `/api/users/{id}`              | Envia alterações de nome, sobrenome e e-mail.                                                        |
| DELETE | `/api/users/{id}`              | Exclui o registro após confirmação.                                                                  |
| POST   | `/api/users`                   | Criação complementar.                                                                                |

Recuperação de senha, cadastro de conta e upload de avatar não fazem parte dos fluxos implementados.

## Dados e limitações da ReqRes

A ReqRes funciona como Fake API para este desafio: confirma login e operações de escrita, mas as alterações não ficam persistidas no servidor. Criações, atualizações e exclusões confirmadas são reconciliadas localmente no navegador. “Restaurar dados” remove essa reconciliação local; ela não sincroniza entre dispositivos.

As credenciais são públicas e apenas demonstrativas. A proteção de rotas é feita no front-end e não representa autorização no servidor. A senha não é armazenada; a sessão demonstrativa usa `sessionStorage`, e o servidor não oferece revogação de token pela aplicação. Esse fluxo não deve ser usado como autenticação de produção.

## Estrutura do projeto

```text
src/
  components/   layout, controles e componentes de usuários
  contexts/     sessão demonstrativa
  hooks/        operações e estado de usuários
  pages/        login e gerenciamento
  routes/       rotas e proteção de interface
  schemas/      validação Zod e contratos
  services/     API e reconciliação local
  styles/       tokens e estilos responsivos
  tests/        Vitest e React Testing Library
e2e/            fluxos de navegador com Playwright
docs/
  capturas-release/  imagens demonstrativas desta versão
  REQUISITOS.md      resumo do escopo do desafio
```

## Qualidade e build

```sh
pnpm lint
pnpm typecheck
pnpm test
pnpm exec playwright install chromium webkit
pnpm test:e2e
pnpm format:check
pnpm build
pnpm preview
```

Os testes Playwright padrão interceptam a API para resultados repetíveis. O teste de login e listagem com a API real é opt-in e consome a cota pública:

```sh
REAL_API=1 pnpm test:e2e --grep reais
```

## Validações realizadas

### Resultados históricos da release candidate

- Vitest: 74 testes aprovados.
- Playwright: 140 casos aprovados e dois testes opt-in ignorados na suíte padrão Chromium/WebKit.
- ESLint, typecheck, formatação e build: aprovados.
- Login e listagem verificados com a API real; os seis endpoints foram validados com a chave pública ReqRes.
- Os testes de regressão das seis correções de engenharia passaram nos motores de navegador disponíveis.

Esses números são contagens de testes, não percentual de cobertura. As capturas usam respostas controladas. Não foram validados zoom nativo, dispositivos físicos ou leitores de tela; o Firefox não iniciou no ambiente de validação devido a uma falha na criação do perfil do navegador. Não se declara conformidade integral com WCAG.

### Verificação da publicação nesta revisão

Em 5 de dezembro de 2026, a branch local foi sincronizada até o commit `5dfb012`. A demonstração respondeu com HTTP 200 e o workflow mais recente consultado concluiu com sucesso nesse commit. Esta revisão atualiza somente a documentação: lint, typecheck, Vitest, Playwright e build não foram reexecutados após a sincronização.

## Publicação e CI/CD

O repositório oficial é [HMZ-Solutions-Desafio-Tecnico-Front-End](https://github.com/thiago-pereira79/HMZ-Solutions-Desafio-Tecnico-Front-End), e a hospedagem é feita no [GitHub Pages](https://thiago-pereira79.github.io/HMZ-Solutions-Desafio-Tecnico-Front-End/#/login). O workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) é acionado em `push` para `main` ou manualmente por `workflow_dispatch`.

O workflow possui dois jobs:

1. **Build** — usa Ubuntu, configura Node.js 22.22.2 e pnpm 11.25.0, instala dependências com lockfile congelado, configura o Pages, executa `tsc -b` e o build do Vite com o caminho-base do repositório, e envia o artefato de produção.
2. **Deploy** — depende do sucesso do build, recupera o artefato e publica no GitHub Pages.

No ambiente local padrão (`BASE_URL=/`), a aplicação usa `BrowserRouter`. Com o caminho-base do Pages, usa `HashRouter` para compatibilidade com a publicação em subdiretório. O artefato estático é gerado em `dist/` por `pnpm build`.

O workflow publica o build; lint e testes não fazem parte dos passos definidos nesse workflow.

## Autor

**Thiago Pereira** · [GitHub](https://github.com/thiago-pereira79)
