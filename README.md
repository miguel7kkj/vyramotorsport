# Vyramotorsport

Desenvolva a VYRA Social, uma rede social premium dedicada ao automobilismo, conectando fãs, pilotos, equipes, campeonatos e criadores de conteúdo.



Crie uma aplicação web responsiva, instalável como PWA, com experiência visual semelhante à de um aplicativo nativo iOS.



Prioridades: design profissional, Liquid Glass, desempenho, funcionalidades reais, segurança e escalabilidade.



Se o projeto original da VYRA for anexado, preserve sua identidade visual, logos, navegação e funcionalidades. Não reconstrua componentes que já funcionam sem necessidade.



1. TECNOLOGIAS E ARQUITETURA



Frontend:



- React + TypeScript + Vite.

- Tailwind CSS.

- shadcn/ui personalizado.

- Lucide React.

- Motion/Framer Motion.

- React Router.

- TanStack Query.

- React Hook Form + Zod.

- i18next.



Backend:



- Preferencialmente Lovable Cloud.

- Sem configuração ou conexão com Supabase externo.

- Autenticação, banco de dados e armazenamento gerenciados.

- Autorização validada no servidor.

- Dados persistentes e consultas paginadas.



Caso algum serviço não esteja disponível, informe a limitação antes de propor outra infraestrutura.



Não implemente autenticação falsa, senhas no navegador ou localStorage como banco definitivo.



Organize o código em componentes reutilizáveis, serviços, hooks, páginas, tipos e configurações.



2. DESIGN — LIQUID GLASS iOS 26



Crie uma interface inspirada no Liquid Glass da Apple, com profundidade, transparência, iluminação e movimento natural.



Utilize:



- "backdrop-filter" e transparências controladas.

- Reflexos e bordas luminosas sutis.

- Sombras suaves e profundidade entre camadas.

- Animações spring.

- Superfícies flutuantes.

- Tipografia Inter ou equivalente.

- Ícones Lucide.

- Bordas arredondadas e espaçamento consistente.



Componentes reutilizáveis:

"GlassButton", "GlassModal", "GlassSheet", "GlassTabBar", "GlassNavigation", "GlassDropdown", "GlassToast", "GlassSearchBar".



Aplique Liquid Glass principalmente em navegação, menus, modais e controles interativos. Mantenha publicações e textos legíveis.



Não use gradientes excessivos, emojis como ícones, dashboards genéricos ou efeitos 3D pesados.



O objetivo é reproduzir a estética Liquid Glass na web, não utilizar APIs nativas de SwiftUI.



3. TEMAS E IDIOMAS



Temas:



- Dark: grafite profundo, superfícies escuras e vidro translúcido.

- Light: branco, cinza suave e vidro claro.

- AMOLED: preto puro "#000000", alto contraste e vidro escuro.



Aplique os temas globalmente, inclusive em modais, menus, notificações e navegação.



Persista as preferências e evite flashes de tema incorreto.



Idiomas:



- Português brasileiro (padrão).

- Inglês.

- Espanhol.



Centralize as traduções e permita mudanças sem recarregar a aplicação.



4. NAVEGAÇÃO



Mobile-first, com barra inferior flutuante em Liquid Glass:



1. Início — Paddock.

2. Explorar.

3. Publicar.

4. Notificações.

5. Perfil.



Requisitos:



- Indicador ativo animado.

- Ícones vetoriais.

- Respeito às safe areas.

- Transições suaves.

- Navegação horizontal por gestos entre telas compatíveis.

- Scroll vertical independente.

- Sem conflitos com galerias, vídeos ou controles.

- Sem sobreposição da barra ao conteúdo.



No desktop, utilize navegação lateral responsiva.



No cabeçalho do Paddock, mantenha a logo VYRA e os botões de notificações e configurações lado a lado.



5. FUNCIONALIDADES SOCIAIS



Paddock



Feed com abas 'Para você' e 'Seguindo'.



Publicações com:



- Texto, imagens e vídeos.

- Hashtags e menções.

- Avatar, nome, @usuário e data.

- Curtidas, comentários e respostas.

- Republicações e compartilhamento.

- Salvamento e denúncia.

- Paginação e carregamento progressivo.



A animação de curtida deve afetar somente o coração, sem deslocar o card.



Criar publicação



Editor em modal ou bottom sheet com:



- Texto.

- Upload de imagens e vídeos.

- Pré-visualização.

- Hashtags e menções.

- Seleção de modalidade.

- Validação de arquivos.

- Progresso de upload.



Perfis



- Avatar e capa.

- Nome e @usuário único.

- Biografia.

- Modalidade favorita.

- Seguidores e seguindo.

- Publicações e mídias.

- Edição de perfil.

- Configurações de privacidade.

- URL pública "/u/usuario".



Explorar



Pesquisa real de usuários, publicações, hashtags e modalidades, com filtros e tendências baseadas nos dados disponíveis.



Modalidades



Inclua Fórmula 1, NASCAR, IndyCar, F2, F3, Endurance, Kart e outras categorias.



Cada modalidade terá uma página própria com publicações e comunidades relacionadas.



Use as logos fornecidas no projeto:



- F1: logo vermelha.

- NASCAR: logo original multicolorida.



Preserve transparência, proporções e visibilidade nos três temas. Não invente logos oficiais.



Notificações



Curtidas, comentários, menções, seguidores, republicações e mensagens.



Inclua estados lida/não lida, contadores e atualização em tempo real quando disponível.



Mensagens



Conversas privadas, envio de texto, atualização em tempo real, indicadores de não lidas, bloqueio e compartilhamento de publicações.



Somente participantes autorizados podem acessar mensagens.



6. AUTENTICAÇÃO E CONFIGURAÇÕES



Implemente cadastro, login, recuperação de senha, confirmação de e-mail, logout e proteção de rotas.



Utilize autenticação gerenciada, com validação segura de sessões e permissões.



Configurações:



- Conta e perfil.

- Segurança.

- Privacidade.

- Notificações.

- Aparência.

- Idioma.

- Usuários bloqueados.

- Exclusão de conta.

- Sobre a VYRA.



Todos os menus e modais devem seguir o design Liquid Glass.



7. BANCO DE DADOS E SEGURANÇA



Estruture entidades para:

"profiles", "posts", "post_media", "likes", "comments", "follows", "reposts", "bookmarks", "hashtags", "notifications", "conversations", "messages", "settings", "reports", "blocks" e "modalities".



Implemente:



- Relacionamentos e índices.

- Restrições de unicidade.

- Permissões por usuário.

- Validação de dados.

- Paginação.

- Armazenamento seguro de mídia.

- Controle de uploads.

- Proteção contra XSS e spam.

- Limitação de requisições.

- Moderação e denúncias.



Crie uma área administrativa protegida por autorização no servidor, com gerenciamento de denúncias, conteúdo e usuários.



Nunca exponha credenciais privadas ou permissões administrativas no frontend.



8. ANIMAÇÕES E FEEDBACK



Utilize Motion/Framer Motion para:



- Transições entre páginas.

- Abertura e fechamento de modais.

- Curtidas.

- Botões.

- Menus.

- Navegação.

- Troca de tema.

- Notificações.

- Skeleton loading.



Priorize transições naturais de aproximadamente 150–350 ms, ajustadas à interação.



Respeite "prefers-reduced-motion".



Crie toasts Liquid Glass com fechamento automático para mensagens temporárias e opção de fechamento manual.



Evite notificações duplicadas ou permanentes por erro de implementação.



9. PERFORMANCE E PWA



Otimize para Android, iOS, tablets e desktop.



Utilize:



- Lazy loading.

- Code splitting.

- Cache de consultas.

- Paginação.

- Otimização de imagens.

- Renderização eficiente.

- Tratamento de conexões lentas.

- Estados de erro e carregamento.

- Acessibilidade e navegação por teclado.



Prepare PWA com manifesto, ícones, splash screen e estratégia de cache apropriada.



Inclua metadados SEO, Open Graph, página 404, páginas legais e suporte a domínio personalizado.



Não configure domínio definitivo até eu fornecê-lo.



10. EXECUÇÃO POR FASES



Fase 1 — Interface

Design System Liquid Glass, identidade VYRA, temas, idiomas, navegação, páginas responsivas e animações.



Fase 2 — Infraestrutura

Backend gerenciado, autenticação, banco de dados, perfis e configurações persistentes.



Fase 3 — Rede social

Feed, publicações, upload de mídia, curtidas, comentários, seguidores e hashtags.



Fase 4 — Comunidade

Modalidades, pesquisa, notificações, mensagens e moderação.



Fase 5 — Produção

Segurança, testes, otimização, PWA, acessibilidade e publicação.



11. REGRAS DE DESENVOLVIMENTO



1. Execute somente a fase solicitada.

2. Preserve o código e as funcionalidades existentes.

3. Reutilize componentes e dependências já instalados.

4. Não reescreva arquivos inteiros para pequenas alterações.

5. Não adicione bibliotecas sem necessidade.

6. Não implemente funcionalidades fictícias como definitivas.

7. Não altere a identidade visual sem autorização.

8. Não utilize Supabase externo.

9. Evite consultas, operações e alterações desnecessárias.

10. Ao concluir uma fase, informe resumidamente o que foi implementado, testado e o que permanece pendente.



12. PRIMEIRA EXECUÇÃO



Implemente exclusivamente a Fase 1.



Crie uma pré-visualização navegável e responsiva da VYRA Social, com Liquid Glass, temas Dark/Light/AMOLED, idiomas PT-BR/EN/ES, barra inferior, gestos, Paddock, Explorar, Modalidades, Perfil e Configurações.



Utilize dados demonstrativos claramente identificados apenas para a pré-visualização visual.



Não configure autenticação ou banco de dados nesta fase.



Não implemente as fases seguintes sem minha autorização.



Resultado esperado: uma interface VYRA Social premium, consistente, fluida e pronta para receber as funcionalidades reais nas próximas fases.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://vyramotorsport.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/be1614a7-8acd-4ff8-85cc-087025befb87).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
