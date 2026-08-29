import { useSyncExternalStore } from "react";

export type Theme = "light" | "dark";

const THEME_STORAGE_KEY = "theme";

interface ThemeState {
  /** Explicit user preference; null means follow the system. */
  theme: Theme | null;
  systemTheme: Theme;
}

let state: ThemeState = {
  theme: readStoredTheme(),
  systemTheme: getSystemTheme(),
};

const listeners = new Set<() => void>();
let initialized = false;

function readStoredTheme(): Theme | null {
  const stored = localStorage.getItem(THEME_STORAGE_KEY);
  return stored === "light" || stored === "dark" ? stored : null;
}

function getSystemTheme(): Theme {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function getEffectiveTheme(current: ThemeState): Theme {
  return current.theme ?? current.systemTheme;
}

function applyToDocument(theme: Theme): void {
  const root = document.documentElement;
  root.classList.toggle("dark", theme === "dark");
  root.style.colorScheme = theme;
}

function setState(next: ThemeState): void {
  state = next;
  for (const listener of listeners) {
    listener();
  }
}

/** Applies the current theme and starts watching system theme changes. */
export function initTheme(): void {
  if (initialized) {
    return;
  }
  initialized = true;

  applyToDocument(getEffectiveTheme(state));

  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (event) => {
    const next: ThemeState = {
      ...state,
      systemTheme: event.matches ? "dark" : "light",
    };
    setState(next);
    if (next.theme === null) {
      applyToDocument(getEffectiveTheme(next));
    }
  });
}

export function setTheme(theme: Theme): void {
  localStorage.setItem(THEME_STORAGE_KEY, theme);
  setState({ ...state, theme });
  applyToDocument(theme);
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): ThemeState {
  return state;
}

export interface UseThemeResult {
  isDark: boolean;
  setTheme: (theme: Theme) => void;
}

export function useTheme(): UseThemeResult {
  const current = useSyncExternalStore(subscribe, getSnapshot);
  return {
    isDark: getEffectiveTheme(current) === "dark",
    setTheme,
  };
}
