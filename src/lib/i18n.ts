import i18n from "i18next";
import { initReactI18next } from "react-i18next";

export const LANGS = ["pt-BR", "en", "es"] as const;
export type Lang = (typeof LANGS)[number];

const pt = {
  nav: { paddock: "Paddock", explore: "Explorar", create: "Publicar", notifications: "Notificações", profile: "Perfil", modalities: "Modalidades", settings: "Configurações", messages: "Mensagens" },
  demo: "Pré-visualização · dados demonstrativos",
  feed: { forYou: "Para você", following: "Seguindo", loadMore: "Carregar mais", end: "Você chegou ao fim" },
  post: { like: "Curtir", comment: "Comentar", repost: "Republicar", share: "Compartilhar", save: "Salvar", report: "Denunciar", copied: "Link copiado", saved: "Publicação salva", unsaved: "Removida dos salvos", reported: "Denúncia registrada (demo)", reposted: "Republicado (demo)" },
  create: { title: "Nova publicação", placeholder: "O que está acontecendo na pista?", media: "Mídia", modality: "Modalidade", publish: "Publicar", cancel: "Cancelar", demoNote: "Publicação real disponível na Fase 3.", invalid: "Arquivo inválido. Use imagem ou vídeo até 50 MB." },
  explore: { search: "Buscar pilotos, equipes, hashtags…", trending: "Em alta", people: "Pessoas", posts: "Publicações", tags: "Hashtags", all: "Tudo", noResults: "Nenhum resultado" },
  notif: { title: "Notificações", markAll: "Marcar todas como lidas", liked: "curtiu sua publicação", commented: "comentou", mentioned: "mencionou você", followed: "começou a seguir você", reposted: "republicou", messaged: "enviou uma mensagem", unread: "Não lidas" },
  profile: { followers: "seguidores", following: "seguindo", posts: "Publicações", media: "Mídia", edit: "Editar perfil", follow: "Seguir", favorite: "Modalidade favorita" },
  mod: { title: "Modalidades", subtitle: "Comunidades por categoria", members: "membros", join: "Participar", communities: "Comunidades", view: "Visualizar", grid: "Grade", list: "Lista", byMembers: "Mais membros", byName: "Nome (A–Z)" },
  settings: { title: "Configurações", account: "Conta e perfil", security: "Segurança", privacy: "Privacidade", notifications: "Notificações", appearance: "Aparência", language: "Idioma", blocked: "Usuários bloqueados", delete: "Excluir conta", about: "Sobre a VYRA", theme: { light: "Claro", dark: "Escuro", amoled: "AMOLED" }, soon: "Disponível nas próximas fases", aboutText: "VYRA Social é a rede premium do automobilismo. Versão de pré-visualização 0.1." },
  common: { close: "Fechar", back: "Voltar", now: "agora" },
};
type Dict = typeof pt;
const en: Dict = {
  nav: { paddock: "Paddock", explore: "Explore", create: "Post", notifications: "Notifications", profile: "Profile", modalities: "Series", settings: "Settings", messages: "Messages" },
  demo: "Preview · demo data",
  feed: { forYou: "For you", following: "Following", loadMore: "Load more", end: "You're all caught up" },
  post: { like: "Like", comment: "Comment", repost: "Repost", share: "Share", save: "Save", report: "Report", copied: "Link copied", saved: "Post saved", unsaved: "Removed from saved", reported: "Report filed (demo)", reposted: "Reposted (demo)" },
  create: { title: "New post", placeholder: "What's happening on track?", media: "Media", modality: "Series", publish: "Publish", cancel: "Cancel", demoNote: "Real publishing arrives in Phase 3.", invalid: "Invalid file. Use an image or video up to 50 MB." },
  explore: { search: "Search drivers, teams, hashtags…", trending: "Trending", people: "People", posts: "Posts", tags: "Hashtags", all: "All", noResults: "No results" },
  notif: { title: "Notifications", markAll: "Mark all as read", liked: "liked your post", commented: "commented", mentioned: "mentioned you", followed: "started following you", reposted: "reposted", messaged: "sent you a message", unread: "Unread" },
  profile: { followers: "followers", following: "following", posts: "Posts", media: "Media", edit: "Edit profile", follow: "Follow", favorite: "Favorite series" },
  mod: { title: "Series", subtitle: "Communities by category", members: "members", join: "Join", communities: "Communities", view: "View", grid: "Grid", list: "List", byMembers: "Most members", byName: "Name (A–Z)" },
  settings: { title: "Settings", account: "Account & profile", security: "Security", privacy: "Privacy", notifications: "Notifications", appearance: "Appearance", language: "Language", blocked: "Blocked users", delete: "Delete account", about: "About VYRA", theme: { light: "Light", dark: "Dark", amoled: "AMOLED" }, soon: "Available in upcoming phases", aboutText: "VYRA Social is the premium motorsport network. Preview version 0.1." },
  common: { close: "Close", back: "Back", now: "now" },
};
const es: Dict = {
  nav: { paddock: "Paddock", explore: "Explorar", create: "Publicar", notifications: "Notificaciones", profile: "Perfil", modalities: "Categorías", settings: "Ajustes", messages: "Mensajes" },
  demo: "Vista previa · datos de demostración",
  feed: { forYou: "Para ti", following: "Siguiendo", loadMore: "Cargar más", end: "Estás al día" },
  post: { like: "Me gusta", comment: "Comentar", repost: "Republicar", share: "Compartir", save: "Guardar", report: "Denunciar", copied: "Enlace copiado", saved: "Publicación guardada", unsaved: "Eliminada de guardados", reported: "Denuncia registrada (demo)", reposted: "Republicado (demo)" },
  create: { title: "Nueva publicación", placeholder: "¿Qué pasa en la pista?", media: "Multimedia", modality: "Categoría", publish: "Publicar", cancel: "Cancelar", demoNote: "La publicación real llega en la Fase 3.", invalid: "Archivo inválido. Usa imagen o video de hasta 50 MB." },
  explore: { search: "Buscar pilotos, equipos, hashtags…", trending: "Tendencias", people: "Personas", posts: "Publicaciones", tags: "Hashtags", all: "Todo", noResults: "Sin resultados" },
  notif: { title: "Notificaciones", markAll: "Marcar todo como leído", liked: "le gustó tu publicación", commented: "comentó", mentioned: "te mencionó", followed: "empezó a seguirte", reposted: "republicó", messaged: "te envió un mensaje", unread: "No leídas" },
  profile: { followers: "seguidores", following: "siguiendo", posts: "Publicaciones", media: "Multimedia", edit: "Editar perfil", follow: "Seguir", favorite: "Categoría favorita" },
  mod: { title: "Categorías", subtitle: "Comunidades por categoría", members: "miembros", join: "Unirse", communities: "Comunidades", view: "Ver", grid: "Cuadrícula", list: "Lista", byMembers: "Más miembros", byName: "Nombre (A–Z)" },
  settings: { title: "Ajustes", account: "Cuenta y perfil", security: "Seguridad", privacy: "Privacidad", notifications: "Notificaciones", appearance: "Apariencia", language: "Idioma", blocked: "Usuarios bloqueados", delete: "Eliminar cuenta", about: "Sobre VYRA", theme: { light: "Claro", dark: "Oscuro", amoled: "AMOLED" }, soon: "Disponible en próximas fases", aboutText: "VYRA Social es la red premium del automovilismo. Versión preliminar 0.1." },
  common: { close: "Cerrar", back: "Volver", now: "ahora" },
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
