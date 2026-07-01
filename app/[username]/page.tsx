import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  Activity,
  GitFork,
  Star,
  Timer,
  TrendingUp,
  Users,
} from "lucide-react"

import { analyzeUser, GitHubError, type GitHubRepo } from "@/lib/github"
import { compactNumber } from "@/lib/format"
import { SearchForm } from "@/components/search-form"
import { GithubMark } from "@/components/icons"
import { ProfileHeader } from "@/components/profile-header"
import { ScoreGauge } from "@/components/score-gauge"
import { ScoreBreakdownList } from "@/components/score-breakdown"
import { LanguageBar } from "@/components/language-bar"
import { InsightsList } from "@/components/insights-list"
import { RecommendationsList } from "@/components/recommendations-list"
import { RepoCard } from "@/components/repo-card"
import { StatCard } from "@/components/stat-card"
import { RateLimitState } from "@/components/error-states"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>
}): Promise<Metadata> {
  const { username } = await params
  const name = decodeURIComponent(username)
  return {
    title: `${name} — GitHub Portfolio Analysis`,
    description: `Portfolio score, language breakdown, and recommendations for GitHub user ${name}.`,
  }
}

export default async function AnalyzePage({
  params,
}: {
  params: Promise<{ username: string }>
}) {
  const { username } = await params
  const name = decodeURIComponent(username)

  let data
  try {
    data = await analyzeUser(name)
  } catch (err) {
    if (err instanceof GitHubError) {
      if (err.status === 404 || err.status === 400) notFound()
      return (
        <Shell>
          <RateLimitState message={err.message} />
        </Shell>
      )
    }
    throw err
  }

  const { user, stats, languages, breakdown, score, grade } = data

  return (
    <Shell>
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8">
        {/* Profile */}
        <section className="rounded-2xl border border-border bg-card p-6">
          <ProfileHeader user={user} accountAgeYears={stats.accountAgeYears} />
        </section>

        {/* Score + stats */}
        <div className="grid gap-6 lg:grid-cols-3">
          <section className="flex flex-col items-center gap-6 rounded-2xl border border-border bg-card p-6">
            <div className="flex flex-col items-center">
              <h2 className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
                Portfolio Score
              </h2>
              <div className="mt-4">
                <ScoreGauge score={score} grade={grade} />
              </div>
            </div>
            <div className="w-full">
              <ScoreBreakdownList items={breakdown} />
            </div>
          </section>

          <div className="flex flex-col gap-6 lg:col-span-2">
            <section className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              <StatCard
                icon={Star}
                label="Total Stars"
                value={compactNumber(stats.totalStars)}
                hint={`${stats.avgStarsPerRepo} avg / repo`}
              />
              <StatCard
                icon={Users}
                label="Followers"
                value={compactNumber(stats.followers)}
                hint={`${compactNumber(stats.following)} following`}
              />
              <StatCard
                icon={GithubMark}
                label="Repositories"
                value={compactNumber(stats.originalRepos)}
                hint={`${stats.forkedRepos} forks`}
              />
              <StatCard
                icon={GitFork}
                label="Total Forks"
                value={compactNumber(stats.totalForks)}
                hint="on original repos"
              />
              <StatCard
                icon={Activity}
                label="Active Repos"
                value={String(stats.recentlyActiveRepos)}
                hint="updated last 12 mo"
              />
              <StatCard
                icon={Timer}
                label="On GitHub"
                value={`${stats.accountAgeYears}y`}
                hint={`since ${new Date(user.created_at).getFullYear()}`}
              />
            </section>

            <section className="rounded-2xl border border-border bg-card p-6">
              <div className="flex items-center gap-2">
                <TrendingUp className="size-4 text-primary" aria-hidden />
                <h2 className="font-medium">Language Breakdown</h2>
              </div>
              <div className="mt-5">
                <LanguageBar languages={languages} />
              </div>
            </section>
          </div>
        </div>

        {/* Insights + recommendations */}
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-border bg-card p-6">
            <h2 className="font-medium">Insights</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              What stands out about this portfolio.
            </p>
            <div className="mt-5">
              <InsightsList insights={data.insights} />
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-card p-6">
            <h2 className="font-medium">Recommendations</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Prioritized ways to strengthen the portfolio.
            </p>
            <div className="mt-5">
              <RecommendationsList recommendations={data.recommendations} />
            </div>
          </section>
        </div>

        {/* Repositories */}
        <RepoSection title="Top Repositories" repos={data.topRepos} />
        <RepoSection title="Recently Active" repos={data.recentRepos} />
      </div>
    </Shell>
  )
}

function RepoSection({
  title,
  repos,
}: {
  title: string
  repos: GitHubRepo[]
}) {
  if (repos.length === 0) return null
  return (
    <section>
      <h2 className="mb-4 font-medium">{title}</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {repos.map((repo) => (
          <RepoCard key={repo.id} repo={repo} />
        ))}
      </div>
    </section>
  )
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2 font-medium"
          >
            <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <GithubMark className="size-4" />
            </span>
            <span className="hidden tracking-tight sm:inline">
              Portfolio Analyzer
            </span>
          </Link>
          <div className="ml-auto w-full max-w-xs">
            <SearchForm size="sm" />
          </div>
        </div>
      </header>
      <main className="flex-1">{children}</main>
    </div>
  )
}
