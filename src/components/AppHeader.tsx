"use client";

import { useEffect, useState } from "react";
import { Menu, Moon, Sun } from "lucide-react";

const THEME_STORAGE_KEY = "vit_compliance_theme";
type ThemeMode = "dark" | "light";

export default function AppHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [theme, setTheme] = useState<ThemeMode>("dark");
  const [isThemeReady, setIsThemeReady] = useState(false);

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
      const initialTheme: ThemeMode = savedTheme === "light" ? "light" : "dark";
      setTheme(initialTheme);
      if (initialTheme === "light") {
        document.documentElement.setAttribute("data-theme", "light");
      } else {
        document.documentElement.removeAttribute("data-theme");
      }
    } catch {
      setTheme("dark");
      document.documentElement.removeAttribute("data-theme");
    } finally {
      setIsThemeReady(true);
    }
  }, []);

  const toggleTheme = () => {
    const nextTheme: ThemeMode = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    if (nextTheme === "light") {
      document.documentElement.setAttribute("data-theme", "light");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--color-border)] bg-[var(--color-bg)]/90 backdrop-blur-sm">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-5 md:h-16 md:px-6">
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-text)]">
            VITRUVI
          </span>
          <span className="text-[var(--color-muted)]" aria-hidden>
            |
          </span>
          <span className="text-xs font-medium uppercase tracking-[0.1em] text-[var(--color-muted)]">
            Compliance
          </span>
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 text-xs font-medium uppercase tracking-[0.08em] text-[var(--color-text)] transition-colors hover:bg-[var(--color-surface-2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-hover)]"
            aria-label={
              isThemeReady
                ? `Switch to ${theme === "dark" ? "day" : "night"} mode`
                : "Theme toggle"
            }
            aria-pressed={theme === "light"}
          >
            {theme === "light" ? (
              <Sun className="h-3.5 w-3.5" aria-hidden />
            ) : (
              <Moon className="h-3.5 w-3.5" aria-hidden />
            )}
            <span>{theme === "light" ? "DAY" : "NIGHT"}</span>
          </button>
          <span className="h-2 w-2 rounded-full bg-[var(--color-online)] animate-pulse-dot" />
          <span className="text-xs uppercase tracking-[0.08em] text-[var(--color-muted)]">
            System Online
          </span>
        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((open) => !open)}
          className="inline-flex items-center justify-center text-[var(--color-muted)] transition-colors hover:text-[var(--color-text)] md:hidden"
          aria-expanded={mobileMenuOpen}
          aria-label="Toggle menu"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      <div
        className={[
          "overflow-hidden border-b border-[var(--color-border)] bg-[var(--color-surface)] transition-[max-height] duration-300 ease-in-out md:hidden",
          mobileMenuOpen ? "max-h-60" : "max-h-0 border-b-0",
        ].join(" ")}
      >
        <nav className="px-6 py-4">
          <a
            href="#"
            className="block border-b border-[var(--color-border)] py-3 text-sm uppercase tracking-[0.08em] text-[var(--color-muted)] transition-colors hover:text-[var(--color-text)]"
          >
            About
          </a>
          <a
            href="#"
            className="block border-b border-[var(--color-border)] py-3 text-sm uppercase tracking-[0.08em] text-[var(--color-muted)] transition-colors hover:text-[var(--color-text)]"
          >
            Documentation
          </a>
          <div className="mt-3 border-t border-[var(--color-border)] pt-3">
            <div className="mb-3 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={toggleTheme}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface-2)] px-3 py-1.5 text-xs font-medium uppercase tracking-[0.08em] text-[var(--color-text)] transition-colors hover:bg-[var(--color-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-hover)]"
                aria-label={
                  isThemeReady
                    ? `Switch to ${theme === "dark" ? "day" : "night"} mode`
                    : "Theme toggle"
                }
                aria-pressed={theme === "light"}
              >
                {theme === "light" ? (
                  <Sun className="h-3.5 w-3.5" aria-hidden />
                ) : (
                  <Moon className="h-3.5 w-3.5" aria-hidden />
                )}
                <span>{theme === "light" ? "DAY" : "NIGHT"}</span>
              </button>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[var(--color-online)] animate-pulse-dot" />
              <span className="text-xs uppercase tracking-[0.08em] text-[var(--color-muted)]">
                System Online
              </span>
            </div>
          </div>
        </nav>
      </div>
    </header>
  );
}
