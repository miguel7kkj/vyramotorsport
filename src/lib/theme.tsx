import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { GLASS_ENABLED, GLASS_STRENGTH, validTheme, type Theme } from "./appearance";

export type { Theme } from "./appearance";
type ThemeState = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
};
const ThemeContext = createContext<ThemeState>({
  theme: "dark", setTheme: () => {},
});

export const themeBootScript = `(function(){try{var t=localStorage.getItem('vyra-theme');t=t==='light'||t==='amoled'?t:'dark';var d=document.documentElement;d.classList.remove('light','dark','amoled');d.classList.add(t);d.style.colorScheme=t==='light'?'light':'dark';d.dataset.glass='on';d.style.setProperty('--glass-strength','0.5');d.style.setProperty('--glass-blur','24px');d.style.setProperty('--glass-saturation','1.6');}catch(e){}})();`;

function applyGlass(enabled: boolean, strength: number) {
  const root = document.documentElement;
  root.dataset["glass"] = enabled ? "on" : "off";
  root.style.setProperty("--glass-strength", String(strength / 100));
  root.style.setProperty("--glass-blur", `${8 + strength * 0.32}px`);
  root.style.setProperty("--glass-saturation", String(1 + strength * 0.012));
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("dark");
  useEffect(() => {
    const savedTheme = validTheme(localStorage.getItem("vyra-theme"));
    setThemeState(savedTheme);
    applyGlass(GLASS_ENABLED, GLASS_STRENGTH);
    localStorage.removeItem("vyra-glass");
    localStorage.removeItem("vyra-glass-strength");
  }, []);
  const setTheme = useCallback((next: Theme) => {
    setThemeState(next);
    localStorage.setItem("vyra-theme", next);
    const root = document.documentElement;
    root.classList.remove("light", "dark", "amoled");
    root.classList.add(next);
    root.style.colorScheme = next === "light" ? "light" : "dark";
  }, []);
  return <ThemeContext.Provider value={{ theme, setTheme }}>{children}</ThemeContext.Provider>;
}
export const useTheme = () => useContext(ThemeContext);
