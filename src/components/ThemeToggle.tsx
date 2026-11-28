"use client";

import { useTheme } from "@/lib/theme";
import { useLocale } from "@/lib/i18n";

/**
 * Theme control. The site follows the device's light/dark setting by default.
 * `icon` (nav) flips what's on screen; flipping back to the device's theme
 * returns to automatic. `row` (account) offers Automatic / Light / Dark.
 *
 * `variant="icon"` = compact round button for the nav bar.
 * `variant="row"`  = full-width labelled row for the Settings page.
 */
export default function ThemeToggle({ variant = "icon" }: { variant?: "icon" | "row" }) {
  const { theme, preference, setPreference, toggleTheme } = useTheme();
  const { locale } = useLocale();
  const isDark = theme === "dark";
  const label = (fr: string, en: string) => (locale === "fr" ? fr : en);

  const auto = preference === "system";
  const nextLabel =
    (isDark ? label("Passer en mode clair", "Switch to light mode") : label("Passer en mode sombre", "Switch to dark mode")) +
    (auto ? label(" (actuellement : selon l'appareil)", " (currently: following your device)") : "");

  const SunIcon = (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <line x1="12" y1="2" x2="12" y2="5" />
      <line x1="12" y1="19" x2="12" y2="22" />
      <line x1="2" y1="12" x2="5" y2="12" />
      <line x1="19" y1="12" x2="22" y2="12" />
      <line x1="4.9" y1="4.9" x2="7" y2="7" />
      <line x1="17" y1="17" x2="19.1" y2="19.1" />
      <line x1="4.9" y1="19.1" x2="7" y2="17" />
      <line x1="17" y1="7" x2="19.1" y2="4.9" />
    </svg>
  );

  const MoonIcon = (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
    </svg>
  );

  if (variant === "row") {
    const options: { value: "system" | "light" | "dark"; text: string }[] = [
      { value: "system", text: label("Automatique", "Automatic") },
      { value: "light", text: label("Clair", "Light") },
      { value: "dark", text: label("Sombre", "Dark") },
    ];
    return (
      <div className="w-full flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl border border-[var(--color-glass-border)] bg-white/[0.02]">
        <span className="flex items-center gap-3">
          <span className="w-9 h-9 rounded-lg flex items-center justify-center bg-[var(--color-accent-lavender)]/12 text-[var(--color-accent-lavender)]">
            {isDark ? MoonIcon : SunIcon}
          </span>
          <span>
            <span className="block text-sm text-[var(--color-text-primary)]" id="theme-label">
              {label("Apparence", "Appearance")}
            </span>
            <span className="block text-xs text-[var(--color-text-secondary)]">
              {auto
                ? label("Suit le réglage clair ou sombre de ton appareil", "Follows your device's light or dark setting")
                : isDark
                  ? label("Toujours sombre", "Always dark")
                  : label("Toujours clair", "Always light")}
            </span>
          </span>
        </span>
        <span role="radiogroup" aria-labelledby="theme-label" className="inline-flex rounded-full border border-[var(--color-glass-border)] p-0.5">
          {options.map((o) => (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={preference === o.value}
              onClick={() => setPreference(o.value)}
              className={`min-h-9 rounded-full px-3 text-xs transition ${
                preference === o.value
                  ? "bg-[var(--color-accent-lavender)]/25 text-[var(--color-text-primary)]"
                  : "text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
              }`}
            >
              {o.text}
            </button>
          ))}
        </span>
      </div>
    );
  }

  return (
    <button
      onClick={toggleTheme}
      className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--color-text-primary)] hover:text-[var(--color-accent-gold)] transition"
      style={{ background: "var(--color-space-deep)", border: "1px solid var(--color-glass-border)" }}
      aria-label={nextLabel}
      title={nextLabel}
    >
      {isDark ? SunIcon : MoonIcon}
    </button>
  );
}
