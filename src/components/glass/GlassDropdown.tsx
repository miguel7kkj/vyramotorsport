import * as DM from "@radix-ui/react-dropdown-menu";
import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type DropdownItem = { label: string; icon?: LucideIcon; onSelect: () => void; destructive?: boolean };
export function GlassDropdown({ trigger, items }: { trigger: ReactNode; items: DropdownItem[] }) {
  return (
    <DM.Root>
      <DM.Trigger asChild>{trigger}</DM.Trigger>
      <DM.Portal>
        <DM.Content align="end" sideOffset={6} className="glass-strong z-50 min-w-48 rounded-2xl p-1.5 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95">
          {items.map((it) => (
            <DM.Item key={it.label} onSelect={it.onSelect} className={cn("flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm outline-none data-[highlighted]:bg-accent", it.destructive && "text-destructive")}>
              {it.icon && <it.icon className="size-4" />}{it.label}
            </DM.Item>
          ))}
        </DM.Content>
      </DM.Portal>
    </DM.Root>
  );
}
