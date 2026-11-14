// "2026-10-03", "2026-11-29" -> "Oct 3, 2026 – Nov 29, 2026".
export function dateRange(starts: string | null, ends: string | null) {
  const fmt = (d: string) =>
    new Date(`${d}T12:00:00`).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  if (starts && ends && starts !== ends) return `${fmt(starts)} – ${fmt(ends)}`;
  if (starts) return fmt(starts);
  return null;
}
