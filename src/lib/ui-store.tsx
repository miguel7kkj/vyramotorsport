import { createContext, useContext, useState, type ReactNode } from "react";

type UiState = { createOpen: boolean; setCreateOpen: (open: boolean) => void; unread: number; setUnread: (count: number) => void };
const UiContext = createContext<UiState | null>(null);

export function UiStoreProvider({ children }: { children: ReactNode }) {
  const [createOpen, setCreateOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  return <UiContext.Provider value={{ createOpen, setCreateOpen, unread, setUnread }}>{children}</UiContext.Provider>;
}

export function useUi() {
  const value = useContext(UiContext);
  if (!value) throw new Error("useUi must be used inside UiStoreProvider");
  return value;
}
