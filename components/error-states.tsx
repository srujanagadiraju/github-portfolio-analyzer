import { Clock } from "lucide-react"

import { SearchForm } from "@/components/search-form"

export function RateLimitState({ message }: { message: string }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center">
      <div className="flex size-12 items-center justify-center rounded-xl bg-chart-3/10 text-chart-3">
        <Clock className="size-6" aria-hidden />
      </div>
      <h1 className="mt-5 text-xl font-semibold">Couldn&apos;t complete the analysis</h1>
      <p className="mt-2 text-pretty leading-relaxed text-muted-foreground">
        {message}
      </p>
      <div className="mt-6 w-full">
        <SearchForm size="sm" />
      </div>
    </div>
  )
}
