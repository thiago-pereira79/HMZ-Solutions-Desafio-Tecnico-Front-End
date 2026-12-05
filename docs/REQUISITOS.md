# Análise dos requisitos

Fontes: PDF original (uma página) e três wireframes PNG fornecidos, confrontados com a solicitação detalhada. Os originais permanecem fora do repositório.

| Categoria             | Requisito                         | Implementação                                   |
| --------------------- | --------------------------------- | ----------------------------------------------- |
| Obrigatório no PDF    | React e login POST                | React, AuthContext, formulário validado         |
| Obrigatório no PDF    | Lista com cinco registros         | GET paginado + catálogo reconciliado            |
| Obrigatório no PDF    | Consulta individual               | Consulta por ID e abertura de edição            |
| Obrigatório no PDF    | PUT e DELETE                      | Serviço real, validação e confirmação           |
| Obrigatório no pedido | Stack, arquitetura e strict       | Configuração e camadas específicas              |
| Obrigatório no pedido | Sessão e proteção de rotas        | sessionStorage, contexto, logout                |
| Obrigatório no pedido | Erros e estados intermediários    | Timeout, skeleton, alerta, vazio, retry manual  |
| Obrigatório no pedido | Consistência local                | Criações, atualizações e tombstones confirmados |
| Obrigatório no pedido | Acessibilidade e responsividade   | Dialog, teclado, foco, labels e layouts fluidos |
| Obrigatório no pedido | Qualidade e documentação          | Vitest, RTL, Playwright, lint, tipos e README   |
| Complementar          | Botão Novo                        | POST validado, formulário reaproveitado         |
| Complementar          | Restaurar demonstração            | Confirmação e limpeza da reconciliação          |
| Fora do escopo        | Recuperar senha e registrar conta | Sem fluxos fictícios                            |
| Fora do escopo        | Publicar ou enviar a terceiros    | Nenhuma publicação ou envio                     |

## Ambiguidades resolvidas

Os campos “Cell” foram substituídos pelos dados reais. O e-mail é o identificador de login. A legenda do wireframe indica dez linhas, mas o endpoint e o pedido indicam cinco: prevalecem cinco. Os arquivos recebidos são PNG, não WEBP. O número de registros vem da API e não dos números ilustrativos do wireframe.

O token não confere permissões reais. A identidade “Administrador” descreve a sessão da demonstração, não um papel fornecido pela ReqRes. Os campos não suportados (upload, cargos, senha de usuário do catálogo) não foram inventados.

A paginação local após carregar as páginas remotas é uma decisão explícita para compatibilizar mutações não persistentes com exclusões e novos registros. A consulta de um registro criado localmente é a exceção documentada ao GET prévio, pois a Fake API não consegue recuperá-lo.
