"use client";

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  useEffect,
} from "react";
import { THEME_MEDIA as MEDIA, THEME_STORAGE_KEY } from "./themeScript";

/** The palette actually shown. */
export type Theme = "dark" | "light";
/** What the person chose. "system" follows the device (the default). */
export type ThemePreference = "system" | Theme;

interface ThemeContextValue {
  /** Resolved palette — what components should draw with. */
  theme: Theme;
  preference: ThemePreference;
  setPreference: (p: ThemePreference) => void;
  /** Kept for existing callers: an explicit light/dark choice. */
  setTheme: (t: Theme) => void;
  /** Flip what's on screen (back to "system" when that matches the device). */
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

function readPreference(): ThemePreference {
  try {
    const p = localStorage.getItem(THEME_STORAGE_KEY);
    return p === "light" || p === "dark" ? p : "system";
  } catch {
    return "system";
  }
}

function systemTheme(): Theme {
  try {
    return window.matchMedia(MEDIA).matches ? "light" : "dark";
  } catch {
    return "dark";
  }
}

function applyTheme(theme: Theme) {
  try {
    const d = document.documentElement;
    d.dataset.theme = theme;
    d.style.colorScheme = theme; // native controls (date pickers, scrollbars) follow
  } catch {
    /* SSR / no document */
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  // The head script already painted the right palette; React state catches up
  // on mount. Until then "dark" is only a placeholder for the server render.
  const [preference, setPreferenceState] = useState<ThemePreference>("system");
  const [theme, setThemeState] = useState<Theme>("dark");

  useEffect(() => {
    const pref = readPreference();
    setPreferenceState(pref);
    const resolved = pref === "system" ? systemTheme() : pref;
    setThemeState(resolved);
    applyTheme(resolved);
  }, []);

  // While following the device, react to it changing (e.g. sunset auto-switch).
  useEffect(() => {
    if (preference !== "system") return;
    let mq: MediaQueryList;
    try {
      mq = window.matchMedia(MEDIA);
    } catch {
      return;
    }
    const onChange = () => {
      const t: Theme = mq.matches ? "light" : "dark";
      setThemeState(t);
      applyTheme(t);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [preference]);

  const setPreference = useCallback((p: ThemePreference) => {
    setPreferenceState(p);
    try {
      if (p === "system") localStorage.removeItem(THEME_STORAGE_KEY);
      else localStorage.setItem(THEME_STORAGE_KEY, p);
    } catch {
      /* ignore */
    }
    const resolved = p === "system" ? systemTheme() : p;
    setThemeState(resolved);
    applyTheme(resolved);
  }, []);

  const setTheme = useCallback((t: Theme) => setPreference(t), [setPreference]);

  // Flip what's on screen. Landing back on the device's own theme returns to
  // "system", so the one-button toggle is also the way back to automatic.
  const toggleTheme = useCallback(() => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setPreference(next === systemTheme() ? "system" : next);
  }, [theme, setPreference]);

  const value = useMemo(
    () => ({ theme, preference, setPreference, setTheme, toggleTheme }),
    [theme, preference, setPreference, setTheme, toggleTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used within a <ThemeProvider>");
  }
  return ctx;
}
