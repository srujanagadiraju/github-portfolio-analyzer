import { GitFork, Star } from "lucide-react"

import type { GitHubRepo } from "@/lib/github"
import { compactNumber, relativeTime } from "@/lib/format"
import { colorForLanguage } from "@/lib/language-color"

export function RepoCard({ repo }: { repo: GitHubRepo }) {
  return (
    <a
      href={repo.html_url}
      target="_blank"
      rel="noreferrer"
      className="group flex h-full flex-col rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/50"
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="truncate font-medium text-foreground group-hover:text-primary">
          {repo.name}
        </h3>
        {repo.archived && (
          <span className="shrink-0 rounded-full border border-border px-2 py-0.5 text-[10px] uppercase tracking-wide text-muted-foreground">
            Archived
          </span>
        )}
      </div>

      <p className="mt-1.5 line-clamp-2 flex-1 text-sm leading-relaxed text-muted-foreground">
        {repo.description || "No description provided."}
      </p>

      {repo.topics?.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {repo.topics.slice(0, 3).map((t) => (
            <span
              key={t}
              className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary"
            >
              {t}
            </span>
          ))}
        </div>
      )}

      <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
        {repo.language && (
          <span className="flex items-center gap-1.5">
            <span
              className="size-2.5 rounded-full"
              style={{ backgroundColor: colorForLanguage(repo.language) }}
              aria-hidden
            />
            {repo.language}
          </span>
        )}
        <span className="flex items-center gap-1">
          <Star className="size-3.5" aria-hidden />
          {compactNumber(repo.stargazers_count)}
        </span>
        <span className="flex items-center gap-1">
          <GitFork className="size-3.5" aria-hidden />
          {compactNumber(repo.forks_count)}
        </span>
        <span className="ml-auto">Updated {relativeTime(repo.pushed_at)}</span>
      </div>
    </a>
  )
}
