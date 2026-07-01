import "server-only"

import { colorForLanguage } from "@/lib/language-color"

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */

export interface GitHubUser {
  login: string
  name: string | null
  avatar_url: string
  html_url: string
  bio: string | null
  company: string | null
  blog: string | null
  location: string | null
  email: string | null
  twitter_username: string | null
  public_repos: number
  public_gists: number
  followers: number
  following: number
  created_at: string
  updated_at: string
  hireable: boolean | null
}

export interface GitHubRepo {
  id: number
  name: string
  full_name: string
  html_url: string
  description: string | null
  fork: boolean
  archived: boolean
  language: string | null
  stargazers_count: number
  watchers_count: number
  forks_count: number
  open_issues_count: number
  topics: string[]
  homepage: string | null
  license: { spdx_id: string | null; name: string } | null
  size: number
  created_at: string
  updated_at: string
  pushed_at: string
}

export interface LanguageStat {
  name: string
  count: number
  percentage: number
  color: string
}

export interface ScoreBreakdown {
  key: string
  label: string
  score: number // 0 - 100
  weight: number
  detail: string
}

export interface Insight {
  type: "positive" | "warning" | "neutral"
  title: string
  description: string
}

export interface Recommendation {
  priority: "high" | "medium" | "low"
  title: string
  description: string
}

export interface AnalysisResult {
  user: GitHubUser
  stats: {
    totalStars: number
    totalForks: number
    totalWatchers: number
    totalRepos: number
    originalRepos: number
    forkedRepos: number
    archivedRepos: number
    accountAgeYears: number
    followers: number
    following: number
    reposWithDescription: number
    reposWithTopics: number
    reposWithHomepage: number
    reposWithLicense: number
    recentlyActiveRepos: number
    avgStarsPerRepo: number
  }
  languages: LanguageStat[]
  topRepos: GitHubRepo[]
  recentRepos: GitHubRepo[]
  score: number
  grade: string
  breakdown: ScoreBreakdown[]
  insights: Insight[]
  recommendations: Recommendation[]
}

export class GitHubError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
    this.name = "GitHubError"
  }
}

/* -------------------------------------------------------------------------- */
/*  Fetch helpers                                                             */
/* -------------------------------------------------------------------------- */

const GITHUB_API = "https://api.github.com"

function headers(): HeadersInit {
  const h: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "github-portfolio-analyzer",
  }
  if (process.env.GITHUB_TOKEN) {
    h.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`
  }
  return h
}

async function ghFetch<T>(path: string): Promise<T> {
  const res = await fetch(`${GITHUB_API}${path}`, {
    headers: headers(),
    next: { revalidate: 60 * 30 }, // cache 30 min
  })

  if (res.status === 404) {
    throw new GitHubError("User not found", 404)
  }
  if (res.status === 403 || res.status === 429) {
    throw new GitHubError(
      "GitHub API rate limit reached. Please try again in a little while.",
      429,
    )
  }
  if (!res.ok) {
    throw new GitHubError(`GitHub request failed (${res.status})`, res.status)
  }
  return (await res.json()) as T
}

/* -------------------------------------------------------------------------- */
/*  Analysis                                                                  */
/* -------------------------------------------------------------------------- */

function clamp(n: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, n))
}

function gradeFor(score: number): string {
  if (score >= 90) return "A+"
  if (score >= 82) return "A"
  if (score >= 74) return "B+"
  if (score >= 66) return "B"
  if (score >= 58) return "C+"
  if (score >= 50) return "C"
  if (score >= 40) return "D"
  return "F"
}

export async function analyzeUser(username: string): Promise<AnalysisResult> {
  const clean = username.trim().replace(/^@/, "")
  if (!/^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/.test(clean)) {
    throw new GitHubError("That doesn't look like a valid GitHub username.", 400)
  }

  const user = await ghFetch<GitHubUser>(`/users/${clean}`)
  const repos = await ghFetch<GitHubRepo[]>(
    `/users/${clean}/repos?per_page=100&sort=pushed`,
  )

  const originalRepos = repos.filter((r) => !r.fork)
  const forkedRepos = repos.filter((r) => r.fork)
  const archivedRepos = repos.filter((r) => r.archived)

  const totalStars = originalRepos.reduce((s, r) => s + r.stargazers_count, 0)
  const totalForks = originalRepos.reduce((s, r) => s + r.forks_count, 0)
  const totalWatchers = originalRepos.reduce((s, r) => s + r.watchers_count, 0)

  const now = Date.now()
  const oneYearAgo = now - 1000 * 60 * 60 * 24 * 365
  const recentlyActiveRepos = originalRepos.filter(
    (r) => new Date(r.pushed_at).getTime() > oneYearAgo,
  ).length

  const reposWithDescription = originalRepos.filter(
    (r) => r.description && r.description.trim().length > 0,
  ).length
  const reposWithTopics = originalRepos.filter(
    (r) => r.topics && r.topics.length > 0,
  ).length
  const reposWithHomepage = originalRepos.filter(
    (r) => r.homepage && r.homepage.trim().length > 0,
  ).length
  const reposWithLicense = originalRepos.filter(
    (r) => r.license && r.license.spdx_id && r.license.spdx_id !== "NOASSERTION",
  ).length

  const accountAgeYears =
    (now - new Date(user.created_at).getTime()) /
    (1000 * 60 * 60 * 24 * 365)

  // Language breakdown (by primary language of non-fork repos)
  const langCounts = new Map<string, number>()
  for (const r of originalRepos) {
    if (r.language) {
      langCounts.set(r.language, (langCounts.get(r.language) ?? 0) + 1)
    }
  }
  const totalLangCount = Array.from(langCounts.values()).reduce(
    (s, n) => s + n,
    0,
  )
  const languages: LanguageStat[] = Array.from(langCounts.entries())
    .map(([name, count]) => ({
      name,
      count,
      percentage: totalLangCount ? (count / totalLangCount) * 100 : 0,
      color: colorForLanguage(name),
    }))
    .sort((a, b) => b.count - a.count)

  const topRepos = [...originalRepos]
    .sort((a, b) => b.stargazers_count - a.stargazers_count)
    .slice(0, 6)

  const recentRepos = [...originalRepos]
    .sort(
      (a, b) =>
        new Date(b.pushed_at).getTime() - new Date(a.pushed_at).getTime(),
    )
    .slice(0, 6)

  const originalCount = originalRepos.length || 1
  const avgStarsPerRepo = totalStars / originalCount

  /* ----------------------------- Sub-scores ----------------------------- */

  // Popularity: based on total stars (log scale) + best repo
  const bestRepoStars = topRepos[0]?.stargazers_count ?? 0
  const popularity = clamp(
    Math.log10(totalStars + 1) * 26 + Math.log10(bestRepoStars + 1) * 12,
  )

  // Activity: recent pushes ratio + account maturity
  const activityRatio = recentlyActiveRepos / originalCount
  const activity = clamp(
    activityRatio * 70 + Math.min(accountAgeYears, 6) * 5,
  )

  // Documentation: descriptions, topics, homepages, licenses
  const documentation = clamp(
    (reposWithDescription / originalCount) * 45 +
      (reposWithTopics / originalCount) * 25 +
      (reposWithHomepage / originalCount) * 15 +
      (reposWithLicense / originalCount) * 15,
  )

  // Diversity: number of distinct languages
  const diversity = clamp(languages.length * 14)

  // Community: followers + profile completeness
  const profileFields = [
    user.bio,
    user.blog,
    user.location,
    user.company,
    user.twitter_username,
    user.name,
  ].filter(Boolean).length
  const community = clamp(
    Math.log10(user.followers + 1) * 26 + profileFields * 5,
  )

  // Output: volume of original, non-archived work
  const output = clamp(
    Math.log10(originalCount + 1) * 34 +
      (1 - archivedRepos.length / (repos.length || 1)) * 20,
  )

  const breakdown: ScoreBreakdown[] = [
    {
      key: "popularity",
      label: "Popularity",
      score: Math.round(popularity),
      weight: 0.22,
      detail: `${totalStars.toLocaleString()} total stars across original repos`,
    },
    {
      key: "activity",
      label: "Activity",
      score: Math.round(activity),
      weight: 0.2,
      detail: `${recentlyActiveRepos} of ${originalCount} repos active in the last year`,
    },
    {
      key: "documentation",
      label: "Documentation",
      score: Math.round(documentation),
      weight: 0.2,
      detail: `${reposWithDescription} described, ${reposWithLicense} licensed`,
    },
    {
      key: "diversity",
      label: "Language Diversity",
      score: Math.round(diversity),
      weight: 0.13,
      detail: `${languages.length} languages used`,
    },
    {
      key: "community",
      label: "Community",
      score: Math.round(community),
      weight: 0.13,
      detail: `${user.followers.toLocaleString()} followers`,
    },
    {
      key: "output",
      label: "Output",
      score: Math.round(output),
      weight: 0.12,
      detail: `${originalCount} original public repositories`,
    },
  ]

  const score = Math.round(
    breakdown.reduce((s, b) => s + b.score * b.weight, 0),
  )
  const grade = gradeFor(score)

  const insights = buildInsights({
    user,
    totalStars,
    bestRepoStars,
    languages,
    recentlyActiveRepos,
    originalCount,
    reposWithDescription,
    reposWithLicense,
    archivedCount: archivedRepos.length,
    accountAgeYears,
  })

  const recommendations = buildRecommendations({
    user,
    languages,
    reposWithDescription,
    reposWithTopics,
    reposWithHomepage,
    reposWithLicense,
    originalCount,
    recentlyActiveRepos,
  })

  return {
    user,
    stats: {
      totalStars,
      totalForks,
      totalWatchers,
      totalRepos: repos.length,
      originalRepos: originalRepos.length,
      forkedRepos: forkedRepos.length,
      archivedRepos: archivedRepos.length,
      accountAgeYears: Math.round(accountAgeYears * 10) / 10,
      followers: user.followers,
      following: user.following,
      reposWithDescription,
      reposWithTopics,
      reposWithHomepage,
      reposWithLicense,
      recentlyActiveRepos,
      avgStarsPerRepo: Math.round(avgStarsPerRepo * 10) / 10,
    },
    languages,
    topRepos,
    recentRepos,
    score,
    grade,
    breakdown,
    insights,
    recommendations,
  }
}

/* -------------------------------------------------------------------------- */
/*  Insight & recommendation builders                                         */
/* -------------------------------------------------------------------------- */

function buildInsights(d: {
  user: GitHubUser
  totalStars: number
  bestRepoStars: number
  languages: LanguageStat[]
  recentlyActiveRepos: number
  originalCount: number
  reposWithDescription: number
  reposWithLicense: number
  archivedCount: number
  accountAgeYears: number
}): Insight[] {
  const out: Insight[] = []

  if (d.totalStars >= 100) {
    out.push({
      type: "positive",
      title: "Strong community traction",
      description: `Projects have earned ${d.totalStars.toLocaleString()} stars, signalling real-world impact.`,
    })
  } else if (d.totalStars < 10) {
    out.push({
      type: "warning",
      title: "Low visibility so far",
      description:
        "Few stars across projects. Sharing work and writing clear READMEs can help discovery.",
    })
  }

  if (d.languages.length >= 5) {
    out.push({
      type: "positive",
      title: "Versatile skill set",
      description: `Comfortable across ${d.languages.length} languages, led by ${d.languages[0]?.name}.`,
    })
  } else if (d.languages.length <= 1) {
    out.push({
      type: "neutral",
      title: "Focused specialization",
      description: d.languages[0]
        ? `Nearly all work is in ${d.languages[0].name}. Deep focus can be a strength.`
        : "No primary language detected across public repos yet.",
    })
  }

  const activeRatio = d.recentlyActiveRepos / (d.originalCount || 1)
  if (activeRatio >= 0.4) {
    out.push({
      type: "positive",
      title: "Actively maintained",
      description: `${d.recentlyActiveRepos} repositories were updated in the last year.`,
    })
  } else {
    out.push({
      type: "warning",
      title: "Aging repositories",
      description:
        "Most repositories haven't been touched recently. Recent commits signal an active developer.",
    })
  }

  if (d.originalCount > 0 && d.reposWithDescription / d.originalCount < 0.5) {
    out.push({
      type: "warning",
      title: "Missing descriptions",
      description:
        "Over half of repositories have no description, making the portfolio harder to scan.",
    })
  }

  if (d.accountAgeYears >= 5) {
    out.push({
      type: "positive",
      title: "Established presence",
      description: `On GitHub for ${Math.floor(d.accountAgeYears)}+ years with a consistent track record.`,
    })
  }

  return out.slice(0, 6)
}

function buildRecommendations(d: {
  user: GitHubUser
  languages: LanguageStat[]
  reposWithDescription: number
  reposWithTopics: number
  reposWithHomepage: number
  reposWithLicense: number
  originalCount: number
  recentlyActiveRepos: number
}): Recommendation[] {
  const out: Recommendation[] = []
  const count = d.originalCount || 1

  if (d.reposWithDescription / count < 0.7) {
    out.push({
      priority: "high",
      title: "Add descriptions to your repositories",
      description:
        "A one-line description on every repo dramatically improves how your work reads to visitors and recruiters.",
    })
  }
  if (d.reposWithLicense / count < 0.5) {
    out.push({
      priority: "medium",
      title: "Add licenses to open-source projects",
      description:
        "A LICENSE file clarifies how others can use your code and signals professionalism.",
    })
  }
  if (d.reposWithTopics / count < 0.4) {
    out.push({
      priority: "medium",
      title: "Tag repositories with topics",
      description:
        "Topics make your projects discoverable and group related work into a coherent story.",
    })
  }
  if (d.reposWithHomepage / count < 0.25) {
    out.push({
      priority: "low",
      title: "Link live demos",
      description:
        "Adding a homepage URL to deployable projects lets people experience your work instantly.",
    })
  }
  if (!d.user.bio) {
    out.push({
      priority: "high",
      title: "Write a profile bio",
      description:
        "A concise bio tells visitors who you are and what you build in seconds.",
    })
  }
  if (d.recentlyActiveRepos < 3) {
    out.push({
      priority: "high",
      title: "Ship consistently",
      description:
        "Regular commits and new projects keep your contribution graph green and your profile alive.",
    })
  }
  if (d.languages.length < 3) {
    out.push({
      priority: "low",
      title: "Show breadth of skills",
      description:
        "A couple of projects in complementary languages or tools broadens your demonstrated range.",
    })
  }

  const order = { high: 0, medium: 1, low: 2 } as const
  return out.sort((a, b) => order[a.priority] - order[b.priority]).slice(0, 6)
}
