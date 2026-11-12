import { createContext, useContext, useState, type ReactNode } from "react";
import { notifications as seed } from "@/data/demo";

/** In-memory UI state for the Phase 1 preview only (not persisted). */
type S = { liked: Set<string>; saved: Set<string>; readIds: Set<string>; toggleLike: (id: string) => void; toggleSave: (id: string) => boolean; markRead: (id?: string) => void; unread: number; createOpen: boolean; setCreateOpen: (o: boolean) => void };
const Ctx = createContext<S | null>(null);
export function DemoStoreProvider({ children }: { children: ReactNode }) {
  const [liked, setLiked] = useState(new Set<string>());
  const [saved, setSaved] = useState(new Set<string>());
  const [readIds, setRead] = useState(new Set(seed.filter((n) => n.read).map((n) => n.id)));
  const [createOpen, setCreateOpen] = useState(false);
  const flip = (s: Set<string>, id: string) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; };
  return (
    <Ctx.Provider value={{
      liked, saved, readIds, createOpen, setCreateOpen,
      toggleLike: (id) => setLiked((s) => flip(s, id)),
      toggleSave: (id) => { const was = saved.has(id); setSaved((s) => flip(s, id)); return !was; },
      markRead: (id) => setRead((s) => (id ? new Set(s).add(id) : new Set(seed.map((n) => n.id)))),
      unread: seed.filter((n) => !readIds.has(n.id)).length,
    }}>{children}</Ctx.Provider>
  );
}
export const useDemo = () => useContext(Ctx)!;
