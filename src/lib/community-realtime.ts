import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";

/** One data-free, private subscription per signed-in app shell. */
export function useCommunityRealtime() {
  const { user } = useAuth();
  const qc = useQueryClient();
  useEffect(() => {
    if (!user) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let subscribed = false;
    const keys = ["messages", "conversations", "notifications"];
    const invalidate = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => { for (const key of keys) void qc.invalidateQueries({ queryKey: [key] }); }, 150);
    };
    const channel = supabase.channel(`community:${user.id}`, { config: { private: true } })
      .on("broadcast", { event: "changed" }, invalidate)
      .subscribe((status) => {
        if (status !== "SUBSCRIBED") return;
        if (subscribed || keys.some((key) => qc.getQueriesData({ queryKey: [key] }).some(([queryKey]) => {
          const state = qc.getQueryState(queryKey);
          return state && state.fetchStatus !== "fetching" && Date.now() - state.dataUpdatedAt > 10_000;
        }))) invalidate();
        subscribed = true;
      });
    return () => { if (timer) clearTimeout(timer); void supabase.removeChannel(channel); };
  }, [user?.id, qc]);
}