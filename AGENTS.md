<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## VYRA Social architecture
- Auth emails use the managed scaffold handler and shared email-safe brand styles; preserve all six action types and bypass app redirects for `/lovable/*` so delivery remains independent of sign-in.
- Appearance validation and compact elapsed-date formatting live in pure helpers so preference and date rules can be tested independently.
- Route pending states share PageSkeleton with no minimum delay; page and tab changes avoid animated route containers so navigation stays immediate.
- Liquid Glass primitives live in src/components/glass (glass/glass-strong utilities in styles.css); reuse them instead of ad-hoc blur styles.
- Theme class (light/dark/amoled) is applied by a pre-paint script in __root to avoid flashes; language is stored in a `vyra-lang` cookie and awaited in root beforeLoad so SSR and hydration render the same language.
- Phase 1 demo data lives only in src/data/demo.ts and src/lib/demo-store.tsx; replace with backend queries in later phases, don't spread mock data elsewhere.
- Series badges are text-only until official logo files are provided; never invent official logos.
- Private messaging uses the existing start_conversation RPC and user-scoped storage queries; conversation membership policies remain the authorization boundary.
- Social interaction reads preserve owner access; other reads require visible profiles and, for likes/reposts, a visible non-hidden post, so blocks and privacy apply without breaking undo actions.
- Post translations run only on user action through an authenticated server function that reads the post with the caller's RLS permissions; keep AI calls server-side and preserve mentions, hashtags and URLs.
- Home-screen installation uses a root-scoped manifest and brand-derived PNG icons, launching the existing protected Paddock; do not add an app-shell service worker unless offline use is explicitly requested, to keep previews and private data uncached.
