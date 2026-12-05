# HMZ Solutions — Desafio técnico Front-end

Aplicação responsiva de gerenciamento de usuários feita para o desafio técnico da HMZ Solutions. Inclui autenticação demonstrativa, consulta e operações de usuários com a API ReqRes, paginação e reconciliação local das alterações.

As capturas abaixo usam dados demonstrativos interceptados somente durante a captura. A aplicação continua conectada à ReqRes.

![Tela de login](docs/capturas-release/01-login.png)

![Painel de usuários](docs/capturas-release/02-usuarios.png)

![Edição de usuário](docs/capturas-release/03-edicao.png)

![Painel em viewport mobile](docs/capturas-release/07-mobile.png)

## Funcionalidades

- Login validado, alternância de visibilidade da senha, sessão demonstrativa e logout.
- Listagem com avatar, nome, sobrenome, e-mail e ID; paginação de 5, 10 ou 25 usuários.
- Consulta individual por ID e edição em modal.
- Criação complementar, exclusão com confirmação e restauração dos dados da demonstração.
- Estados de carregamento, lista vazia, falhas de rede e respostas inválidas.
- Layout responsivo, sidebar recolhível, navegação por teclado e tratamento de foco em diálogos.

## Tecnologias

React 19, TypeScript 6 em modo estrito, Vite 8, React Router 7, Axios, Tailwind CSS 4, Lucide React, React Hook Form, Zod, Vitest, React Testing Library, Playwright, ESLint e Prettier.

## Pré-requisitos

A faixa declarada no projeto considera as ferramentas fixadas: Node.js **22.22.2 ou superior na série 22**, **24.15.0 ou superior na série 24**, ou **26 ou superior**. O ambiente efetivamente validado foi Node.js **22.22.2** e pnpm **11.25.0**; também foram executadas verificações no Node 24.22.3. A faixa é compatibilidade declarada pelas dependências, não significa que cada versão intermediária foi executada.

## Instalação e execução

```sh
pnpm install --frozen-lockfile
cp .env.example .env
pnpm dev
```

Abra `http://127.0.0.1:5173`. O arquivo `.env` é opcional. `VITE_API_BASE_URL` define o endereço da API e, como toda variável `VITE_*`, integra o bundle público. Não coloque chaves privadas nessa variável.

Credenciais públicas da demonstração ReqRes:

- E-mail: `eve.holt@reqres.in`
- Senha: `Hmz#26Demo8!`

## Endpoints

| Método | Endpoint                       | Uso                                          |
| ------ | ------------------------------ | -------------------------------------------- |
| POST   | `/api/login`                   | Login demonstrativo                          |
| GET    | `/api/users?page=1&per_page=5` | Carrega o catálogo em páginas de cinco       |
| GET    | `/api/users/{id}`              | Consulta e carrega usuário para edição       |
| PUT    | `/api/users/{id}`              | Envia alterações de nome, sobrenome e e-mail |
| DELETE | `/api/users/{id}`              | Exclusão após confirmação                    |
| POST   | `/api/users`                   | Criação complementar                         |

A criação usa o endpoint complementar `POST /api/users`. Recuperação de senha, cadastro de conta e upload de avatar não fazem parte da API e não são simulados.

## Dados e limitações da ReqRes

Os endpoints clássicos da ReqRes são uma Fake API: confirmam login e operações de escrita, mas as alterações não ficam persistidas no servidor. A aplicação guarda no `localStorage` as criações, atualizações e exclusões confirmadas, e reconcilia essas alterações com o catálogo remoto. “Restaurar dados” remove as alterações locais. O armazenamento pertence ao navegador e não sincroniza entre dispositivos ou abas.

A autenticação é demonstrativa. A proteção de rotas ocorre somente no frontend; não substitui autorização no servidor. A senha não é armazenada. A sessão usa `sessionStorage`, não há revogação de token pelo servidor e a aplicação não deve ser tratada como autenticação de produção.

## Estrutura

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

Os testes Playwright padrão interceptam a API para produzir resultados repetíveis. O fluxo de login/listagem real é opt-in e consome a cota pública:

```sh
REAL_API=1 pnpm test:e2e --grep reais
```

## Validações desta versão

Na preparação da release candidate foram executados, em uma cópia isolada dos arquivos de publicação, instalação frozen, lint, typecheck, Vitest, Playwright, formatação, build e execução do build. Resultado: **74 testes Vitest aprovados; 140 casos Playwright aprovados e dois testes opt-in ignorados** na suíte Chromium/WebKit; verificações restantes aprovadas. Os testes específicos das seis correções de engenharia passaram em ambos os motores. Login e listagem foram verificados também contra a API real.

Esses números são contagem de testes, não percentual de cobertura. As capturas incluídas foram produzidas com dados demonstrativos controlados. Não foram validados zoom nativo do navegador, dispositivos físicos ou leitores de tela. Firefox não iniciou neste ambiente por falha do perfil do navegador. Não se declara conformidade integral WCAG.

## Publicação

Gere `dist/` com `pnpm build` e hospede-o em HTTPS. Configure fallback de rotas para `/index.html` para permitir acesso direto a `/usuarios`. Ainda não há endereço de deploy nem repositório remoto publicado.
