import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

async function requireAdmin(context: { supabase: any; userId: string }) {
  const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  if (role.error || role.data !== true) throw new Error("Acesso não autorizado.");
}

export const deleteOwnAccount = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ confirmation: z.literal("VYRA") }))
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    // The owner comes only from the validated session, never from client input.
    for (const bucket of ["avatars", "post-media"]) {
      const collect = async (prefix: string): Promise<string[]> => {
        const paths: string[] = [];
        for (let offset = 0; ; offset += 100) {
          const { data, error } = await supabaseAdmin.storage.from(bucket).list(prefix, { limit: 100, offset });
          if (error) throw error;
          for (const item of data ?? []) {
            const path = `${prefix}/${item.name}`;
            if (item.id) paths.push(path); else paths.push(...await collect(path));
          }
          if ((data?.length ?? 0) < 100) break;
        }
        return paths;
      };
      const paths = await collect(context.userId);
      for (let i = 0; i < paths.length; i += 100) {
        const { error } = await supabaseAdmin.storage.from(bucket).remove(paths.slice(i, i + 100));
        if (error) throw error;
      }
    }
    const { error } = await supabaseAdmin.auth.admin.deleteUser(context.userId);
    if (error) throw error;
    return { deleted: true };
  });

export const listModeration = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ page: z.number().int().min(0).max(10000) }))
  .handler(async ({ context, data }) => {
    const staff = await context.supabase.rpc("is_staff", { _user_id: context.userId });
    if (staff.error || !staff.data) throw new Error("Acesso não autorizado.");
    const { data: rows, error } = await context.supabase.from("reports").select("*").order("created_at", { ascending: false }).range(data.page * 20, data.page * 20 + 19);
    if (error) throw error;
    return rows ?? [];
  });

export const moderateReport = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().uuid(), action: z.enum(["dismiss", "resolve", "hide", "suspend"]), note: z.string().trim().max(1000) }))
  .handler(async ({ context, data }) => {
    const staff = await context.supabase.rpc("is_staff", { _user_id: context.userId });
    if (staff.error || !staff.data) throw new Error("Acesso não autorizado.");
    const { data: report, error } = await context.supabase.from("reports").select("post_id,reported_user_id").eq("id", data.id).single();
    if (error) throw error;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    if (data.action === "hide") {
      if (!report.post_id) throw new Error("Publicação indisponível.");
      const result = await supabaseAdmin.from("posts").update({ is_hidden: true }).eq("id", report.post_id);
      if (result.error) throw result.error;
    }
    if (data.action === "suspend") {
      if (!report.reported_user_id || report.reported_user_id === context.userId) throw new Error("Ação indisponível.");
      const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
      if (role.error || !role.data) throw new Error("Somente administradores podem suspender contas.");
      const targetStaff = await context.supabase.rpc("is_staff", { _user_id: report.reported_user_id });
      if (targetStaff.error || targetStaff.data) throw new Error("Ação indisponível para essa conta.");
      const ban = await supabaseAdmin.auth.admin.updateUserById(report.reported_user_id, { ban_duration: "876000h" });
      if (ban.error) throw ban.error;
      const result = await supabaseAdmin.from("profiles").update({ is_suspended: true }).eq("id", report.reported_user_id);
      if (result.error) throw result.error;
    }
    const result = await context.supabase.from("reports").update({ status: data.action === "dismiss" ? "dismissed" : "resolved", resolution_note: data.note, reviewed_at: new Date().toISOString() }).eq("id", data.id);
    if (result.error) throw result.error;
    return { saved: true };
  });

export const listAdminProfiles = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ query: z.string().trim().max(60), page: z.number().int().min(0).max(10000) }))
  .handler(async ({ context, data }) => {
    await requireAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const term = data.query.replace(/[%_,()]/g, "").slice(0, 60);
    let query = supabaseAdmin.from("profiles").select("id,username,display_name,avatar_url,is_verified,created_at").order("created_at", { ascending: false }).range(data.page * 30, data.page * 30 + 29);
    if (term) query = query.or(`username.ilike.%${term}%,display_name.ilike.%${term}%`);
    const { data: rows, error } = await query;
    if (error) throw error;
    return rows ?? [];
  });

export const setProfileVerified = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ userId: z.string().uuid(), verified: z.boolean() }))
  .handler(async ({ context, data }) => {
    await requireAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("profiles").update({ is_verified: data.verified }).eq("id", data.userId);
    if (error) throw error;
    return { saved: true };
  });