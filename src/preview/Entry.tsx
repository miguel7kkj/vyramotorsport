import { Link } from "@tanstack/react-router";
import { lazy, Suspense, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronRight,
  Flag,
  Globe2,
  LogOut,
  MessageCircle,
  ShieldCheck,
  Trophy,
  UsersRound,
} from "lucide-react";
import { VyraLogo } from "@/components/vyra/VyraLogo";
import { useAuth } from "@/lib/auth";
import night from "@/assets/post-f1-night.jpg";
import crew from "@/assets/cover-paddock.jpg";
import { PREVIEW_LOGIN, PREVIEW_PATH, TERMS_VERSION } from "./contract";
import { previewRequest } from "./preview.functions";

const Workspace = lazy(() => import("./Workspace"));
const Documents = lazy(() => import("./Documents"));

export function Policies() {
  return (
    <nav className="vp-policies" aria-label="Documentos da prévia">
      <a href="/preview/?documento=termos">Termos de Uso</a>
      <a href="/preview/?documento=privacidade">Política de Privacidade</a>
    </nav>
  );
}
export function Brand() {
  return (
    <a className="vp-brand" href={PREVIEW_PATH} aria-label="Início da prévia">
      <VyraLogo />
    </a>
  );
}
function Welcome({ busy }: { busy: boolean }) {
  return (
    <div className="vp-landing">
      <div className="vp-sky">
        <img src={night} fetchPriority="high" alt="" />
      </div>
      <div className="vp-wide">
        <header className="vp-top">
          <Brand />
          <nav className="vp-anchor" aria-label="Apresentação">
            <a href="#paddock">Paddock</a>
            <a href="#categorias">Categorias</a>
            <a href="#comunidade">Comunidade</a>
          </nav>
          <Link className="vp-btn vp-glass vp-small" {...PREVIEW_LOGIN} disabled={busy}>
            Entrar <ArrowUpRight size={16} />
          </Link>
        </header>
        <main>
          <section className="vp-hero" id="paddock">
            <div>
              <div className="vp-kicker">Motorsport Network</div>
              <h1>
                O automobilismo
                <br /> <span>nos une.</span>
              </h1>
              <p>
                Dos bastidores do box à última volta. Siga pilotos, acompanhe suas categorias e
                converse com quem vive as corridas.
              </p>
              <div className="vp-actions">
                <Link className="vp-btn" {...PREVIEW_LOGIN} disabled={busy}>
                  <Flag size={18} /> Abrir o Paddock
                </Link>
                <a className="vp-btn vp-glass" href="/">
                  VYRA atual
                </a>
              </div>
              <div className="vp-hint" role="status">
                <Globe2 size={16} />
                {busy
                  ? "Verificando a sessão…"
                  : "Prévia pública · Use a sua conta VYRA para participar."}
              </div>
              <Policies />
            </div>
          </section>
          <section className="vp-logos" id="categorias" aria-label="Categorias do automobilismo">
            <img src="/logos/f1.svg" alt="Fórmula 1" />
            <span>F2</span>
            <img src="/logos/nascar.svg" alt="NASCAR" />
            <span>INDYCAR</span>
            <span>ENDURANCE</span>
            <span>KART</span>
          </section>
          <section className="vp-feature" id="comunidade">
            <img src={crew} alt="Equipe nos boxes durante a corrida" loading="lazy" />
            <div>
              <div className="vp-kicker">Sua comunidade</div>
              <h2>Seu paddock.</h2>
              <ul>
                {(
                  [
                    [Trophy, "Acompanhe suas categorias"],
                    [UsersRound, "Siga pilotos e equipes"],
                    [MessageCircle, "Converse com outros fãs"],
                  ] as const
                ).map(([Icon, label]) => (
                  <li key={label}>
                    <Link {...PREVIEW_LOGIN} disabled={busy}>
                      <Icon size={21} />
                      <span>{label}</span>
                      <ChevronRight size={18} />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </main>
        <footer className="vp-footer">
          <Brand />
          <Policies />
        </footer>
      </div>
    </div>
  );
}

function Loading() {
  return (
    <main className="vp-center">
      <span role="status">Carregando a prévia…</span>
      <Policies />
    </main>
  );
}

export function PreviewEntry({ documentName }: { documentName: string | undefined }) {
  const { user, loading } = useAuth();
  return (
    <div className="vyra-preview" lang="pt-BR">
      <Suspense fallback={<Loading />}>
        {documentName ? (
          <Documents termsPage={documentName === "termos"} />
        ) : loading || !user ? (
          <Welcome busy={loading} />
        ) : (
          <Access key={user.id} account={user.id} />
        )}
      </Suspense>
    </div>
  );
}

function Access({ account }: { account: string }) {
  const { signOut } = useAuth();
  const [checked, setChecked] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [notice, setNotice] = useState("");
  const call = (command: { op: "status" } | { op: "accept"; accepted: true }) =>
    previewRequest({ data: { account, version: TERMS_VERSION, command } });
  const status = useQuery({
    queryKey: ["vyra-preview", account, TERMS_VERSION, "access"],
    queryFn: () => call({ op: "status" }),
    refetchOnWindowFocus: "always",
    refetchOnMount: "always",
    gcTime: 0,
    retry: false,
  });
  const confirm = useMutation({
    mutationFn: async () => {
      if (!checked) throw new Error("Confirme o aceite dos Termos.");
      const result = await call({ op: "accept", accepted: true });
      if (result.kind !== "ready") throw new Error("O aceite não foi confirmado.");
    },
    onSuccess: async () => {
      await status.refetch();
    },
    onError: () => {
      setNotice("Não foi possível confirmar o aceite. Confira sua sessão e tente de novo.");
    },
    retry: false,
  });
  async function exit() {
    setLeaving(true);
    try {
      await signOut();
    } catch {
      setLeaving(false);
      setNotice("Não foi possível sair. Tente novamente.");
    }
  }
  const retry = () => {
    setChecked(false);
    setNotice("");
    void status.refetch();
  };
  if (status.isFetching || status.isPending || leaving) return <Loading />;
  const state = status.isError ? "session" : status.data?.kind;
  if (state === "ready")
    return <Workspace account={account} recheck={retry} exit={exit} notice={notice} />;
  return (
    <div className="vp-access">
      <header className="vp-top vp-wide">
        <Brand />
        <button className="vp-text" onClick={exit} disabled={confirm.isPending}>
          <LogOut size={16} />
          Sair
        </button>
      </header>
      <main className="vp-gate">
        <ShieldCheck size={34} aria-hidden />
        <div className="vp-kicker">Prévia da VYRA</div>
        {state === "required" ? (
          <>
            <h1>Antes de entrar</h1>
            <p>
              Os novos Termos valem para as funções desta prévia. Confira as regras da comunidade,
              como denunciar e como pedir a revisão de uma decisão.
            </p>
            <Policies />
            <p className="vp-muted">
              Minutas em revisão · versão {TERMS_VERSION.slice(6, 18)}. Ler a Política de
              Privacidade não autoriza usos opcionais dos seus dados.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (checked && !confirm.isPending) confirm.mutate();
              }}
            >
              <label className="vp-check">
                <input
                  type="checkbox"
                  required
                  checked={checked}
                  disabled={confirm.isPending}
                  onChange={(e) => setChecked(e.currentTarget.checked)}
                />
                Li e aceito os Termos de Uso desta prévia.
              </label>
              <button className="vp-btn" type="submit" disabled={!checked || confirm.isPending}>
                <Check size={17} />
                {confirm.isPending ? "Confirmando…" : "Aceitar e continuar"}
              </button>
              <button
                className="vp-text"
                type="button"
                disabled={confirm.isPending}
                onClick={() => window.location.replace("/")}
              >
                <ArrowLeft size={16} />
                Recusar e voltar à VYRA atual
              </button>
              <p className="vp-muted">Recusar mantém sua conta e o acesso à versão atual.</p>
            </form>
          </>
        ) : (
          <>
            <h1>
              {state === "review" ? "Minutas em revisão" : "Não foi possível liberar a prévia"}
            </h1>
            <p>
              {state === "review"
                ? "Os documentos ainda aguardam aprovação. O acesso à VYRA atual continua disponível."
                : "Sua sessão ou o registro de aceite não pôde ser confirmado. Você pode tentar novamente ou voltar à VYRA atual."}
            </p>
            <Policies />
            <div className="vp-actions">
              {state === "session" && (
                <Link className="vp-btn" {...PREVIEW_LOGIN}>
                  Entrar novamente
                </Link>
              )}
              {state !== "review" && (
                <button className="vp-btn vp-glass" onClick={retry}>
                  Tentar de novo
                </button>
              )}
              <a className="vp-text" href="/">
                VYRA atual
              </a>
            </div>
          </>
        )}
        {notice && <p role="alert">{notice}</p>}
      </main>
    </div>
  );
}
