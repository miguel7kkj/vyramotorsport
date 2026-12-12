import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { accountCopy } from "./account-copy";

export const LANGS = ["pt-BR", "en", "es"] as const;
export type Lang = (typeof LANGS)[number];

const pt = {
  accountUi: accountCopy["pt-BR"],
  messages: { search: "Buscar pessoas para conversar…", refresh: "Atualizar conversas", restricted: "Esta pessoa não pode receber suas mensagens.", failed: "Não foi possível carregar ou enviar a mensagem. Tente novamente.", unavailable: "Conversa indisponível.", noMessages: "Nenhuma mensagem ainda.", empty: "Você ainda não tem conversas.", unread: "Mensagens não lidas", older: "Mensagens anteriores", write: "Escreva uma mensagem…", send: "Enviar mensagem" },
  nav: { paddock: "Paddock", explore: "Explorar", create: "Publicar", notifications: "Notificações", profile: "Perfil", modalities: "Modalidades", settings: "Configurações", messages: "Mensagens" },
  landing: { eyebrow: "A rede social do automobilismo", titleA: "O automobilismo", titleB: "nos une.", subtitle: "Seu paddock, suas categorias e sua comunidade em uma experiência premium.", join: "Entrar na VYRA", open: "Abrir a VYRA", discover: "Descobrir", live: "Comunidade em movimento", features: "Feita para quem vive corridas", built: "Tudo que move sua paixão.", cta: "Seu lugar no paddock começa agora." },
  auth: { signIn: "Entrar", signUp: "Criar conta", hero: "O automobilismo nos une.", signinTitle: "Entrar na VYRA", signupTitle: "Criar sua conta", forgotTitle: "Recuperar senha", welcome: "Seu lugar no paddock começa aqui.", checkEmail: "Verifique seu e-mail", checkEmailText: "Enviamos um link para você continuar com segurança.", backSignIn: "Voltar para o login", name: "Nome", usernameInvalid: "Use de 3 a 30 letras minúsculas, números, pontos ou sublinhados.", emailInvalid: "Digite um e-mail válido.", error: "Não foi possível continuar.", password: "Senha", google: "Continuar com Google", or: "ou", forgot: "Esqueci minha senha", noAccount: "Não tem uma conta?", hasAccount: "Já tem uma conta?", signinAction: "Entrar", signupAction: "Criar conta", forgotAction: "Enviar link de recuperação", newPassword: "Nova senha", passwordUpdated: "Senha atualizada com sucesso.", recoveryInvalid: "O link de recuperação é inválido ou expirou.", resetTitle: "Redefinir senha", updatePassword: "Atualizar senha" },
  legal: { privacy: "Privacidade", terms: "Termos" },
  demo: "Pré-visualização · dados demonstrativos",
  feed: { forYou: "Para você", following: "Seguindo", loadMore: "Carregar mais", end: "Você chegou ao fim", empty: "Nenhuma publicação por aqui ainda.", error: "Não foi possível carregar as publicações." },
  post: { like: "Curtir", comment: "Comentar", comments: "Comentários", repost: "Republicar", share: "Compartilhar", save: "Salvar", report: "Denunciar", more: "Mais opções", delete: "Excluir publicação", deleted: "Publicação excluída.", copied: "Link copiado", saved: "Publicação salva", unsaved: "Removida dos salvos", reported: "Denúncia registrada (demo)", reposted: "Republicado", unreposted: "Republicação removida", views: "Visualizações", reply: "Responder", replyingTo: "Respondendo a", noComments: "Nenhum comentário ainda.", writeComment: "Escreva um comentário…", translate: "Traduzir publicação", translating: "Traduzindo…", original: "Ver original", viewTranslation: "Ver tradução", translationFailed: "Não foi possível traduzir agora." },
  create: { title: "Nova publicação", placeholder: "O que está acontecendo na pista?", media: "Mídia", modality: "Modalidade", publish: "Publicar", cancel: "Cancelar", published: "Publicação criada.", failed: "Não foi possível publicar.", uploading: "Enviando mídia: {{done}}/{{total}}", removeMedia: "Remover mídia", demoNote: "Publicação real disponível na Fase 3.", invalid: "Arquivo inválido. Use até 4 imagens ou vídeos de 50 MB." },
  explore: { search: "Buscar pilotos, equipes, hashtags…", trending: "Em alta", people: "Pessoas", posts: "Publicações", tags: "Hashtags", all: "Tudo", noResults: "Nenhum resultado" },
  notif: { title: "Notificações", markAll: "Marcar todas como lidas", liked: "curtiu sua publicação", commented: "comentou", mentioned: "mencionou você", followed: "começou a seguir você", reposted: "republicou", messaged: "enviou uma mensagem", unread: "Não lidas", empty: "Nenhuma notificação por aqui." },
  profile: { followers: "seguidores", following: "seguindo", posts: "Publicações", media: "Mídia", edit: "Editar perfil", follow: "Seguir", favorite: "Modalidade favorita", verified: "Conta verificada", followersTitle: "Seguidores", followingTitle: "Seguindo", emptyConnections: "Nenhuma conta por aqui ainda." },
  player: { video: "Vídeo da publicação", play: "Reproduzir", pause: "Pausar", mute: "Silenciar", unmute: "Ativar som", progress: "Progresso do vídeo", fullscreen: "Tela cheia" },
  mod: { title: "Modalidades", subtitle: "Comunidades por categoria", members: "membros", join: "Participar", communities: "Comunidades", view: "Visualizar", grid: "Grade", list: "Lista", byMembers: "Mais membros", byName: "Nome (A–Z)" },
  settings: { title: "Configurações", account: "Conta e perfil", security: "Segurança", privacy: "Privacidade", notifications: "Notificações", appearance: "Aparência", language: "Idioma", blocked: "Usuários bloqueados", delete: "Excluir conta", about: "Sobre a VYRA", theme: { light: "Claro", dark: "Escuro", amoled: "AMOLED" }, saveError: "Não foi possível salvar a preferência na sua conta.", soon: "Disponível nas próximas fases", aboutText: "VYRA Social é a rede premium do automobilismo. Versão de pré-visualização 0.1." },
  common: { close: "Fechar", back: "Voltar", now: "agora", retry: "Tentar novamente", loading: "Carregando" },
};
type Dict = typeof pt;
const en: Dict = {
  accountUi: accountCopy.en,
  messages: { search: "Find people to message…", refresh: "Refresh conversations", restricted: "This person cannot receive your messages.", failed: "Could not load or send the message. Try again.", unavailable: "Conversation unavailable.", noMessages: "No messages yet.", empty: "You have no conversations yet.", unread: "Unread messages", older: "Older messages", write: "Write a message…", send: "Send message" },
  nav: { paddock: "Paddock", explore: "Explore", create: "Post", notifications: "Notifications", profile: "Profile", modalities: "Series", settings: "Settings", messages: "Messages" },
  landing: { eyebrow: "The motorsport social network", titleA: "Motorsport", titleB: "unites us.", subtitle: "Your paddock, your series and your community in one premium experience.", join: "Join VYRA", open: "Open VYRA", discover: "Discover", live: "A community in motion", features: "Built for racing people", built: "Everything that drives your passion.", cta: "Your place in the paddock starts now." },
  auth: { signIn: "Sign in", signUp: "Sign up", hero: "Motorsport unites us.", signinTitle: "Sign in to VYRA", signupTitle: "Create your account", forgotTitle: "Reset your password", welcome: "Your place in the paddock starts here.", checkEmail: "Check your email", checkEmailText: "We sent you a secure link to continue.", backSignIn: "Back to sign in", name: "Name", usernameInvalid: "Use 3–30 lowercase letters, numbers, dots or underscores.", emailInvalid: "Enter a valid email address.", error: "We could not continue.", password: "Password", google: "Continue with Google", or: "or", forgot: "Forgot password", noAccount: "Don't have an account?", hasAccount: "Already have an account?", signinAction: "Sign in", signupAction: "Create account", forgotAction: "Send recovery link", newPassword: "New password", passwordUpdated: "Password updated successfully.", recoveryInvalid: "This recovery link is invalid or has expired.", resetTitle: "Reset password", updatePassword: "Update password" },
  legal: { privacy: "Privacy", terms: "Terms" },
  demo: "Preview · demo data",
  feed: { forYou: "For you", following: "Following", loadMore: "Load more", end: "You're all caught up", empty: "No posts here yet.", error: "Could not load posts." },
  post: { like: "Like", comment: "Comment", comments: "Comments", repost: "Repost", share: "Share", save: "Save", report: "Report", more: "More options", delete: "Delete post", deleted: "Post deleted.", copied: "Link copied", saved: "Post saved", unsaved: "Removed from saved", reported: "Report filed (demo)", reposted: "Reposted", unreposted: "Repost removed", views: "Views", reply: "Reply", replyingTo: "Replying to", noComments: "No comments yet.", writeComment: "Write a comment…", translate: "Translate post", translating: "Translating…", original: "View original", viewTranslation: "View translation", translationFailed: "Could not translate right now." },
  create: { title: "New post", placeholder: "What's happening on track?", media: "Media", modality: "Series", publish: "Publish", cancel: "Cancel", published: "Post published.", failed: "Could not publish your post.", uploading: "Uploading media: {{done}}/{{total}}", removeMedia: "Remove media", demoNote: "Real publishing arrives in Phase 3.", invalid: "Invalid file. Use up to 4 images or videos of 50 MB each." },
  explore: { search: "Search drivers, teams, hashtags…", trending: "Trending", people: "People", posts: "Posts", tags: "Hashtags", all: "All", noResults: "No results" },
  notif: { title: "Notifications", markAll: "Mark all as read", liked: "liked your post", commented: "commented", mentioned: "mentioned you", followed: "started following you", reposted: "reposted", messaged: "sent you a message", unread: "Unread", empty: "No notifications yet." },
  profile: { followers: "followers", following: "following", posts: "Posts", media: "Media", edit: "Edit profile", follow: "Follow", favorite: "Favorite series", verified: "Verified account", followersTitle: "Followers", followingTitle: "Following", emptyConnections: "No accounts here yet." },
  player: { video: "Post video", play: "Play", pause: "Pause", mute: "Mute", unmute: "Unmute", progress: "Video progress", fullscreen: "Fullscreen" },
  mod: { title: "Series", subtitle: "Communities by category", members: "members", join: "Join", communities: "Communities", view: "View", grid: "Grid", list: "List", byMembers: "Most members", byName: "Name (A–Z)" },
  settings: { title: "Settings", account: "Account & profile", security: "Security", privacy: "Privacy", notifications: "Notifications", appearance: "Appearance", language: "Language", blocked: "Blocked users", delete: "Delete account", about: "About VYRA", theme: { light: "Light", dark: "Dark", amoled: "AMOLED" }, saveError: "Could not save this preference to your account.", soon: "Available in upcoming phases", aboutText: "VYRA Social is the premium motorsport network. Preview version 0.1." },
  common: { close: "Close", back: "Back", now: "now", retry: "Try again", loading: "Loading" },
};
const es: Dict = {
  accountUi: accountCopy.es,
  messages: { search: "Buscar personas para conversar…", refresh: "Actualizar conversaciones", restricted: "Esta persona no puede recibir tus mensajes.", failed: "No se pudo cargar o enviar el mensaje. Inténtalo de nuevo.", unavailable: "Conversación no disponible.", noMessages: "Aún no hay mensajes.", empty: "Aún no tienes conversaciones.", unread: "Mensajes no leídos", older: "Mensajes anteriores", write: "Escribe un mensaje…", send: "Enviar mensaje" },
  nav: { paddock: "Paddock", explore: "Explorar", create: "Publicar", notifications: "Notificaciones", profile: "Perfil", modalities: "Categorías", settings: "Ajustes", messages: "Mensajes" },
  landing: { eyebrow: "La red social del automovilismo", titleA: "El automovilismo", titleB: "nos une.", subtitle: "Tu paddock, tus categorías y tu comunidad en una experiencia premium.", join: "Unirse a VYRA", open: "Abrir VYRA", discover: "Descubrir", live: "Una comunidad en movimiento", features: "Creada para quienes viven las carreras", built: "Todo lo que impulsa tu pasión.", cta: "Tu lugar en el paddock comienza ahora." },
  auth: { signIn: "Iniciar sesión", signUp: "Crear cuenta", hero: "El automovilismo nos une.", signinTitle: "Entrar en VYRA", signupTitle: "Crea tu cuenta", forgotTitle: "Recuperar contraseña", welcome: "Tu lugar en el paddock comienza aquí.", checkEmail: "Revisa tu correo", checkEmailText: "Te enviamos un enlace seguro para continuar.", backSignIn: "Volver a iniciar sesión", name: "Nombre", usernameInvalid: "Usa de 3 a 30 letras minúsculas, números, puntos o guiones bajos.", emailInvalid: "Introduce un correo válido.", error: "No pudimos continuar.", password: "Contraseña", google: "Continuar con Google", or: "o", forgot: "Olvidé mi contraseña", noAccount: "¿No tienes una cuenta?", hasAccount: "¿Ya tienes una cuenta?", signinAction: "Iniciar sesión", signupAction: "Crear cuenta", forgotAction: "Enviar enlace de recuperación", newPassword: "Nueva contraseña", passwordUpdated: "Contraseña actualizada correctamente.", recoveryInvalid: "El enlace de recuperación no es válido o ha caducado.", resetTitle: "Restablecer contraseña", updatePassword: "Actualizar contraseña" },
  legal: { privacy: "Privacidad", terms: "Términos" },
  demo: "Vista previa · datos de demostración",
  feed: { forYou: "Para ti", following: "Siguiendo", loadMore: "Cargar más", end: "Estás al día", empty: "Aún no hay publicaciones.", error: "No se pudieron cargar las publicaciones." },
  post: { like: "Me gusta", comment: "Comentar", comments: "Comentarios", repost: "Republicar", share: "Compartir", save: "Guardar", report: "Denunciar", more: "Más opciones", delete: "Eliminar publicación", deleted: "Publicación eliminada.", copied: "Enlace copiado", saved: "Publicación guardada", unsaved: "Eliminada de guardados", reported: "Denuncia registrada (demo)", reposted: "Republicado", unreposted: "Republicación eliminada", views: "Visualizaciones", reply: "Responder", replyingTo: "Respondiendo a", noComments: "Aún no hay comentarios.", writeComment: "Escribe un comentario…", translate: "Traducir publicación", translating: "Traduciendo…", original: "Ver original", viewTranslation: "Ver traducción", translationFailed: "No se pudo traducir ahora." },
  create: { title: "Nueva publicación", placeholder: "¿Qué pasa en la pista?", media: "Multimedia", modality: "Categoría", publish: "Publicar", cancel: "Cancelar", published: "Publicación creada.", failed: "No se pudo publicar.", uploading: "Subiendo multimedia: {{done}}/{{total}}", removeMedia: "Quitar multimedia", demoNote: "La publicación real llega en la Fase 3.", invalid: "Archivo inválido. Usa hasta 4 imágenes o videos de 50 MB cada uno." },
  explore: { search: "Buscar pilotos, equipos, hashtags…", trending: "Tendencias", people: "Personas", posts: "Publicaciones", tags: "Hashtags", all: "Todo", noResults: "Sin resultados" },
  notif: { title: "Notificaciones", markAll: "Marcar todo como leído", liked: "le gustó tu publicación", commented: "comentó", mentioned: "te mencionó", followed: "empezó a seguirte", reposted: "republicó", messaged: "te envió un mensaje", unread: "No leídas", empty: "Aún no hay notificaciones." },
  profile: { followers: "seguidores", following: "siguiendo", posts: "Publicaciones", media: "Multimedia", edit: "Editar perfil", follow: "Seguir", favorite: "Categoría favorita", verified: "Cuenta verificada", followersTitle: "Seguidores", followingTitle: "Siguiendo", emptyConnections: "Aún no hay cuentas por aquí." },
  player: { video: "Video de la publicación", play: "Reproducir", pause: "Pausar", mute: "Silenciar", unmute: "Activar sonido", progress: "Progreso del video", fullscreen: "Pantalla completa" },
  mod: { title: "Categorías", subtitle: "Comunidades por categoría", members: "miembros", join: "Unirse", communities: "Comunidades", view: "Ver", grid: "Cuadrícula", list: "Lista", byMembers: "Más miembros", byName: "Nombre (A–Z)" },
  settings: { title: "Ajustes", account: "Cuenta y perfil", security: "Seguridad", privacy: "Privacidad", notifications: "Notificaciones", appearance: "Apariencia", language: "Idioma", blocked: "Usuarios bloqueados", delete: "Eliminar cuenta", about: "Sobre VYRA", theme: { light: "Claro", dark: "Oscuro", amoled: "AMOLED" }, saveError: "No se pudo guardar la preferencia en tu cuenta.", soon: "Disponible en próximas fases", aboutText: "VYRA Social es la red premium del automovilismo. Versión preliminar 0.1." },
  common: { close: "Cerrar", back: "Volver", now: "ahora", retry: "Intentar de nuevo", loading: "Cargando" },
};

if (!i18n.isInitialized) {
  i18n.use(initReactI18next).init({
    resources: { "pt-BR": { translation: pt }, en: { translation: en }, es: { translation: es } },
    // Client starts in the cookie language so hydration matches the server-rendered HTML.
    lng: typeof document !== "undefined" ? langFromCookie(document.cookie) : "pt-BR",
    fallbackLng: "pt-BR",
    interpolation: { escapeValue: false },
  });
}

export function setLang(lang: Lang) {
  void i18n.changeLanguage(lang);
  try { localStorage.setItem("vyra-lang", lang); } catch { /* ignore */ }
  document.cookie = `vyra-lang=${lang}; path=/; max-age=31536000; samesite=lax`;
  document.documentElement.lang = lang;
}
/** Language comes from a cookie so server HTML and client hydration agree. */
export function langFromCookie(cookie: string | undefined | null): Lang {
  const m = /(?:^|;\s*)vyra-lang=([^;]+)/.exec(cookie ?? "");
  const l = m?.[1] as Lang | undefined;
  return l && LANGS.includes(l) ? l : "pt-BR";
}
export default i18n;
