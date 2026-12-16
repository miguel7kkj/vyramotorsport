import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { previewInput } from "./contract";
import { handlePreview } from "./queries.server";

export const previewRequest = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator(previewInput)
  .handler(async ({ context, data }) => {
    setResponseHeader("Cache-Control", "private, no-store");
    return handlePreview(context, data);
  });
