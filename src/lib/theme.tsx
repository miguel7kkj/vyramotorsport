import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Theme = "light" | "dark" | "amoled";
const Ctx = createContext<{ theme: Theme; setTheme: (t: Theme) => void }>({ theme: "dark", setTheme: () => {} });

/** Runs before paint to avoid a flash of the wrong theme. */
export const themeBootScript = `(function(){try{var t=localStorage.getItem('vyra-theme')||'dark';var d=document.documentElement;d.classList.remove('light','dark','amoled');d.classList.add(t);d.style.colorScheme=t==='light'?'light':'dark';var l=localStorage.getItem('vyra-lang');if(l)d.lang=l;}catch(e){}})();`;

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("dark");
  useEffect(() => {
    const t = (localStorage.getItem("vyra-theme") as Theme | null) ?? "dark";
    setThemeState(t);
  }, []);
  const setTheme = (t: Theme) => {
    setThemeState(t);
    localStorage.setItem("vyra-theme", t);
    const d = document.documentElement;
    d.classList.remove("light", "dark", "amoled");
    d.classList.add(t);
    d.style.colorScheme = t === "light" ? "light" : "dark";
  };
  return <Ctx.Provider value={{ theme, setTheme }}>{children}</Ctx.Provider>;
}
export const useTheme = () => useContext(Ctx);
