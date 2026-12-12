import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { translatePost } from "@/lib/translation.functions";
import type { Lang } from "@/lib/i18n";

export function translationLanguage(language: string): Lang {
  return language === "en" ? "en" : language === "es" ? "es" : "pt-BR";
}

export function useTranslatePost() {
  const translate = useServerFn(translatePost);
  return useMutation({
    mutationFn: (data: { postId: string; language: Lang }) => translate({ data }),
  });
}
