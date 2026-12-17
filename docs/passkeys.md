# Passkeys e sessões

- AUTH_URL é a origem canônica HTTPS (localhost para testes). As credenciais são vinculadas ao hostname.
- Login por senha e recuperação permanecem disponíveis. Cadastro de chaves pelo perfil após autenticação recente (5 minutos).
- Sessão de 1h, renovação automática do Better Auth desabilitada. POST de atividade com origem validada e cookie autenticado; interação confiável do navegador, limitada a uma chamada a cada 30s. Não renova em polling, foco, prefetch ou offline.
- A expiração é aplicada no banco e validada pelo Better Auth. Um cliente malicioso que possua uma sessão válida pode simular atividade HTTP; o navegador não oferece prova criptográfica de atividade humana.
- Sessões existentes com expiração anterior à mudança precisam ser invalidadas antes da publicação. A migration de passkeys é aditiva.
- Antes de publicar: backup, executar npm ci e npm run db:migrate com DATABASE_URL_UNPOOLED de produção, invalidar sessões antigas em janela controlada, só então liberar deploy Vercel. Não executar migrations no build de preview.
- Validar Android/iOS PWA real, cadastro, login, revogação, expiração e fallback por senha. Não armazenamos biometria.
