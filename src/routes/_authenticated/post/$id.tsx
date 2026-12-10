import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { useTranslation } from "react-i18next";
import { PageHeader } from "@/components/vyra/AppShell";
import { PostCard, PostSkeleton } from "@/components/vyra/PostCard";
import { usePostById } from "@/lib/social";
export const Route = createFileRoute("/_authenticated/post/$id")({
  head: () => ({ meta: [{ title: "Publicação · VYRA Social" }, { name: "description", content: "Veja uma publicação da comunidade VYRA Social." }, { property: "og:title", content: "Publicação · VYRA Social" }, { property: "og:description", content: "Conversas e momentos do automobilismo na VYRA." }, { property: "og:type", content: "article" }, { name: "twitter:card", content: "summary" }] }),
  component: PostPage,
});
function PostPage() {
  const { id } = Route.useParams();
  const { t } = useTranslation();
  const post = usePostById(id);
  return <><PageHeader title={<Link to="/paddock" className="flex items-center gap-2"><ArrowLeft className="size-5" />{t("explore.posts")}</Link>} /><div className="p-4">{post.isPending ? <PostSkeleton /> : post.data ? <PostCard post={post.data} /> : <p role="alert" className="text-muted-foreground">{t("accountUi.unavailablePost")}</p>}</div></>;
}