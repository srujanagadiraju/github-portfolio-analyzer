import { ArrowUpRight } from "lucide-react"

import type { Recommendation } from "@/lib/github"
import { cn } from "@/lib/utils"

const PRIORITY = {
  high: { label: "High", className: "bg-chart-4/15 text-chart-4" },
  medium: { label: "Medium", className: "bg-chart-3/15 text-chart-3" },
  low: { label: "Low", className: "bg-muted text-muted-foreground" },
} as const

export function RecommendationsList({
  recommendations,
}: {
  recommendations: Recommendation[]
}) {
  if (recommendations.length === 0) {
    return (
      <div className="flex items-center gap-2 rounded-lg bg-primary/5 p-4 text-sm text-primary ring-1 ring-primary/20">
        <ArrowUpRight className="size-4" aria-hidden />
        This profile already follows portfolio best practices. Great work.
      </div>
    )
  }

  return (
    <ul className="flex flex-col gap-3">
      {recommendations.map((rec, i) => {
        const p = PRIORITY[rec.priority]
        return (
          <li
            key={i}
            className="flex gap-3 rounded-lg border border-border bg-card p-4"
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
                    p.className,
                  )}
                >
                  {p.label}
                </span>
                <p className="text-sm font-medium">{rec.title}</p>
              </div>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {rec.description}
              </p>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
