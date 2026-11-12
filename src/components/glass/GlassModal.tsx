import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

type Props = { open: boolean; onOpenChange: (o: boolean) => void; title: string; children: ReactNode; variant?: "modal" | "sheet" };

/** Centered modal on desktop; with variant="sheet" it becomes a bottom sheet on mobile. */
export function GlassModal({ open, onOpenChange, title, children, variant = "modal" }: Props) {
  const { t } = useTranslation();
  const sheet = variant === "sheet";
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild>
              <motion.div className="fixed inset-0 z-50 bg-background/50 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} />
            </Dialog.Overlay>
            <Dialog.Content asChild aria-describedby={undefined}>
              <motion.div
                className={sheet
                  ? "glass-strong fixed inset-x-0 bottom-0 z-50 max-h-[92dvh] overflow-y-auto rounded-t-[2rem] p-5 safe-bottom md:inset-auto md:left-1/2 md:top-1/2 md:w-[560px] md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-[2rem]"
                  : "glass-strong fixed left-1/2 top-1/2 z-50 w-[min(92vw,480px)] -translate-x-1/2 -translate-y-1/2 rounded-[2rem] p-6"}
                initial={sheet ? { y: "100%", opacity: 0.6 } : { scale: 0.92, opacity: 0 }}
                animate={sheet ? { y: 0, opacity: 1 } : { scale: 1, opacity: 1 }}
                exit={sheet ? { y: "100%", opacity: 0.6 } : { scale: 0.95, opacity: 0 }}
                transition={{ type: "spring", stiffness: 380, damping: 34 }}
              >
                {sheet && <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-muted-foreground/40 md:hidden" />}
                <div className="mb-4 flex items-center justify-between">
                  <Dialog.Title className="text-lg font-semibold tracking-tight">{title}</Dialog.Title>
                  <Dialog.Close className="grid size-9 place-items-center rounded-full hover:bg-accent" aria-label={t("common.close")}><X className="size-5" /></Dialog.Close>
                </div>
                {children}
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
export const GlassSheet = (p: Omit<Props, "variant">) => <GlassModal {...p} variant="sheet" />;
