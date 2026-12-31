"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { MoonIcon, SunIcon } from "./ui/Icons";

export type ThemeMode = "light" | "dark";

const THEME_STORAGE_KEY = "pramansetu-theme";

interface ThemeContextValue {
  theme: ThemeMode;
  setTheme: (next: ThemeMode) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "light",
  setTheme: () => undefined,
  toggleTheme: () => undefined,
});

export function useTheme() {
  return useContext(ThemeContext);
}

function applyDocumentTheme(next: ThemeMode) {
  if (typeof document !== "undefined") {
    document.documentElement.dataset.theme = next;
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>("light");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      const initial: ThemeMode = saved === "dark" ? "dark" : "light";
      setThemeState(initial);
      applyDocumentTheme(initial);
    } catch {
      applyDocumentTheme("light");
    }
  }, []);

  const setTheme = useCallback((next: ThemeMode) => {
    setThemeState(next);
    applyDocumentTheme(next);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next: ThemeMode = prev === "dark" ? "light" : "dark";
      applyDocumentTheme(next);
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function ThemeToggle({ showLabel = false }: { showLabel?: boolean }) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      title={isDark ? "Switch to light theme" : "Switch to dark theme"}
      data-theme-toggle={theme}
      className={`h-11 sm:h-10 ${
        showLabel ? "px-3.5 gap-2" : "px-2.5 sm:px-3 gap-1.5"
      } inline-flex items-center justify-center rounded-lg border border-[var(--line-strong)] bg-[var(--soft)] text-[var(--ink)] hover:bg-[var(--hover)] active:scale-[0.96] transition-all duration-150 cursor-pointer text-xs font-semibold shrink-0`}
    >
      {isDark ? <SunIcon size={16} /> : <MoonIcon size={16} />}
      <span className={showLabel ? "" : "hidden 2xl:inline"}>
        {isDark ? "Light" : "Dark"}
      </span>
    </button>
  );
}
