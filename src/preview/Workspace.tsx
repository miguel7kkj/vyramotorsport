import { useState } from "react";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Bell,
  Bookmark,
  Check,
  ChevronRight,
  Heart,
  House,
  LogOut,
  MessageCircle,
  MessagesSquare,
  PenLine,
  Plus,
  Search,
  Settings,
  Trophy,
  UserRound,
  X,
} from "lucide-react";
import { ProfileBadges } from "@/components/vyra/ProfileBadges";
import { useAuth } from "@/lib/auth";
import { relativeDate } from "@/lib/relative-date";
import { Brand, Policies } from "./Entry";
import { TERMS_VERSION, type FeedCursor, type FeedScope, type PrivateCommand } from "./contract";
import { previewRequest } from "./preview.functions";

const panels = [
  ["home", "Paddock", House],
  ["explore", "Explorar", Search],
  ["series", "Categorias", Trophy],
  ["mail", "Mensagens", MessagesSquare],
  ["profile", "Perfil", UserRound],
] as const;
const tabs = [
  ["all", "Para você"],
  ["following", "Seguindo"],
  ["communities", "Comunidades"],
] as const;
type Panel = (typeof panels)[number][0];
type Props = { account: string; recheck: () => void; exit: () => Promise<void>; notice: string };
const freshness = { gcTime: 0, staleTime: 60_000, retry: false, refetchOnWindowFocus: false };
export default function Workspace({ account, recheck, exit, notice }: Props) {
  const { profile } = useAuth();
  const me = profile?.id === account ? profile : null;
  const [panel, setPanel] = useState<Panel>("home");
  const [scope, setScope] = useState<FeedScope>("all");
  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState("");
  const [draftCategory, setDraftCategory] = useState("");
  const [compose, setCompose] = useState(false);
  const qc = useQueryClient();
  const key = ["vyra-preview", account, TERMS_VERSION, "private"];
  const call = async (command: PrivateCommand) => {
    const result = await previewRequest({ data: { account, version: TERMS_VERSION, command } });
    if (["session", "required", "unavailable", "review"].includes(result.kind)) {
      recheck();
      throw new Error("Verifique o acesso.");
    }
    return result;
  };
  const categories = useQuery({
    ...freshness,
    queryKey: [...key, "categories"],
    queryFn: async () => {
      const result = await call({ op: "categories" });
      if (result.kind !== "categories") throw new Error();
      return result.items;
    },
  });
  const inbox = useQuery({
    ...freshness,
    queryKey: [...key, "inbox"],
    enabled: panel === "mail",
    queryFn: async () => {
      const result = await call({ op: "inbox" });
      if (result.kind !== "inbox") throw new Error();
      return result.items;
    },
  });
  const hasFeed = panel === "home" || panel === "profile" || panel === "explore";
  const feed = useInfiniteQuery({
    ...freshness,
    queryKey: [...key, "posts", scope, category, search],
    enabled: hasFeed,
    initialPageParam: null as FeedCursor | null,
    queryFn: async ({ pageParam }) => {
      const r = await call({
        op: "feed",
        scope,
        category: category || undefined,
        search: search || undefined,
        cursor: pageParam ?? undefined,
      });
      if (r.kind !== "feed") throw new Error();
      return r;
    },
    getNextPageParam: (last) => last.next,
  });
  const posts = feed.data?.pages.flatMap((p) => p.items) ?? [];
  const list = categories.data ?? [];
  const selected = list.find((c) => c.slug === category);
  function go(to: Panel, slug = "") {
    setPanel(to);
    setScope(to === "profile" ? "mine" : "all");
    setCategory(slug);
    setSearch("");
    setCompose(false);
    window.scrollTo(0, 0);
  }
  const change = useMutation({
    mutationFn: call,
    retry: false,
    onSuccess: async (result, command) => {
      if (result.kind !== "done") return;
      if (command.op === "publish") {
        setDraft("");
        setDraftCategory("");
        go("home");
      }
      if (command.op === "membership")
        await qc.invalidateQueries({ queryKey: [...key, "categories"] });
      await qc.invalidateQueries({ queryKey: [...key, "posts"] });
    },
  });
  const busy = change.isPending;
  const missing = (item: string, retry: () => unknown) => (
    <div className="vp-empty" role="alert">
      Não foi possível carregar {item}.{" "}
      <button onClick={() => void retry()}>Tentar novamente</button>
    </div>
  );
  return (
    <div className="vp-work">
      <aside className="vp-rail">
        <Brand />
        <nav className="vp-menu" aria-label="Nova VYRA">
          {panels.map(([id, title, Icon]) => (
            <button
              key={id}
              aria-current={id === panel ? "page" : undefined}
              onClick={() => go(id)}
            >
              <Icon size={22} />
              <span>{title}</span>
            </button>
          ))}
        </nav>
        <button
          className="vp-btn vp-railpost"
          onClick={() => {
            go("home");
            setCompose(true);
          }}
        >
          <PenLine size={17} />
          Publicar
        </button>
        <a className="vp-text" href="/">
          VYRA atual
        </a>
        <button className="vp-text" onClick={exit}>
          <LogOut size={16} />
          Sair
        </button>
      </aside>
      <main className="vp-stream">
        <header className="vp-bar">
          <h1>{panels.find(([p]) => p === panel)?.[1]}</h1>
          <a href="/notifications" aria-label="Notificações">
            <Bell size={20} />
          </a>
          <a href="/settings" aria-label="Configurações">
            <Settings size={20} />
          </a>
          <button className="vp-exit" onClick={exit} aria-label="Sair da conta">
            <LogOut size={20} />
          </button>
        </header>
        {notice && <p role="alert">{notice}</p>}
        {change.isError && (
          <p role="alert">
            Não foi possível concluir a ação. Verifique sua conexão e tente novamente.
          </p>
        )}
        {panel === "home" && (
          <>
            <nav className="vp-tabs" aria-label="Filtros do Paddock">
              {tabs.map(([value, label]) => (
                <button
                  key={value}
                  aria-pressed={scope === value}
                  onClick={() => {
                    setScope(value);
                    setCategory("");
                  }}
                >
                  {label}
                </button>
              ))}
            </nav>
            {selected && (
              <button className="vp-tag" onClick={() => setCategory("")}>
                {selected.name}
                <X size={15} />
              </button>
            )}
            {compose ? (
              <form
                className="vp-compose"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (draft.trim() && !busy)
                    change.mutate({
                      op: "publish",
                      body: draft,
                      category: draftCategory || undefined,
                    });
                }}
              >
                <textarea
                  aria-label="Texto da publicação"
                  required
                  maxLength={500}
                  rows={3}
                  value={draft}
                  placeholder="O que aconteceu na pista?"
                  onChange={(e) => setDraft(e.currentTarget.value)}
                />
                <div className="vp-inline">
                  <select
                    value={draftCategory}
                    onChange={(e) => setDraftCategory(e.currentTarget.value)}
                    aria-label="Categoria da publicação"
                  >
                    <option value="">Sem categoria</option>
                    {list.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <span>{draft.length}/500</span>
                  <button type="button" onClick={() => setCompose(false)} disabled={busy}>
                    Fechar
                  </button>
                  <button className="vp-btn vp-small" disabled={busy || !draft.trim()}>
                    Publicar
                  </button>
                </div>
              </form>
            ) : (
              <button className="vp-new" onClick={() => setCompose(true)}>
                <PenLine size={18} />O que aconteceu na pista?
                <Plus size={18} />
              </button>
            )}
          </>
        )}
        {panel === "explore" && (
          <form
            role="search"
            className="vp-search"
            onSubmit={(e) => {
              e.preventDefault();
              setSearch(String(new FormData(e.currentTarget).get("termo") || "").trim());
            }}
          >
            <input
              name="termo"
              type="search"
              maxLength={80}
              aria-label="Pesquisar publicações"
              placeholder="Pesquisar publicações"
            />
            <button aria-label="Buscar">
              <Search size={19} />
            </button>
          </form>
        )}
        {panel === "profile" && (
          <>
            {me && (
              <section className="vp-profile">
                <h2>
                  {me.name} <ProfileBadges verified={me.verified} badges={me.badges} />
                </h2>
                <a href={"/u/" + encodeURIComponent(me.username)}>@{me.username} · Abrir perfil</a>
                <p>{me.bio}</p>
                <p>
                  {me.followers} seguidores · {me.following} seguindo
                </p>
              </section>
            )}
            <nav className="vp-tabs" aria-label="Publicações do perfil">
              <button aria-pressed={scope === "mine"} onClick={() => setScope("mine")}>
                Minhas publicações
              </button>
              <button aria-pressed={scope === "saved"} onClick={() => setScope("saved")}>
                Salvos
              </button>
            </nav>
          </>
        )}
        {panel === "series" && (
          <section className="vp-list" aria-label="Comunidades">
            {categories.isError ? (
              missing("as categorias", categories.refetch)
            ) : categories.isPending ? (
              <p role="status">Carregando categorias…</p>
            ) : !list.length ? (
              <p className="vp-empty">Ainda não há categorias.</p>
            ) : (
              list.map((c) => (
                <div className="vp-series" key={c.slug}>
                  <button onClick={() => go("home", c.slug)}>
                    <strong>{c.name}</strong>
                    <small>
                      {c.topic} · {c.members_count} participantes
                    </small>
                  </button>
                  <button
                    className={"vp-btn vp-small " + (c.joined ? "vp-glass" : "")}
                    aria-pressed={c.joined}
                    disabled={busy}
                    onClick={() =>
                      change.mutate({ op: "membership", category: c.slug, active: !c.joined })
                    }
                  >
                    {c.joined ? (
                      <>
                        <Check size={16} /> Participando
                      </>
                    ) : (
                      "Participar"
                    )}
                  </button>
                </div>
              ))
            )}
          </section>
        )}
        {panel === "mail" && (
          <section className="vp-list" aria-label="Conversas recentes">
            <a className="vp-text" href="/messages">
              Todas as conversas e nova mensagem <ChevronRight size={15} />
            </a>
            {inbox.isError ? (
              missing("as conversas", inbox.refetch)
            ) : inbox.isPending ? (
              <p role="status">Carregando conversas…</p>
            ) : !inbox.data.length ? (
              <p className="vp-empty">Você ainda não tem conversas.</p>
            ) : (
              inbox.data.map((row) => (
                <a
                  className="vp-chat"
                  key={row.id}
                  href={"/messages/" + encodeURIComponent(row.id)}
                >
                  <MessagesSquare size={20} />
                  <span>
                    <strong>{row.peer?.display_name || "Conversa"}</strong>
                    {row.peer && <small>@{row.peer.username}</small>}
                  </span>
                  {row.at && <time dateTime={row.at}>{relativeDate(row.at, "pt-BR")}</time>}
                  <ChevronRight size={16} />
                </a>
              ))
            )}
          </section>
        )}
        {hasFeed && (
          <section className="vp-posts" aria-label="Publicações">
            {feed.isPending ? (
              <p className="vp-empty" role="status">
                Carregando publicações…
              </p>
            ) : feed.isError ? (
              missing("as publicações", feed.refetch)
            ) : (
              !posts.length && (
                <div className="vp-empty">
                  <p>Não há publicações nesta seleção.</p>
                  {scope === "communities" && (
                    <button onClick={() => go("series")}>Ver categorias</button>
                  )}
                </div>
              )
            )}
            {posts.map((p) => {
              const detail = "/post/" + encodeURIComponent(p.id);
              return (
                <article className="vp-post" key={p.id}>
                  <div className="vp-byline">
                    <span className="vp-initial" aria-hidden>
                      {p.author.display_name.slice(0, 1).toUpperCase()}
                    </span>
                    <a href={"/u/" + encodeURIComponent(p.author.username)}>
                      <strong>
                        {p.author.display_name}{" "}
                        <ProfileBadges verified={p.author.is_verified} badges={p.author.badges} />
                      </strong>
                      <small>@{p.author.username}</small>
                    </a>
                    <time dateTime={p.created_at}>{relativeDate(p.created_at, "pt-BR")}</time>
                  </div>
                  {p.modality_slug && (
                    <button className="vp-tag" onClick={() => go("home", p.modality_slug ?? "")}>
                      {list.find((c) => c.slug === p.modality_slug)?.short ?? p.modality_slug}
                    </button>
                  )}
                  {p.body && (
                    <a className="vp-body" href={detail}>
                      {p.body}
                    </a>
                  )}
                  {p.media.map((m, i) =>
                    m.url ? (
                      m.kind === "video" ? (
                        <video
                          key={i}
                          controls
                          playsInline
                          preload="metadata"
                          src={m.url}
                          aria-label="Vídeo da publicação"
                        />
                      ) : (
                        <img
                          key={i}
                          loading="lazy"
                          src={m.url}
                          alt={"Imagem de " + p.author.display_name + " na publicação"}
                        />
                      )
                    ) : (
                      <a key={i} href={detail}>
                        Ver mídia na publicação
                      </a>
                    ),
                  )}
                  <div className="vp-reactions">
                    <button
                      aria-label="Curtir"
                      aria-pressed={p.liked}
                      disabled={busy}
                      onClick={() =>
                        change.mutate({ op: "react", post: p.id, kind: "likes", active: !p.liked })
                      }
                    >
                      <Heart size={19} fill={p.liked ? "currentColor" : "none"} />
                      {p.likes_count}
                    </button>
                    <a href={detail} aria-label="Abrir comentários">
                      <MessageCircle size={19} />
                      {p.comments_count}
                    </a>
                    <a href={detail}>Ver post</a>
                    <button
                      aria-label="Salvar"
                      aria-pressed={p.saved}
                      disabled={busy}
                      onClick={() =>
                        change.mutate({
                          op: "react",
                          post: p.id,
                          kind: "bookmarks",
                          active: !p.saved,
                        })
                      }
                    >
                      <Bookmark size={19} fill={p.saved ? "currentColor" : "none"} />
                    </button>
                  </div>
                </article>
              );
            })}
            {feed.hasNextPage && (
              <button
                className="vp-btn vp-glass"
                disabled={feed.isFetchingNextPage}
                onClick={() => void feed.fetchNextPage()}
              >
                Carregar mais
              </button>
            )}
          </section>
        )}
        <footer className="vp-footer">
          <a href="/">VYRA atual</a>
          <Policies />
        </footer>
      </main>
      <aside className="vp-side">
        <div className="vp-kicker">Na pista</div>
        <h2>Categorias</h2>
        {list.slice(0, 6).map((c) => (
          <button key={c.slug} onClick={() => go("home", c.slug)}>
            <span>{c.name}</span>
            <ChevronRight size={16} />
          </button>
        ))}
        <button onClick={() => go("series")}>Ver todas</button>
      </aside>
    </div>
  );
}
