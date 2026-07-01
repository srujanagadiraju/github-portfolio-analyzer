import { CheckCircle2, Info, TriangleAlert } from "lucide-react"

import type { Insight } from "@/lib/github"
import { cn } from "@/lib/utils"

const CONFIG = {
  positive: {
    icon: CheckCircle2,
    className: "text-primary",
    ring: "ring-primary/20 bg-primary/5",
  },
  warning: {
    icon: TriangleAlert,
    className: "text-chart-3",
    ring: "ring-chart-3/20 bg-chart-3/5",
  },
  neutral: {
    icon: Info,
    className: "text-muted-foreground",
    ring: "ring-border bg-muted/40",
  },
} as const

export function InsightsList({ insights }: { insights: Insight[] }) {
  if (insights.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Not enough public data to generate insights.
      </p>
    )
  }

  return (
    <ul className="flex flex-col gap-3">
      {insights.map((insight, i) => {
        const cfg = CONFIG[insight.type]
        return (
          <li
            key={i}
            className={cn("flex gap-3 rounded-lg p-3 ring-1", cfg.ring)}
          >
            <cfg.icon
              className={cn("mt-0.5 size-4 shrink-0", cfg.className)}
              aria-hidden
            />
            <div>
              <p className="text-sm font-medium">{insight.title}</p>
              <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">
                {insight.description}
              </p>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
