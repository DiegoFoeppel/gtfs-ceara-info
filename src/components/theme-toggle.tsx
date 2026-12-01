"use client";

import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react";
import { useEffect, useSyncExternalStore } from "react";
import { THEME_STORAGE_KEY, THEMES, type Theme } from "@/lib/theme";

const OPTIONS = {
  light: { label: "Tema claro", Icon: SunIcon },
  dark: { label: "Tema escuro", Icon: MoonIcon },
  system: { label: "Tema do sistema", Icon: MonitorIcon },
} as const;

const CHANGE_EVENT = "themechange";
const darkQuery = () => window.matchMedia("(prefers-color-scheme: dark)");

/** Escolha feita nesta visita, para funcionar mesmo sem `localStorage`. */
let chosen: Theme | null = null;

function readTheme(): Theme {
  if (chosen) return chosen;
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    return THEMES.find((theme) => theme === stored) ?? "system";
  } catch {
    return "system";
  }
}

function applyTheme(theme: Theme) {
  const dark = theme === "dark" || (theme === "system" && darkQuery().matches);
  document.documentElement.classList.toggle("dark", dark);
}

function saveTheme(theme: Theme) {
  chosen = theme;
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Navegação privada pode bloquear o armazenamento.
  }
  applyTheme(theme);
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(onChange: () => void) {
  // Outra aba mudou a escolha.
  const onStorage = () => {
    chosen = null;
    applyTheme(readTheme());
    onChange();
  };
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

export function ThemeToggle() {
  // No servidor não há escolha salva; o React ajusta depois de hidratar.
  const theme = useSyncExternalStore(subscribe, readTheme, () => "system" as const);

  useEffect(() => {
    applyTheme(theme);
    if (theme !== "system") return;
    const query = darkQuery();
    const onChange = () => applyTheme("system");
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, [theme]);

  return (
    <div role="group" aria-label="Tema" className="flex gap-0.5 rounded-lg border p-0.5">
      {THEMES.map((option) => {
        const { label, Icon } = OPTIONS[option];
        return (
          <button
            key={option}
            type="button"
            title={label}
            aria-label={label}
            aria-pressed={theme === option}
            onClick={() => saveTheme(option)}
            className="rounded-md p-1.5 text-muted-foreground hover:text-foreground aria-pressed:bg-muted aria-pressed:text-foreground"
          >
            <Icon className="size-4" aria-hidden />
          </button>
        );
      })}
    </div>
  );
}
