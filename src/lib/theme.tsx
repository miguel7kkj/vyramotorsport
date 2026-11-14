import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Theme = "light" | "dark" | "amoled";
type ThemeState = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  glassEnabled: boolean;
  setGlassEnabled: (enabled: boolean) => void;
  glassStrength: number;
  setGlassStrength: (strength: number) => void;
};
const ThemeContext = createContext<ThemeState>({
  theme: "dark", setTheme: () => {}, glassEnabled: true, setGlassEnabled: () => {}, glassStrength: 70, setGlassStrength: () => {},
});

export const themeBootScript = `(function(){try{var t=localStorage.getItem('vyra-theme')||'dark';var d=document.documentElement;d.classList.remove('light','dark','amoled');d.classList.add(t);d.style.colorScheme=t==='light'?'light':'dark';var l=localStorage.getItem('vyra-lang');if(l)d.lang=l;var g=localStorage.getItem('vyra-glass')!=='off';var s=Number(localStorage.getItem('vyra-glass-strength')||70);d.dataset.glass=g?'on':'off';d.style.setProperty('--glass-strength',String(s/100));d.style.setProperty('--glass-blur',(8+s*.32)+'px');d.style.setProperty('--glass-saturation',String(1+s*.012));}catch(e){}})();`;

function applyGlass(enabled: boolean, strength: number) {
  const root = document.documentElement;
  root.dataset["glass"] = enabled ? "on" : "off";
  root.style.setProperty("--glass-strength", String(strength / 100));
  root.style.setProperty("--glass-blur", `${8 + strength * 0.32}px`);
  root.style.setProperty("--glass-saturation", String(1 + strength * 0.012));
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("dark");
  const [glassEnabled, setGlassEnabledState] = useState(true);
  const [glassStrength, setGlassStrengthState] = useState(70);
  useEffect(() => {
    const savedTheme = (localStorage.getItem("vyra-theme") as Theme | null) ?? "dark";
    const enabled = localStorage.getItem("vyra-glass") !== "off";
    const strength = Math.min(100, Math.max(0, Number(localStorage.getItem("vyra-glass-strength") ?? 70)));
    setThemeState(savedTheme);
    setGlassEnabledState(enabled);
    setGlassStrengthState(strength);
    applyGlass(enabled, strength);
  }, []);
  const setTheme = (next: Theme) => {
    setThemeState(next);
    localStorage.setItem("vyra-theme", next);
    const root = document.documentElement;
    root.classList.remove("light", "dark", "amoled");
    root.classList.add(next);
    root.style.colorScheme = next === "light" ? "light" : "dark";
  };
  const setGlassEnabled = (enabled: boolean) => {
    setGlassEnabledState(enabled);
    localStorage.setItem("vyra-glass", enabled ? "on" : "off");
    applyGlass(enabled, glassStrength);
  };
  const setGlassStrength = (strength: number) => {
    setGlassStrengthState(strength);
    localStorage.setItem("vyra-glass-strength", String(strength));
    applyGlass(glassEnabled, strength);
  };
  return <ThemeContext.Provider value={{ theme, setTheme, glassEnabled, setGlassEnabled, glassStrength, setGlassStrength }}>{children}</ThemeContext.Provider>;
}
export const useTheme = () => useContext(ThemeContext);
