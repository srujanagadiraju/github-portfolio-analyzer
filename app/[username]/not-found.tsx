import Link from "next/link"
import { UserX } from "lucide-react"

import { SearchForm } from "@/components/search-form"
import { GithubMark } from "@/components/icons"

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-border">
        <div className="mx-auto flex h-14 max-w-6xl items-center px-4">
          <Link href="/" className="flex items-center gap-2 font-medium">
            <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <GithubMark className="size-4" />
            </span>
            <span className="tracking-tight">Portfolio Analyzer</span>
          </Link>
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center px-4">
        <div className="flex max-w-md flex-col items-center text-center">
          <div className="flex size-12 items-center justify-center rounded-xl bg-muted text-muted-foreground">
            <UserX className="size-6" aria-hidden />
          </div>
          <h1 className="mt-5 text-2xl font-semibold tracking-tight">
            User not found
          </h1>
          <p className="mt-2 text-pretty leading-relaxed text-muted-foreground">
            We couldn&apos;t find a GitHub user with that username. Check the
            spelling or try another one.
          </p>
          <div className="mt-6 w-full">
            <SearchForm size="sm" autoFocus />
          </div>
          <Link
            href="/"
            className="mt-4 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            Back to home
          </Link>
        </div>
      </main>
    </div>
  )
}
