# PWA — primeira versão e beta privado

## Instalação
- Android: Chrome/Edge, menu Mais > Instalar aplicativo; também disponível na navegação do sistema.
- iOS/iPadOS: Safari > Compartilhar > Adicionar à Tela de Início. Confirme abrir como app da web quando disponível.
- Desktop: navegador compatível, menu Instalar.
- O manifest inicia em /casal. Se não houver sessão válida, o fluxo de login existente é utilizado. A demo continua acessível em /.

## Arquitetura
Manifest nativo do App Router, PNGs públicos (192, 512, maskable, Apple 180), service worker em /sw.js e provider cliente. Sem bibliotecas novas, migrations ou permissões de push. A tela de abertura é gerada pelo sistema operacional a partir do manifest; aparência varia por plataforma.

Cache Storage contém apenas a lista explícita de cinco arquivos públicos /pwa/. Navegações usam rede, sem persistir respostas, e em falha de rede exibem HTML público sem dados do casal. Nenhum RSC, API, sessão, mutation ou dado financeiro é gravado pelo worker; CSS/JS estáticos usam o cache HTTP normal do navegador. Não há escrita offline, sincronização posterior ou notificações push. Dados já visíveis na página atual podem continuar visíveis até sair/recarregar; modo offline não equivale a logout.

O worker não usa skipWaiting automaticamente. O usuário pode aplicar versão aguardando, com confirmação antes do reload e proteção de campos/formulários detectáveis. Para novas releases que alterem worker/assets, incrementar CACHE no sw.js; a versão antiga é limpa na ativação. Atualizações de código sem alteração do worker seguem o fluxo normal de navegação/reload da aplicação. Não prometer aviso universal de todas as releases.

## Testes e aceite
CI: manifest, ícones, cabeçalhos, diálogo de instalação, fallback offline, allowlist de cache. Verificar lint, typecheck, testes existentes, build e E2E. Testar em HTTPS Vercel real: Android Chrome, iOS Safari, desktop Chrome/Edge; instalar, abrir pelo ícone, login, logout, expiração, navegação, offline/reconexão, nova versão e proteção de rascunhos. Confirmar que contas diferentes não deixam dados privados em Cache Storage. A instalação nativa e splash variam conforme navegador e SO; testes de emulação não substituem aparelhos reais.

## Beta
Convidar inicialmente 5–10 casais, testar durante uma competência, explicar privacidade e que não há transferência bancária, registrar feedback sem coletar valores financeiros, senhas ou tokens. Priorizar erros que impeçam login, cadastro, fechamento e repasse. Definir canal de suporte antes de ampliar o beta.
