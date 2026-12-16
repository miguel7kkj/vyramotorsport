import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { PREVIEW_PATH, PRIVACY_VERSION, TERMS_VERSION } from "./contract";
import { privacy, sources, terms } from "./legal-data";
import { Brand, Policies } from "./Entry";

export default function Documents({ termsPage }: { termsPage: boolean }) {
  const data = termsPage ? terms : privacy;
  const title = termsPage ? "Termos de Uso" : "Política de Privacidade";
  const revision = (termsPage ? TERMS_VERSION : PRIVACY_VERSION).slice(6, 18);
  return (
    <div className="vp-wide">
      <header className="vp-top">
        <Brand />
        <a className="vp-text" href={PREVIEW_PATH}>
          <ArrowLeft size={16} />
          Voltar à prévia
        </a>
      </header>
      <main className="vp-document">
        <div className="vp-kicker">Minuta em revisão · {revision}</div>
        <h1>{title}</h1>
        <p>
          Sem vigência definida. O prestador, os canais de atendimento e as condições de operação
          ainda precisam de validação.
        </p>
        <Policies />
        <details>
          <summary>Índice do documento</summary>
          <ol>
            {data.map(([heading], i) => (
              <li key={heading}>
                <a href={"#parte-" + (i + 1)}>{heading}</a>
              </li>
            ))}
          </ol>
          <a href="#fontes">Fontes oficiais</a>
        </details>
        {data.map(([heading, body], i) => (
          <section id={"parte-" + (i + 1)} key={heading}>
            <h2>
              {i + 1}. {heading}
            </h2>
            {body.split("\n\n").map((line, j) => (
              <p key={j}>{line}</p>
            ))}
          </section>
        ))}
        <section id="fontes">
          <h2>Fontes oficiais</h2>
          <ul>
            {sources.map(([name, href]) => (
              <li key={href}>
                <a href={href} target="_blank" rel="noopener noreferrer">
                  {name}
                  <ArrowUpRight size={15} aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        </section>
        <footer className="vp-footer">
          <a className="vp-text" href={PREVIEW_PATH}>
            <ArrowLeft size={16} />
            Voltar à prévia
          </a>
          <a href="#">Voltar ao topo</a>
        </footer>
      </main>
    </div>
  );
}
