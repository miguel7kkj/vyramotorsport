import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";

export const PROFILE_IMAGE_MAX_BYTES = 8 * 1024 * 1024;
export const PROFILE_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export type ProfileImageKind = "avatar" | "cover";

export function isValidProfileImage(file: { type: string; size: number }) {
  return PROFILE_IMAGE_TYPES.includes(file.type as (typeof PROFILE_IMAGE_TYPES)[number]) && file.size > 0 && file.size <= PROFILE_IMAGE_MAX_BYTES;
}

/** Avatars stay private; signed URLs are created only after storage RLS allows the read. */
export function useProfileMedia(path: string | null | undefined) {
  const external = !!path && /^https?:\/\//.test(path);
  const query = useQuery({
    queryKey: ["profile-media", path],
    enabled: !!path && !external,
    staleTime: 50 * 60_000,
    queryFn: async () => {
      if (!path) return null;
      const { data, error } = await supabase.storage.from("avatars").createSignedUrl(path, 3600);
      if (error) throw error;
      return data.signedUrl;
    },
  });
  return external ? path : query.data ?? null;
}

export function useUploadProfileImage() {
  const { user, profile, refreshProfile } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ kind, file }: { kind: ProfileImageKind; file: File }) => {
      if (!user) throw new Error("auth");
      if (!isValidProfileImage(file)) throw new Error("invalid-image");
      const extension = file.type === "image/jpeg" ? "jpg" : file.type === "image/png" ? "png" : "webp";
      const path = `${user.id}/${kind}-${crypto.randomUUID()}.${extension}`;
      const uploaded = await supabase.storage.from("avatars").upload(path, file, { contentType: file.type, upsert: false });
      if (uploaded.error) throw uploaded.error;
      const values = kind === "avatar" ? { avatar_url: path } : { cover_url: path };
      const { error } = await supabase.from("profiles").update(values).eq("id", user.id);
      if (error) {
        await supabase.storage.from("avatars").remove([path]);
        throw error;
      }
      const previous = kind === "avatar" ? profile?.avatarUrl : profile?.coverUrl;
      if (previous && previous.startsWith(`${user.id}/`)) await supabase.storage.from("avatars").remove([previous]);
      return path;
    },
    onSuccess: async () => {
      await refreshProfile();
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["profile"] }),
        queryClient.invalidateQueries({ queryKey: ["feed"] }),
        queryClient.invalidateQueries({ queryKey: ["profile-media"] }),
      ]);
    },
  });
}
