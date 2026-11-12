import { motion, type HTMLMotionProps } from "motion/react";
import { cva, type VariantProps } from "class-variance-authority";
import { forwardRef } from "react";
import { cn } from "@/lib/utils";

const glassButton = cva(
  "relative inline-flex items-center justify-center gap-2 font-medium select-none transition-colors disabled:opacity-50 disabled:pointer-events-none",
  {
    variants: {
      variant: {
        glass: "glass glass-sheen text-foreground hover:bg-glass-strong",
        primary: "bg-primary text-primary-foreground shadow-[0_8px_24px_-8px_var(--primary)] hover:brightness-110",
        ghost: "text-foreground hover:bg-accent",
        outline: "border border-border text-foreground hover:bg-accent",
      },
      size: { sm: "h-9 px-3.5 text-sm rounded-full", md: "h-11 px-5 text-sm rounded-full", icon: "size-10 rounded-full", lg: "h-12 px-6 rounded-full" },
    },
    defaultVariants: { variant: "glass", size: "md" },
  },
);

export type GlassButtonProps = HTMLMotionProps<"button"> & VariantProps<typeof glassButton>;
export const GlassButton = forwardRef<HTMLButtonElement, GlassButtonProps>(({ className, variant, size, ...p }, ref) => (
  <motion.button ref={ref} whileTap={{ scale: 0.94 }} transition={{ type: "spring", stiffness: 500, damping: 30 }} className={cn(glassButton({ variant, size }), className)} {...p} />
));
GlassButton.displayName = "GlassButton";
