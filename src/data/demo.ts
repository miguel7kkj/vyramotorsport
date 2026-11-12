/** DEMO DATA — visual preview only (Phase 1). Replaced by real backend data in Phase 2+. */
import f1 from "@/assets/post-f1-night.jpg";
import oval from "@/assets/post-oval.jpg";
import endurance from "@/assets/post-endurance.jpg";
import cover from "@/assets/cover-paddock.jpg";

export type DemoUser = { id: string; name: string; username: string; bio: string; modality: string; followers: number; following: number; verified?: boolean; hue: number };
export type DemoPost = { id: string; authorId: string; text: string; image?: string; modality: string; minutesAgo: number; likes: number; comments: number; reposts: number; following: boolean };
export type Modality = { slug: string; name: string; short: string; members: number; hue: number; communities: string[] };

export const coverImage = cover;

export const modalities: Modality[] = [
  { slug: "f1", name: "Fórmula 1", short: "F1", members: 182400, hue: 27, communities: ["Estratégia & Pit Stops", "Fãs de Interlagos", "Técnica & Aerodinâmica"] },
  { slug: "nascar", name: "NASCAR", short: "NASCAR", members: 96300, hue: 85, communities: ["Ovais Brasil", "Cup Series Talk"] },
  { slug: "indycar", name: "IndyCar", short: "INDY", members: 54100, hue: 250, communities: ["Indy 500", "Road & Street"] },
  { slug: "f2", name: "Fórmula 2", short: "F2", members: 31200, hue: 210, communities: ["Futuro da F1"] },
  { slug: "f3", name: "Fórmula 3", short: "F3", members: 22800, hue: 300, communities: ["Base do automobilismo"] },
  { slug: "endurance", name: "Endurance / WEC", short: "WEC", members: 48700, hue: 160, communities: ["24h de Le Mans", "Hypercar"] },
  { slug: "kart", name: "Kart", short: "KART", members: 39500, hue: 55, communities: ["Kart Indoor", "Campeonatos regionais"] },
  { slug: "stockcar", name: "Stock Car Pro", short: "STOCK", members: 41900, hue: 0, communities: ["Stock Car Brasil"] },
  { slug: "rally", name: "Rally / WRC", short: "WRC", members: 28300, hue: 120, communities: ["Rally dos Sertões"] },
  { slug: "formula-e", name: "Fórmula E", short: "FE", members: 19600, hue: 195, communities: ["Elétricos"] },
];

export const users: DemoUser[] = [
  { id: "u1", name: "Lucas Andrade", username: "lucas.racing", bio: "Piloto de kart · Sonhando com a F4 · São Paulo", modality: "kart", followers: 12800, following: 342, verified: true, hue: 27 },
  { id: "u2", name: "Paddock Insider", username: "paddockinsider", bio: "Bastidores, análises técnicas e estratégia.", modality: "f1", followers: 98100, following: 120, verified: true, hue: 250 },
  { id: "u3", name: "Marina Costa", username: "marinacosta", bio: "Engenheira de dados em equipe de endurance.", modality: "endurance", followers: 7400, following: 510, hue: 160 },
  { id: "u4", name: "Oval Nation BR", username: "ovalnation", bio: "Tudo sobre NASCAR em português.", modality: "nascar", followers: 23100, following: 88, hue: 85 },
  { id: "u5", name: "Rafa Telemetria", username: "rafatele", bio: "Criador de conteúdo · gráficos de volta a volta.", modality: "f1", followers: 41500, following: 230, verified: true, hue: 300 },
];
export const me: DemoUser = users[0]!;

export const posts: DemoPost[] = [
  { id: "p1", authorId: "u2", text: "Chuva prevista para o fim de semana. Quem arrisca intermediários na largada? #F1 #Estrategia", image: f1, modality: "f1", minutesAgo: 12, likes: 2412, comments: 318, reposts: 140, following: true },
  { id: "p2", authorId: "u4", text: "Pelotão compacto na última volta. Isso é oval! @lucas.racing você já viu isso ao vivo? #NASCAR", image: oval, modality: "nascar", minutesAgo: 48, likes: 980, comments: 76, reposts: 41, following: false },
  { id: "p3", authorId: "u3", text: "Amanhecer no stint 18. Consumo dentro do alvo, pneus ainda com margem. #WEC #LeMans", image: endurance, modality: "endurance", minutesAgo: 95, likes: 1540, comments: 102, reposts: 66, following: true },
  { id: "p4", authorId: "u5", text: "Comparativo de traçado no S do Senna: diferença de 0,08s só na tomada da primeira perna. Thread com gráficos em breve. #Interlagos", modality: "f1", minutesAgo: 180, likes: 3120, comments: 245, reposts: 410, following: false },
  { id: "p5", authorId: "u1", text: "Pódio na etapa de Granja Viana! Obrigado a toda a equipe. Próxima parada: final do campeonato. #Kart", modality: "kart", minutesAgo: 360, likes: 640, comments: 58, reposts: 12, following: true },
];

export const trending = [
  { tag: "Interlagos", count: 18400 }, { tag: "F1", count: 52100 }, { tag: "LeMans", count: 9700 },
  { tag: "NASCAR", count: 12300 }, { tag: "Kart", count: 4100 }, { tag: "Estrategia", count: 3600 },
];

export type DemoNotif = { id: string; type: "liked" | "commented" | "mentioned" | "followed" | "reposted" | "messaged"; userId: string; minutesAgo: number; read: boolean };
export const notifications: DemoNotif[] = [
  { id: "n1", type: "liked", userId: "u2", minutesAgo: 3, read: false },
  { id: "n2", type: "followed", userId: "u5", minutesAgo: 20, read: false },
  { id: "n3", type: "mentioned", userId: "u4", minutesAgo: 48, read: false },
  { id: "n4", type: "commented", userId: "u3", minutesAgo: 120, read: true },
  { id: "n5", type: "reposted", userId: "u2", minutesAgo: 300, read: true },
  { id: "n6", type: "messaged", userId: "u3", minutesAgo: 600, read: true },
];

export const userById = (id: string): DemoUser => users.find((u) => u.id === id) ?? me;
export const userByName = (n: string) => users.find((u) => u.username === n);
export const modalityBySlug = (s: string) => modalities.find((m) => m.slug === s);
export const compact = (n: number) => Intl.NumberFormat("pt-BR", { notation: "compact" }).format(n);
export const ago = (m: number) => (m < 60 ? `${m} min` : m < 1440 ? `${Math.floor(m / 60)} h` : `${Math.floor(m / 1440)} d`);
