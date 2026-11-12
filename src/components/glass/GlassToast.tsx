import { Toaster, toast } from "sonner";
import { useTheme } from "@/lib/theme";

/** Liquid-glass toasts: auto-dismiss, manual close button, deduplicated by id. */
export function GlassToaster() {
  const { theme } = useTheme();
  return (
    <Toaster position="top-center" theme={theme === "light" ? "light" : "dark"} closeButton duration={2800} visibleToasts={3}
      toastOptions={{ unstyled: false, classNames: { toast: "!glass-strong !rounded-2xl !text-foreground !border-glass-border", closeButton: "!bg-glass-strong !border-glass-border !text-foreground" } }} />
  );
}
export const glassToast = (msg: string, id?: string) => toast(msg, { id: id ?? msg });
