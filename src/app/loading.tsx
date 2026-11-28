import Starfield from "@/components/Starfield";

export default function Loading() {
  return (
    <main className="relative min-h-screen">
      <Starfield />
      <div className="relative z-10 flex items-center justify-center min-h-screen" role="status" aria-live="polite">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-2 border-[var(--color-accent-lavender)]/30 border-t-[var(--color-accent-lavender)] rounded-full animate-spin" aria-hidden="true" />
          <span className="text-sm text-[var(--color-text-secondary)]">Chargement…</span>
        </div>
      </div>
    </main>
  );
}
