import type { ScoreBreakdown } from "@/lib/github"
import { scoreColor } from "@/lib/format"

export function ScoreBreakdownList({ items }: { items: ScoreBreakdown[] }) {
  return (
    <ul className="flex flex-col gap-5">
      {items.map((item) => (
        <li key={item.key}>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-sm font-medium">{item.label}</span>
            <span className="font-mono text-sm tabular-nums text-muted-foreground">
              {item.score}
              <span className="text-xs">/100</span>
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${item.score}%`,
                backgroundColor: scoreColor(item.score),
              }}
            />
          </div>
          <p className="mt-1.5 text-xs text-muted-foreground">{item.detail}</p>
        </li>
      ))}
    </ul>
  )
}
