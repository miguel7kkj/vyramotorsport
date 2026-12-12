/** Compact elapsed dates, with full weeks rather than seven-day counts. */
export function relativeDate(iso: string, lang: string, now = Date.now()) {
  const timestamp = new Date(iso).getTime();
  if (!Number.isFinite(timestamp)) return "—";
  const seconds = Math.max(1, Math.floor((now - timestamp) / 1000));
  const english = lang.startsWith("en");
  const spanish = lang.startsWith("es");
  if (seconds < 60) return `${seconds}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}min`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h`;
  const days = Math.floor(seconds / 86400);
  if (days < 7) return `${days}d`;
  if (days < 30) return `${Math.floor(days / 7)} ${english ? "w" : "sem"}`;
  if (days < 365) return `${Math.floor(days / 30)} ${english ? "mo" : spanish ? "mes" : "mês"}`;
  return `${Math.floor(days / 365)} ${english ? "y" : spanish ? "año" : "ano"}`;
}