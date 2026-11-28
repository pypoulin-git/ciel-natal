import Link from "next/link";
import Starfield from "@/components/Starfield";
import SiteFooter from "@/components/SiteFooter";

export const metadata = {
  title: "Page introuvable | Natalune",
  robots: { index: false, follow: true },
};

// A 404 used to be a dead end with a single link (QA 2026-11). It now points
// to the places people were most likely looking for.
const LINKS = [
  { href: "/carte-natale", title: "Calculer ma carte natale", desc: "Gratuit, sans compte, en deux minutes." },
  { href: "/calendrier", title: "Le calendrier du ciel", desc: "Lunes, éclipses et rétrogrades des 12 prochains mois." },
  { href: "/signe", title: "Les 12 signes", desc: "Chaque signe exploré en profondeur." },
  { href: "/blog", title: "Le blogue", desc: "Comprendre l'astrologie, article après article." },
];

export default function NotFound() {
  return (
    <main className="relative min-h-screen">
      <Starfield />
      <div className="relative z-10">
        <div className="mx-auto max-w-2xl px-4 py-20 text-center">
          <div className="font-cinzel text-6xl text-[var(--color-accent-lavender)] opacity-40 mb-4" aria-hidden="true">
            404
          </div>
          <h1 className="font-cinzel text-3xl text-[var(--color-text-primary)] mb-3">Page introuvable</h1>
          <p className="text-[var(--color-text-secondary)] mb-10 leading-relaxed">
            Cette page n&apos;existe pas, ou les astres l&apos;ont emportée ailleurs. Tu cherchais peut-être :
          </p>
          <ul className="grid gap-3 text-left sm:grid-cols-2">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className="glass flex h-full flex-col p-5 transition hover:border-[var(--color-accent-lavender)]/40"
                >
                  <span className="font-cinzel text-base text-[var(--color-text-primary)]">{l.title}</span>
                  <span className="mt-1 text-xs text-[var(--color-text-secondary)]">{l.desc}</span>
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/" className="mt-10 inline-flex min-h-11 items-center text-sm text-[var(--color-accent-lavender)] underline underline-offset-4">
            Retour à l&apos;accueil
          </Link>
        </div>
        <SiteFooter />
      </div>
    </main>
  );
}
