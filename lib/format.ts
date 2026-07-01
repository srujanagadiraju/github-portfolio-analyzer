export function compactNumber(n: number): string {
  return new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(n)
}

export function relativeTime(iso: string): string {
  const then = new Date(iso).getTime()
  const diff = Date.now() - then
  const day = 1000 * 60 * 60 * 24

  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" })
  if (diff < day) return "today"
  const days = Math.round(diff / day)
  if (days < 30) return rtf.format(-days, "day")
  const months = Math.round(days / 30)
  if (months < 12) return rtf.format(-months, "month")
  const years = Math.round(days / 365)
  return rtf.format(-years, "year")
}

export function scoreColor(score: number): string {
  if (score >= 75) return "var(--color-chart-1)" // green
  if (score >= 50) return "var(--color-chart-3)" // amber
  return "var(--color-chart-4)" // red
}
