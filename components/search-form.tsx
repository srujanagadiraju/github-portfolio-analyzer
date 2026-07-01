"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { ArrowRight, Loader2, Search } from "lucide-react"

import { Button } from "@/components/ui/button"
import { GithubMark } from "@/components/icons"
import { cn } from "@/lib/utils"

export function SearchForm({
  size = "lg",
  autoFocus = false,
}: {
  size?: "lg" | "sm"
  autoFocus?: boolean
}) {
  const router = useRouter()
  const [value, setValue] = useState("")
  const [pending, setPending] = useState(false)

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const username = value.trim().replace(/^@/, "").replace(/\/$/, "")
    if (!username) return
    // support pasting a full profile URL
    const fromUrl = username.match(/github\.com\/([^/?#]+)/i)
    const target = fromUrl ? fromUrl[1] : username
    setPending(true)
    router.push(`/${encodeURIComponent(target)}`)
  }

  return (
    <form
      onSubmit={submit}
      className={cn(
        "group flex w-full items-center gap-2 rounded-xl border border-border bg-card p-2 ring-1 ring-transparent transition-colors focus-within:border-primary/60 focus-within:ring-primary/20",
        size === "lg" ? "shadow-lg shadow-black/20" : "",
      )}
    >
      <div className="flex flex-1 items-center gap-2 pl-2">
        <GithubMark
          className={cn(
            "shrink-0 text-muted-foreground",
            size === "lg" ? "size-5" : "size-4",
          )}
        />
        <input
          // eslint-disable-next-line jsx-a11y/no-autofocus
          autoFocus={autoFocus}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Enter a GitHub username…"
          aria-label="GitHub username"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          className={cn(
            "w-full bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none",
            size === "lg" ? "h-10 text-base" : "h-8 text-sm",
          )}
        />
      </div>
      <Button
        type="submit"
        size={size === "lg" ? "lg" : "default"}
        disabled={pending || !value.trim()}
        className="gap-1.5"
      >
        {pending ? (
          <Loader2 className="animate-spin" aria-hidden />
        ) : size === "lg" ? (
          <Search aria-hidden />
        ) : null}
        <span>{pending ? "Analyzing" : "Analyze"}</span>
        {!pending && size === "lg" && <ArrowRight aria-hidden />}
      </Button>
    </form>
  )
}
