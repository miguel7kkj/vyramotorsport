import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { useRouter } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { useTheme, type Theme } from "@/lib/theme";
import i18n, { type Lang } from "@/lib/i18n";
import type { Profile } from "@/lib/types";
import { completeSignOut } from "@/lib/sign-out";

export type Preferences = { language: Lang; theme: Theme; glassEnabled: boolean; glassStrength: number };
export function preferencesPayload(preferences: Partial<Preferences>) {
  const payload: { language?: Lang; theme?: Theme; glass_enabled?: boolean; glass_strength?: number; updated_at: string } = { updated_at: new Date().toISOString() };
  if (preferences.language) payload.language = preferences.language;
  if (preferences.theme) payload.theme = preferences.theme;
  if (preferences.glassEnabled !== undefined) payload.glass_enabled = preferences.glassEnabled;
  if (preferences.glassStrength !== undefined) payload.glass_strength = preferences.glassStrength;
  return payload;
}
type AuthState = {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  refreshProfile: () => Promise<void>;
  savePreferences: (preferences: Partial<Preferences>) => Promise<void>;
  signOut: () => Promise<void>;
};
const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const queryClient = useQueryClient();
  const { setTheme, setGlassEnabled, setGlassStrength } = useTheme();

  const loadProfile = useCallback(async (current: User | null) => {
    if (!current) { setProfile(null); return; }
    const [{ data: row }, { data: settings }] = await Promise.all([
      supabase.from("profiles").select("id,username,display_name,bio,avatar_url,cover_url,favorite_modality,followers_count,following_count,is_private").eq("id", current.id).maybeSingle(),
      supabase.from("settings").select("language,theme,glass_enabled,glass_strength").eq("user_id", current.id).maybeSingle(),
    ]);
    if (row) setProfile({ id: row.id, username: row.username, name: row.display_name, bio: row.bio, avatarUrl: row.avatar_url, coverUrl: row.cover_url, modality: row.favorite_modality, followers: row.followers_count, following: row.following_count, isPrivate: row.is_private, hue: 27 });
    if (settings) {
      setTheme(settings.theme as Theme);
      setGlassEnabled(settings.glass_enabled);
      setGlassStrength(settings.glass_strength);
      if (i18n.language !== settings.language) {
        await i18n.changeLanguage(settings.language);
        localStorage.setItem("vyra-lang", settings.language);
        document.cookie = `vyra-lang=${settings.language}; path=/; max-age=31536000; samesite=lax`;
        document.documentElement.lang = settings.language;
      }
    }
  }, [setGlassEnabled, setGlassStrength, setTheme]);

  useEffect(() => {
    let active = true;
    void supabase.auth.getUser().then(async ({ data }) => {
      if (!active) return;
      setUser(data.user);
      await loadProfile(data.user);
      if (active) setLoading(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      const nextUser = event === "SIGNED_OUT" ? null : session?.user ?? null;
      setUser(nextUser);
      void loadProfile(nextUser).then(() => setLoading(false));
      void router.invalidate();
      if (event !== "SIGNED_OUT") void queryClient.invalidateQueries();
    });
    return () => { active = false; listener.subscription.unsubscribe(); };
  }, [loadProfile, queryClient, router]);

  const refreshProfile = useCallback(async () => { await loadProfile(user); }, [loadProfile, user]);
  const savePreferences = useCallback(async (preferences: Partial<Preferences>) => {
    if (!user) return;
    const { error } = await supabase.from("settings").update(preferencesPayload(preferences)).eq("user_id", user.id);
    if (error) throw error;
  }, [user]);
  const signOut = useCallback(async () => {
    await completeSignOut({
      cancel: () => queryClient.cancelQueries(),
      clear: () => queryClient.clear(),
      endSession: () => supabase.auth.signOut(),
      reset: () => { setUser(null); setProfile(null); },
      navigate: () => router.navigate({ to: "/auth", replace: true }),
    });
  }, [queryClient, router]);

  return <AuthContext.Provider value={{ user, profile, loading, refreshProfile, savePreferences, signOut }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
}
