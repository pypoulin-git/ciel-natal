"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/lib/auth-context";
import { useLocale } from "@/lib/i18n";
import Starfield from "@/components/Starfield";
import SiteFooter from "@/components/SiteFooter";
import AccountTabs from "@/components/AccountTabs";
import { readPendingPdf, clearPendingPdf } from "@/lib/pending-pdf";
import { chartLinksFromFormData } from "@/lib/chartLink";
import { CARTES_GRATUIT, CARTES_PREMIUM } from "@/lib/offre";
import { deleteSavedChart } from "@/lib/savedChartsClient";

interface SavedChart {
  id: string;
  label: string;
  form_data: Record<string, unknown>;
  created_at: string;
  pdf_url: string | null;
  email_sent_at: string | null;
}

export default function LecturesPage() {
  const { user, isPremium, loading, getAccessToken } = useAuth();
  const { locale } = useLocale();
  const [charts, setCharts] = useState<SavedChart[]>([]);
  const [chartsLoading, setChartsLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [pendingProcessed, setPendingProcessed] = useState(false);
  const [toast, setToast] = useState<{ kind: "ok" | "err"; msg: string } | null>(null);

  // Process any pending PDF from anonymous → signup flow (IndexedDB fallback
  // when /inscription didn't drain it — e.g. OAuth signup or direct navigation)
  useEffect(() => {
    if (!user || pendingProcessed) return;
    const run = async () => {
      try {
        const pending = await readPendingPdf();
        if (!pending) {
          setPendingProcessed(true);
          return;
        }
        const token = await getAccessToken();
        if (!token) return;
        const form = new FormData();
        form.append("file", pending.blob, `${pending.label}.pdf`);
        form.append("label", pending.label);
        form.append("formData", JSON.stringify(pending.formData));
        form.append("chartData", JSON.stringify(pending.chartData ?? null));
        form.append("sendEmail", "true");
        const res = await fetch("/api/pdf/save", {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          body: form,
        });
        if (res.ok) {
          await clearPendingPdf();
          setToast({
            kind: "ok",
            msg: locale === "fr" ? "Ta lecture a été sauvegardée et envoyée par email." : "Your reading was saved and emailed.",
          });
        }
      } catch {
        /* noop */
      } finally {
        setPendingProcessed(true);
      }
    };
    run();
  }, [user, pendingProcessed, getAccessToken, locale]);

  const fetchCharts = useCallback(async () => {
    if (!user?.id) return;
    setChartsLoading(true);
    setLoadFailed(false);
    try {
      const token = await getAccessToken();
      const res = await fetch(`/api/charts?userId=${user.id}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.ok) {
        const data = await res.json();
        setCharts(data.charts || []);
      } else {
        setLoadFailed(true);
      }
    } catch {
      setLoadFailed(true);
    }
    setChartsLoading(false);
  }, [user?.id, getAccessToken]);

  useEffect(() => {
    if (user && pendingProcessed) fetchCharts();
  }, [user, pendingProcessed, fetchCharts]);

  const handleDownload = async (chart: SavedChart) => {
    if (!chart.pdf_url) return;
    setBusyId(chart.id);
    try {
      const token = await getAccessToken();
      const res = await fetch(`/api/pdf/${chart.id}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) {
        // Stored file gone or link expired — fall back to regenerating the PDF
        // from the saved birth data (always possible, and the regenerated
        // document picks up the latest reading content).
        const links = chartLinksFromFormData(chart.form_data);
        if (links) {
          setToast({
            kind: "ok",
            msg: locale === "fr"
              ? "Ancien PDF indisponible — on rouvre ta carte pour le régénérer."
              : "Old PDF unavailable — reopening your chart to regenerate it.",
          });
          setTimeout(() => { window.location.href = links.pdf; }, 900);
        } else {
          setToast({ kind: "err", msg: locale === "fr" ? "Lien expiré." : "Link expired." });
        }
        return;
      }
      const { url } = await res.json();
      window.open(url, "_blank");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (chart: SavedChart) => {
    if (!user?.id) return;
    setBusyId(chart.id);
    try {
      const ok = await deleteSavedChart({ userId: user.id, chartId: chart.id, getToken: getAccessToken, locale });
      if (ok) setCharts((prev) => prev.filter((c) => c.id !== chart.id));
    } finally {
      setBusyId(null);
    }
  };

  if (loading) {
    return (
      <main className="relative min-h-screen">
        <Starfield />
        <div className="relative z-10 flex flex-col items-center justify-center min-h-screen gap-3">
          <div className="w-8 h-8 border-2 border-[var(--color-accent-lavender)]/30 border-t-[var(--color-accent-lavender)] rounded-full animate-spin" />
          <p className="text-xs text-[var(--color-text-secondary)]">
            {locale === "fr" ? "Chargement de ton espace…" : "Loading your space…"}
          </p>
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="relative min-h-screen">
        <Starfield />
        <div className="relative z-10 max-w-md mx-auto px-4 pt-24 text-center">
          <h1 className="font-cinzel text-2xl text-[var(--color-text-primary)] mb-4">
            {locale === "fr" ? "Mes cartes natales" : "My natal charts"}
          </h1>
          <p className="text-sm text-[var(--color-text-secondary)] mb-6">
            {locale === "fr" ? "Connecte-toi pour retrouver ton historique." : "Sign in to see your history."}
          </p>
          <a href="/connexion" className="btn-primary px-6 py-3 rounded-xl text-sm inline-block">
            {locale === "fr" ? "Se connecter" : "Sign in"}
          </a>
        </div>
        <SiteFooter />
      </main>
    );
  }

  const limitReached = !isPremium && charts.length >= 3;

  return (
    <main className="relative min-h-screen">
      <Starfield />
      <div className="relative z-10 max-w-2xl mx-auto px-4 pt-10 pb-8">
        <AccountTabs current="lectures" locale={locale} />

        <h1 className="font-cinzel text-2xl sm:text-3xl text-[var(--color-text-primary)] mb-2">
          {locale === "fr" ? "Mes cartes natales" : "My natal charts"}
        </h1>
        <p className="text-sm text-[var(--color-text-secondary)] mb-2">
          {isPremium
            ? locale === "fr" ? `${charts.length}/${CARTES_PREMIUM} cartes. Rouvre une carte ou re-télécharge son PDF à tout moment.` : `${charts.length}/${CARTES_PREMIUM} charts. Reopen a chart or re-download its PDF anytime.`
            : locale === "fr" ? `${charts.length}/${CARTES_GRATUIT} cartes natales (compte gratuit). Premium en garde jusqu'à ${CARTES_PREMIUM}.` : `${charts.length}/${CARTES_GRATUIT} natal charts (free tier). Premium keeps up to ${CARTES_PREMIUM}.`}
        </p>
        {/* Chaque carte est figée avec son interprétation d'origine. */}
        <p className="text-xs text-[var(--color-text-muted)] italic mb-6 leading-relaxed">
          {locale === "fr"
            ? "Chaque carte conserve l'interprétation telle qu'elle a été générée — selon tes paramètres de lecture (voix, ton) et le contexte du moment. Clique pour la rouvrir à l'identique."
            : "Each chart keeps the interpretation as it was generated — shaped by your reading preferences (voice, tone) and the context at the time. Click to reopen it exactly as it was."}
        </p>

        {toast && (
          <div
            className={`mb-4 p-3 rounded-lg text-xs border ${
              toast.kind === "ok"
                ? "bg-[var(--color-accent-lavender)]/10 border-[var(--color-accent-lavender)]/30 text-[var(--color-accent-lavender)]"
                : "bg-[var(--color-accent-rose)]/10 border-[var(--color-accent-rose)]/30 text-[var(--color-accent-rose)]"
            }`}
          >
            {toast.msg}
          </div>
        )}

        {limitReached && (
          <div className="mb-6 p-4 rounded-xl border border-[var(--color-accent-rose)]/30 bg-[var(--color-accent-rose)]/5">
            <p className="text-sm text-[var(--color-text-primary)] mb-2">
              <span className="text-[var(--color-accent-rose)]">✦</span>{" "}
              {locale === "fr" ? "Limite gratuite atteinte" : "Free limit reached"}
            </p>
            <p className="text-xs text-[var(--color-text-secondary)] mb-3">
              {locale === "fr"
                ? `Passe Premium pour garder jusqu'à ${CARTES_PREMIUM} cartes natales, débloquer la synastrie et les transits quotidiens.`
                : `Go Premium to keep up to ${CARTES_PREMIUM} natal charts, plus synastry and daily transits.`}
            </p>
            <a href="/premium" className="inline-block btn-primary px-4 py-2 rounded-lg text-xs">
              {locale === "fr" ? "Passer Premium — 9,99 $" : "Go Premium — $9.99"}
            </a>
          </div>
        )}

        {chartsLoading ? (
          <div className="glass p-8 text-center text-xs text-[var(--color-text-secondary)]">
            {locale === "fr" ? "Chargement…" : "Loading…"}
          </div>
        ) : loadFailed ? (
          // A failed load must not look like "no charts yet" (QA 2026-11).
          <div role="alert" className="glass p-8 text-center text-sm text-[var(--color-text-secondary)]">
            {locale === "fr"
              ? "Tes cartes n'ont pas pu être chargées. Elles sont en sécurité : c'est la connexion qui a flanché."
              : "Your charts couldn't be loaded. They're safe: the connection failed."}{" "}
            <button type="button" onClick={() => fetchCharts()} className="underline underline-offset-4 hover:text-[var(--color-text-primary)]">
              {locale === "fr" ? "Réessayer" : "Try again"}
            </button>
          </div>
        ) : charts.length === 0 ? (
          <div className="glass p-8 text-center">
            <p className="text-sm text-[var(--color-text-secondary)] italic mb-4">
              {locale === "fr"
                ? "Aucune carte natale encore. Calcule ta première carte et reçois-la par email."
                : "No natal charts yet. Calculate your first chart and get it by email."}
            </p>
            <a href="/carte-natale" className="btn-primary px-5 py-2.5 rounded-lg text-xs inline-block">
              {locale === "fr" ? "Calculer ma carte natale" : "Calculate my natal chart"}
            </a>
          </div>
        ) : (
          <div className="space-y-3">
            {charts.map((chart) => {
              const date = new Date(chart.created_at).toLocaleDateString(
                locale === "fr" ? "fr-CA" : "en-CA",
                { year: "numeric", month: "short", day: "numeric" }
              );
              const hasPdf = !!chart.pdf_url;
              // Re-open + regenerate links built by the shared, defensive
              // helper (fills missing legacy fields, transliterates non-Latin-1
              // chars that used to make btoa throw). null only if the birth
              // data itself is unusable.
              const links = chartLinksFromFormData(chart.form_data);
              const openUrl = links?.open ?? null;
              const pdfUrl = links?.pdf ?? null;
              return (
                <div key={chart.id} className="glass p-4 flex items-center justify-between gap-4 transition hover:border-[var(--color-accent-lavender)]/30">
                  {/* Make the whole text block a link — opens the chart again */}
                  {openUrl ? (
                    <a
                      href={openUrl}
                      className="min-w-0 flex-1 group focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--color-accent-lavender)] rounded-lg -m-1 p-1"
                      aria-label={locale === "fr" ? `Ouvrir ${chart.label}` : `Open ${chart.label}`}
                    >
                      <p className="text-sm text-[var(--color-text-primary)] truncate group-hover:text-[var(--color-accent-lavender)] transition">{chart.label}</p>
                      <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">
                        {date}
                        {chart.email_sent_at && (
                          <> · <span className="text-[var(--color-accent-lavender)]">{locale === "fr" ? "Envoyé par email" : "Emailed"}</span></>
                        )}
                        {!hasPdf && (
                          <> · <span className="opacity-60 italic">{locale === "fr" ? "Cliquer pour ouvrir" : "Click to open"}</span></>
                        )}
                      </p>
                    </a>
                  ) : (
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-[var(--color-text-primary)] truncate">{chart.label}</p>
                      <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">{date}</p>
                    </div>
                  )}
                  <div className="flex items-center gap-2 shrink-0">
                    {hasPdf ? (
                      <>
                        <button
                          onClick={() => handleDownload(chart)}
                          disabled={busyId === chart.id}
                          aria-label={locale === "fr" ? "Télécharger le PDF" : "Download PDF"}
                          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs rounded-lg border border-[var(--color-glass-border)] bg-white/5 hover:bg-white/10 hover:border-[var(--color-accent-lavender)]/30 text-[var(--color-text-primary)] disabled:opacity-50"
                        >
                          <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" />
                          </svg>
                          <span className="hidden sm:inline">{locale === "fr" ? "PDF" : "PDF"}</span>
                        </button>
                        {/* Régénérer : rouvre la carte et saute au bouton PDF —
                            utile pour profiter des dernières évolutions du
                            document (interprétations, phase de Lune…). */}
                        {pdfUrl && (
                          <a
                            href={pdfUrl}
                            title={locale === "fr" ? "Régénérer le PDF (contenu à jour)" : "Regenerate the PDF (fresh content)"}
                            aria-label={locale === "fr" ? "Régénérer le PDF" : "Regenerate the PDF"}
                            className="inline-flex items-center p-2 text-xs rounded-lg border border-[var(--color-glass-border)] text-[var(--color-text-secondary)] hover:text-[var(--color-accent-lavender)] hover:border-[var(--color-accent-lavender)]/40"
                          >
                            <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24" aria-hidden="true">
                              <path d="M21 12a9 9 0 11-2.64-6.36M21 3v6h-6" />
                            </svg>
                          </a>
                        )}
                      </>
                    ) : pdfUrl ? (
                      // No PDF yet → land on the chart with #pdf hash so the
                      // page auto-scrolls straight to the "Obtenir mon PDF"
                      // button. Saves the user from scrolling 5 sections.
                      <a
                        href={pdfUrl}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs rounded-lg border border-[var(--color-accent-rose)]/30 bg-[var(--color-accent-rose)]/10 hover:bg-[var(--color-accent-rose)]/20 text-[var(--color-accent-rose)]"
                        aria-label={locale === "fr" ? "Ouvrir et générer le PDF" : "Open and generate the PDF"}
                      >
                        <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                          <polyline points="14 2 14 8 20 8" />
                        </svg>
                        <span className="hidden sm:inline">{locale === "fr" ? "Générer PDF" : "Generate PDF"}</span>
                      </a>
                    ) : null}
                    <button
                      onClick={() => handleDelete(chart)}
                      disabled={busyId === chart.id}
                      aria-label={locale === "fr" ? "Supprimer" : "Delete"}
                      className="p-2 text-xs rounded-lg border border-[var(--color-glass-border)] text-[var(--color-text-secondary)] hover:text-[var(--color-accent-rose)] hover:border-[var(--color-accent-rose)]/40 disabled:opacity-50"
                    >
                      <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24" aria-hidden="true">
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6l-2 14a2 2 0 01-2 2H9a2 2 0 01-2-2L5 6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                      </svg>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      <SiteFooter />
    </main>
  );
}

