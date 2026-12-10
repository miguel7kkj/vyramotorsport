import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";

export const MESSAGE_PAGE_SIZE = 30;
export function unreadMessage(message: { sender_id: string; created_at: string }, userId: string, lastRead: string) {
  return message.sender_id !== userId && Date.parse(message.created_at) > Date.parse(lastRead);
}
export function useConversations() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["conversations", user?.id], enabled: !!user,
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase.from("conversation_members")
        .select("conversation_id,last_read_at,conversations(id,last_message_at),profiles(id,username,display_name,avatar_url)");
      if (error) throw error;
      const own = (data ?? []).filter((m) => m.profiles?.id === user.id);
      return Promise.all(own.sort((a, b) => (b.conversations?.last_message_at ?? "").localeCompare(a.conversations?.last_message_at ?? "")).map(async (m) => {
        const peer = data?.find((p) => p.conversation_id === m.conversation_id && p.profiles?.id !== user.id)?.profiles;
        const [latest, unread] = await Promise.all([
          supabase.from("messages").select("body,created_at,sender_id").eq("conversation_id", m.conversation_id).order("created_at", { ascending: false }).limit(1).maybeSingle(),
          supabase.from("messages").select("id", { count: "exact", head: true }).eq("conversation_id", m.conversation_id).neq("sender_id", user.id).gt("created_at", m.last_read_at),
        ]);
        if (latest.error) throw latest.error;
        if (unread.error) throw unread.error;
        return { id: m.conversation_id, peer, latest: latest.data, unread: unread.count ?? 0 };
      }));
    },
  });
}
export function useConversation(id: string) {
  const { user } = useAuth();
  return useQuery({ queryKey: ["conversation", id, user?.id], queryFn: async () => {
    const { data, error } = await supabase.from("conversation_members").select("user_id,profiles(id,username,display_name,avatar_url)").eq("conversation_id", id);
    if (error) throw error;
    if (!data?.some((m) => m.user_id === user?.id)) throw new Error("unavailable");
    return data.find((m) => m.user_id !== user?.id)?.profiles ?? null;
  } });
}
export function useMessages(id: string) {
  return useInfiniteQuery({ queryKey: ["messages", id], initialPageParam: null as { created_at: string; id: string } | null,
    queryFn: async ({ pageParam }) => {
      let q = supabase.from("messages").select("id,body,sender_id,created_at,shared_post_id").eq("conversation_id", id).order("created_at", { ascending: false }).order("id", { ascending: false }).limit(MESSAGE_PAGE_SIZE);
      if (pageParam) q = q.or(`created_at.lt.${pageParam.created_at},and(created_at.eq.${pageParam.created_at},id.lt.${pageParam.id})`);
      const { data, error } = await q;
      if (error) throw error;
      return data ?? [];
    },
    getNextPageParam: (last) => last.length === MESSAGE_PAGE_SIZE ? last.at(-1) ?? null : null,
  });
}
export function useStartConversation() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: async (target: string) => {
    const { data, error } = await supabase.rpc("start_conversation", { target });
    if (error) throw error;
    return data;
  }, onSuccess: () => { void qc.invalidateQueries({ queryKey: ["conversations"] }); } });
}
export function useSendMessage(id: string) {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({ mutationFn: async (input: string | { body: string; postId: string }) => {
    if (!user) throw new Error("auth");
    const body = typeof input === "string" ? input.trim() : input.body.trim();
    const { error } = await supabase.from("messages").insert({ conversation_id: id, sender_id: user.id, body, ...(typeof input !== "string" ? { shared_post_id: input.postId } : {}) });
    if (error) throw error;
  }, onSuccess: async () => {
    await qc.invalidateQueries({ queryKey: ["messages", id] });
    void qc.invalidateQueries({ queryKey: ["conversations"] });
  } });
}
export function useCanSendMessage(id: string) {
  return useQuery({ queryKey: ["can-send-message", id], queryFn: async () => {
    const { data, error } = await supabase.rpc("can_send_message", { conv: id });
    if (error) throw error;
    return data;
  } });
}
export function useReadConversation(id: string) {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({ mutationFn: async () => {
    if (!user) return;
    const { error } = await supabase.from("conversation_members").update({ last_read_at: new Date().toISOString() }).eq("conversation_id", id).eq("user_id", user.id);
    if (error) throw error;
  }, onSuccess: () => { void qc.invalidateQueries({ queryKey: ["conversations"] }); } });
}