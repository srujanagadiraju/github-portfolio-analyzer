import { scoreColor } from "@/lib/format"

export function ScoreGauge({
  score,
  grade,
}: {
  score: number
  grade: string
}) {
  const size = 176
  const stroke = 12
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const dash = (score / 100) * circumference
  const color = scoreColor(score)

  return (
    <div
      className="relative flex items-center justify-center"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`Portfolio score ${score} out of 100, grade ${grade}`}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--color-muted)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circumference}`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className="font-heading text-5xl font-semibold tabular-nums"
          style={{ color }}
        >
          {score}
        </span>
        <span className="text-xs uppercase tracking-widest text-muted-foreground">
          out of 100
        </span>
        <span
          className="mt-1 rounded-md px-2 py-0.5 text-sm font-semibold"
          style={{ color, backgroundColor: "color-mix(in oklab, " + color + " 15%, transparent)" }}
        >
          Grade {grade}
        </span>
      </div>
    </div>
  )
}
