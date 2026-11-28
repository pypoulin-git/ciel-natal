/**
 * Delete one saved chart, the same way everywhere (header menu, account page,
 * "Mes cartes natales"). Asks first, and only reports success when the API
 * actually deleted it: the three callers used to drop the chart from the list
 * even when the request failed (QA 2026-11), so it "came back" on reload.
 */
export async function deleteSavedChart(opts: {
  userId: string;
  chartId: string;
  getToken: () => Promise<string | null>;
  locale: string;
  confirmed?: boolean;
}): Promise<boolean> {
  const fr = opts.locale !== "en";
  if (!opts.confirmed && !window.confirm(fr ? "Supprimer cette carte natale ? C'est définitif." : "Delete this natal chart? This can't be undone.")) {
    return false;
  }
  try {
    const token = await opts.getToken();
    const res = await fetch("/api/charts", {
      method: "DELETE",
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify({ userId: opts.userId, chartId: opts.chartId }),
    });
    if (res.ok) return true;
  } catch {
    /* network error — reported below */
  }
  window.alert(fr ? "La carte n'a pas pu être supprimée. Réessaie dans un instant." : "The chart couldn't be deleted. Try again in a moment.");
  return false;
}
