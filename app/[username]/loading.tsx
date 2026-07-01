import { Skeleton } from "@/components/ui/skeleton"
import { GithubMark } from "@/components/icons"

export default function Loading() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4">
          <div className="flex items-center gap-2 font-medium">
            <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <GithubMark className="size-4" />
            </span>
            <span className="hidden tracking-tight sm:inline">
              Portfolio Analyzer
            </span>
          </div>
          <div className="ml-auto w-full max-w-xs">
            <Skeleton className="h-11 w-full rounded-xl" />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <div className="flex flex-col gap-6">
          <div className="flex gap-5 rounded-2xl border border-border bg-card p-6">
            <Skeleton className="size-20 rounded-2xl sm:size-24" />
            <div className="flex-1 space-y-3 py-1">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-4 w-72 max-w-full" />
              <Skeleton className="h-4 w-56 max-w-full" />
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="flex flex-col items-center gap-6 rounded-2xl border border-border bg-card p-6">
              <Skeleton className="size-44 rounded-full" />
              <div className="w-full space-y-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-8 w-full" />
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-6 lg:col-span-2">
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Skeleton key={i} className="h-24 rounded-xl" />
                ))}
              </div>
              <Skeleton className="h-40 rounded-2xl" />
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Skeleton className="h-64 rounded-2xl" />
            <Skeleton className="h-64 rounded-2xl" />
          </div>
        </div>
      </main>
    </div>
  )
}
