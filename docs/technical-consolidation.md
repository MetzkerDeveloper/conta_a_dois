# Consolidação técnica — fase 2

## Escopo e decisões

Esta entrega é incremental. Não altera o motor financeiro, contratos de autorização, migrations ou dependências. A demonstração permanece isolada. Não há evidência de volume/latência de produção suficiente para justificar novos índices, cache compartilhado de dados financeiros ou mudança de infraestrutura.

| Área | Alteração | Validação |
|---|---|---|
| Acessibilidade | Contraste de texto secundário e sucesso, espaço para foco, menu de tema em telas estreitas | E2E 320 px, revisão manual de teclado e contraste ainda necessária |
| Consultas | Filtro de pagador aceita IDs textuais; ajustes não consultam categorias; histórico limita vigências antigas a uma por membro | Integração e contagem de SELECTs |
| Integridade | Exportação usa uma transação repeatable read read only | Conferir exportação autenticada e concorrência em ambiente de teste |
| Performance | Memoização de sessão apenas no render do servidor; refresh evita diálogos/formulários ativos | E2E e medição posterior |
| Segurança | Cabeçalhos defensivos e bloqueio de alterações especulativas/cross-site na rota legada de competência | E2E dos cabeçalhos; auditoria de dependências ainda necessária |
| Manutenção | Remove ref não utilizada e sincroniza filtros com URL; padroniza tela de erro da demo | E2E |
| Operação | Procedimento abaixo | Executar em ambiente autorizado |

## Critérios de aceite e limites

- npm ci, lint, typecheck, unitários, integração, build e E2E desktop/mobile no PR para develop.
- Não repetir CI na main; publicar somente conteúdo validado e aprovado.
- WCAG 2.2 AA não é certificada por esta entrega. Testes manuais com teclado, leitores de tela, zoom 200%/400%, contraste em estados interativos e axe-core ficam pendentes. Não instalar dependência sem lockfile verificável.
- Sem acesso a métricas reais, não declarar ganhos percentuais nem resultados Lighthouse.
- Antes de alterar índices, executar EXPLAIN (ANALYZE, BUFFERS) de SELECTs representativos em banco de teste com distribuição realista; medir p50/p95 e linhas lidas. Índices atuais incluem despesas por casal/mês/vencimento, categorias por casal, rendas e repasses por casal/mês. Busca ILIKE com curingas merece avaliação específica.
- Exportação ainda materializa o histórico na memória; avaliar streaming/limites após medir volume. Não alterar contrato JSON nesta entrega.
- Verificar npm audit --omit=dev e npm audit em ambiente com registro npm; avaliar advisories, atualizar lockfile e repetir testes. Não usar audit fix --force automaticamente.
- CSP exige validar script de tema inline, Next e recursos necessários; não inserir política que quebre hidratação sem ensaio.
- Não habilitar cache de sessão entre requisições nem alterar parâmetros do pool sem medir conexões.

## Operação e escala

1. Vercel: medir taxa de erros 5xx, duração p95 das rotas autenticadas, cold starts e uso de memória. Não registrar payloads financeiros, tokens, cookies, IDs ou SQL com parâmetros.
2. Neon: monitorar conexões, CPU, armazenamento, consultas lentas e limites do plano. Confirmar URL pooled em produção e capacidade de recuperação. Testar restauração em projeto isolado, nunca sobrescrever produção.
3. Medir LCP, INP e CLS com navegação real desktop/mobile; metas p75: 2,5 s, 200 ms e 0,1. Lighthouse é diagnóstico de laboratório, não substitui dados reais.
4. Incidentes: identificar release, verificar logs sanitizados de autenticação e banco, avaliar escopo e impacto, reverter deployment se necessário. Não executar operações destrutivas durante diagnóstico.
5. Após aprovação do PR, verificar árvore de develop e main, deploy, smoke test de login, despesas, repasses, exportação e demonstração. Excluir branch de trabalho quando integrada (se permitido). Proteger develop/main contra exclusão.
