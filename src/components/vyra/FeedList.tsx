import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { PostCard, PostSkeleton } from "./PostCard";
import { GlassButton } from "@/components/glass/GlassButton";
import { useFeed, type FeedKind } from "@/lib/social";

/** Paginated real feed with progressive loading when the end of the list scrolls into view. */
export function FeedList({ kind, empty }: { kind: FeedKind; empty?: string }) {
  const { t } = useTranslation();
  const q = useFeed(kind);
  const sentinel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e?.isIntersecting && q.hasNextPage && !q.isFetchingNextPage) void q.fetchNextPage(); }, { rootMargin: "400px" });
    io.observe(el);
    return () => io.disconnect();
  }, [q.hasNextPage, q.isFetchingNextPage, q.fetchNextPage]);
  if (q.isPending) return <div className="space-y-3"><PostSkeleton /><PostSkeleton /></div>;
  if (q.isError) return <div className="py-10 text-center"><p className="text-sm text-muted-foreground">{t("feed.error")}</p><GlassButton className="mt-3" onClick={() => void q.refetch()}>{t("common.retry")}</GlassButton></div>;
  const posts = q.data.pages.flat();
  if (!posts.length) return <p className="py-12 text-center text-sm text-muted-foreground">{empty ?? t("feed.empty")}</p>;
  return (
    <div className="space-y-3">
      {posts.map((p) => <PostCard key={p.id} post={p} />)}
      {q.isFetchingNextPage && <PostSkeleton />}
      <div ref={sentinel} />
      {!q.hasNextPage && <p className="pt-2 text-center text-sm text-muted-foreground">{t("feed.end")}</p>}
    </div>
  );
}
