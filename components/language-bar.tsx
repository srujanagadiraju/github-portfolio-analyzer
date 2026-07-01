import type { LanguageStat } from "@/lib/github"

export function LanguageBar({ languages }: { languages: LanguageStat[] }) {
  if (languages.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No primary languages detected across public repositories.
      </p>
    )
  }

  const shown = languages.slice(0, 8)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-muted">
        {languages.map((lang) => (
          <div
            key={lang.name}
            style={{
              width: `${lang.percentage}%`,
              backgroundColor: lang.color,
            }}
            title={`${lang.name} ${lang.percentage.toFixed(1)}%`}
          />
        ))}
      </div>

      <ul className="grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-3">
        {shown.map((lang) => (
          <li key={lang.name} className="flex items-center gap-2 text-sm">
            <span
              className="size-3 shrink-0 rounded-full"
              style={{ backgroundColor: lang.color }}
              aria-hidden
            />
            <span className="truncate font-medium">{lang.name}</span>
            <span className="ml-auto font-mono text-xs tabular-nums text-muted-foreground">
              {lang.percentage.toFixed(1)}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
