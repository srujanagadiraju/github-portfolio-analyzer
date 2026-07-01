import Link from "next/link"
import {
  Activity,
  BarChart3,
  FileText,
  Gauge,
  Lightbulb,
  Sparkles,
  Star,
} from "lucide-react"

import { SearchForm } from "@/components/search-form"
import { GithubMark } from "@/components/icons"

const EXAMPLES = ["torvalds", "gaearon", "sindresorhus", "vercel", "tj"]

const FEATURES = [
  {
    icon: Gauge,
    title: "Portfolio Score",
    description:
      "A single weighted score from 0–100 summarizing the overall strength of any GitHub presence.",
  },
  {
    icon: BarChart3,
    title: "Language Breakdown",
    description:
      "See the exact mix of languages across original repositories, ranked by usage.",
  },
  {
    icon: Star,
    title: "Impact Metrics",
    description:
      "Stars, forks, followers, and top projects aggregated into clear, scannable stats.",
  },
  {
    icon: Activity,
    title: "Activity Analysis",
    description:
      "Understand how actively repositories are maintained and how consistent the output is.",
  },
  {
    icon: Lightbulb,
    title: "Actionable Advice",
    description:
      "Prioritized recommendations to level up documentation, discoverability, and reach.",
  },
  {
    icon: FileText,
    title: "Quality Signals",
    description:
      "Descriptions, licenses, topics, and demos measured to gauge portfolio polish.",
  },
]

export default function Page() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-border">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-[0.35] [background-image:linear-gradient(to_right,var(--color-border)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-border)_1px,transparent_1px)] [background-size:44px_44px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]"
          />
          <div className="relative mx-auto flex max-w-3xl flex-col items-center px-4 py-20 text-center sm:py-28">
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
              <Sparkles className="size-3.5 text-primary" aria-hidden />
              Instant, data-driven portfolio insights
            </span>

            <h1 className="mt-6 text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
              Analyze any GitHub{" "}
              <span className="text-primary">portfolio</span> in seconds
            </h1>

            <p className="mt-5 max-w-xl text-pretty leading-relaxed text-muted-foreground sm:text-lg">
              Enter a username to score their profile, break down their
              languages, surface their best work, and get recommendations to
              make it shine.
            </p>

            <div className="mt-8 w-full max-w-xl">
              <SearchForm size="lg" autoFocus />
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-sm text-muted-foreground">
              <span className="text-xs uppercase tracking-wide">Try</span>
              {EXAMPLES.map((name) => (
                <Link
                  key={name}
                  href={`/${name}`}
                  className="rounded-full border border-border bg-card px-3 py-1 font-mono text-xs text-foreground transition-colors hover:border-primary/60 hover:text-primary"
                >
                  {name}
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:py-24">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
              Everything you need to evaluate a developer
            </h2>
            <p className="mt-3 text-pretty leading-relaxed text-muted-foreground">
              Built on the public GitHub API. No sign-in required — just a
              username.
            </p>
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <div
                key={f.title}
                className="group rounded-xl border border-border bg-card p-6 transition-colors hover:border-primary/40"
              >
                <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <f.icon className="size-5" aria-hidden />
                </div>
                <h3 className="mt-4 font-medium">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {f.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}

function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 font-medium">
          <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <GithubMark className="size-4" />
          </span>
          <span className="tracking-tight">Portfolio Analyzer</span>
        </Link>
        <a
          href="https://github.com"
          target="_blank"
          rel="noreferrer"
          className="text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          Powered by GitHub API
        </a>
      </div>
    </header>
  )
}

function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-8 text-sm text-muted-foreground sm:flex-row">
        <p>GitHub Portfolio Analyzer</p>
        <p>Data from the public GitHub REST API · Not affiliated with GitHub</p>
      </div>
    </footer>
  )
}
