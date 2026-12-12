import { createServerFn } from "@tanstack/react-start";
import { streamResponse } from "@lovable.dev/ai-gateway";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const translatePost = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ postId: z.string().uuid(), language: z.enum(["pt-BR", "en", "es"]) }))
  .handler(async ({ context, data }) => {
    // The post is loaded as the signed-in user, so hidden/private content never reaches the model.
    const { data: post, error } = await context.supabase.from("posts").select("id,body").eq("id", data.postId).single();
    if (error || !post) throw new Error("Publicação indisponível.");
    const languageName = data.language === "pt-BR" ? "Brazilian Portuguese" : data.language === "es" ? "Spanish" : "English";
    const stream = await streamResponse({
      model: "openai/gpt-6-astra",
      reasoning: { effort: "low" },
      max_output_tokens: 3000,
      instructions: `Translate the social post to ${languageName}. Preserve meaning, tone, line breaks, hashtags, @mentions and URLs. Return only the translated post, without labels or commentary.`,
      input: [{ role: "user", content: post.body }],
    });
    let translated = "";
    for await (const event of stream) {
      if (event.type === "response.output_text.delta") translated += event.delta;
    }
    const text = translated.trim();
    if (!text) throw new Error("Tradução indisponível.");
    return { text, language: data.language };
  });
