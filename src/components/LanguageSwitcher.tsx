"use client";

import { useLocale } from "@/lib/i18n";

/**
 * FR / EN. Two buttons in a group rather than one button whose aria-label
 * ("Switch to English") hid the visible "FR EN" text — that failed WCAG 2.5.3
 * (label in name), caught by the e2e axe suite. Each name now starts with
 * the letters on screen.
 */
export default function LanguageSwitcher() {
  const { locale, setLocale } = useLocale();

  const options = [
    { code: "fr" as const, short: "FR", long: "Français" },
    { code: "en" as const, short: "EN", long: "English" },
  ];

  return (
    <div
      role="group"
      aria-label={locale === "fr" ? "Langue" : "Language"}
      className="flex items-center rounded-full overflow-hidden text-xs font-semibold"
      style={{ background: "var(--color-space-deep)", border: "1px solid var(--color-glass-border)" }}
    >
      {options.map((o) => {
        const active = locale === o.code;
        return (
          <button
            key={o.code}
            type="button"
            lang={o.code}
            aria-pressed={active}
            onClick={() => !active && setLocale(o.code)}
            className="px-2.5 py-1.5 transition-all duration-200"
            style={{
              background: active ? "var(--color-accent-lavender)" : "transparent",
              color: active ? "var(--color-space-deep)" : "var(--color-text-primary)",
            }}
          >
            {o.short}
            <span className="sr-only"> {o.long}</span>
          </button>
        );
      })}
    </div>
  );
}
