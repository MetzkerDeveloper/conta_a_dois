# Passkeys e sessões

- AUTH_URL é a origem canônica HTTPS (localhost para testes). As credenciais são vinculadas ao hostname.
- Login por senha e recuperação permanecem disponíveis. Cadastro de chaves pelo perfil após autenticação recente (5 minutos).
- Sessão de 1h, renovação automática do Better Auth desabilitada. POST de atividade com origem validada e cookie autenticado; interação confiável do navegador, limitada a uma chamada a cada 30s. Não renova em polling, foco, prefetch ou offline.
- A expiração é aplicada no banco e validada pelo Better Auth. Um cliente malicioso que possua uma sessão válida pode simular atividade HTTP; o navegador não oferece prova criptográfica de atividade humana.
- A migration 0008 cria a tabela de credenciais; 0009 invalida sessões com validade superior a uma hora em relação à última atualização. Usuários afetados precisarão entrar novamente. Não altera contas, senhas ou dados financeiros.
- Antes de publicar: backup, executar npm ci e npm run db:migrate com DATABASE_URL_UNPOOLED de produção, só então liberar deploy Vercel. Desabilitar o deploy automático de produção antes de ativar o fluxo manual abaixo; não manter duas rotas de publicação concorrentes. Não executar migrations no build de preview.
- Validar Android/iOS PWA real, cadastro, login, revogação, expiração e fallback por senha. Não armazenamos biometria.

## Publicação controlada

O workflow Publicar produção é manual (workflow_dispatch), restrito à main e ao environment production, com concorrência serializada. Configure no GitHub o secret DATABASE_URL_UNPOOLED e os secrets VERCEL_TOKEN, VERCEL_ORG_ID, VERCEL_PROJECT_ID nesse environment. Configure as regras de proteção disponíveis no plano. A Vercel deve continuar com suas variáveis de produção configuradas. Desative a publicação automática da integração Git para main antes de usar este workflow. A etapa de build ocorre antes da migration; somente após a migration bem-sucedida o artefato pré-compilado é publicado. Revise o backup e o commit selecionado antes de iniciar. Não use a mesma base para previews. A janela entre migration e publicação pode desconectar sessões; a versão anterior ainda pode criar sessões de sete dias nesse intervalo, portanto a aplicação nova também limita a validade de sessões antigas no servidor. Se o deploy falhar, mantenha a migration aditiva e corrija/reexecute o deploy; não restaure dados indiscriminadamente.

A validação de dispositivos reais continua obrigatória. Não habilitar produção antes dos testes.

## Abertura do PWA

Na tela de login do PWA instalado, tenta-se abrir o diálogo WebAuthn automaticamente uma vez por montagem, em primeiro plano e em dispositivo compatível. Cancelamento ou bloqueio pelo navegador não gera erro automático; o botão manual e a senha continuam disponíveis. Sair explicitamente suprime uma tentativa para evitar login imediato após logout. Não há mudança na expiração da sessão nem no banco. A sessão válida continua acessando o painel sem solicitar biometria. O navegador controla a exibição do diálogo e pode exigir um toque. Validar em Android e iOS reais.
