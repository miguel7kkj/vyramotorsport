import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import type { TablesUpdate } from "@/integrations/supabase/types";

export function useAccountSettings() {
  const { user } = useAuth();
  return useQuery({ queryKey: ["account-settings", user?.id], enabled: !!user, queryFn: async () => {
    if (!user) throw new Error("auth");
    const { data, error } = await supabase.from("settings").select("*").eq("user_id", user.id).single();
    if (error) throw error;
    return data;
  } });
}
export function useSaveAccountSettings() {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({ mutationFn: async (values: Pick<TablesUpdate<"settings">, "dm_policy" | "notify_likes" | "notify_comments" | "notify_follows" | "notify_messages">) => {
    if (!user) throw new Error("auth");
    const { error } = await supabase.from("settings").update({ ...values, updated_at: new Date().toISOString() }).eq("user_id", user.id);
    if (error) throw error;
  }, onSuccess: () => qc.invalidateQueries({ queryKey: ["account-settings"] }) });
}
export function useBlocks() {
  const { user } = useAuth();
  return useQuery({ queryKey: ["blocks", user?.id], enabled: !!user, queryFn: async () => {
    if (!user) return [];
    const { data, error } = await supabase.from("blocks").select("blocked_id,profiles!blocks_blocked_id_fkey(username,display_name)").eq("blocker_id", user.id).order("created_at", { ascending: false }).limit(100);
    if (error) throw error;
    return data ?? [];
  } });
}
export function useBlock() {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({ mutationFn: async ({ target, blocked }: { target: string; blocked: boolean }) => {
    if (!user || target === user.id) throw new Error("auth");
    const { error } = blocked ? await supabase.from("blocks").insert({ blocker_id: user.id, blocked_id: target }) : await supabase.from("blocks").delete().eq("blocker_id", user.id).eq("blocked_id", target);
    if (error && error.code !== "23505") throw error;
  }, onSuccess: () => qc.invalidateQueries() });
}
export function useReport() {
  const { user } = useAuth();
  return useMutation({ mutationFn: async ({ postId, userId, reason }: { postId: string; userId: string; reason: string }) => {
    if (!user || !reason.trim()) throw new Error("auth");
    const { error } = await supabase.from("reports").insert({ reporter_id: user.id, post_id: postId, reported_user_id: userId, reason: reason.trim().slice(0, 1000) });
    if (error) throw error;
  } });
}
export function useAdmin() {
  const { user } = useAuth();
  return useQuery({ queryKey: ["admin", user?.id], enabled: !!user, queryFn: async () => {
    if (!user) return false;
    const { data, error } = await supabase.rpc("has_role", { _user_id: user.id, _role: "admin" });
    if (error) throw error;
    return data;
  } });
}
export function useStaff() {
  const { user } = useAuth();
  return useQuery({ queryKey: ["staff", user?.id], enabled: !!user, queryFn: async () => {
    if (!user) return false;
    const { data, error } = await supabase.rpc("is_staff", { _user_id: user.id });
    if (error) throw error;
    return data;
  } });
}