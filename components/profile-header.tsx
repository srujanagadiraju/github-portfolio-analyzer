import {
  Building2,
  CalendarDays,
  ExternalLink,
  LinkIcon,
  MapPin,
} from "lucide-react"

import type { GitHubUser } from "@/lib/github"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { XMark } from "@/components/icons"

export function ProfileHeader({
  user,
  accountAgeYears,
}: {
  user: GitHubUser
  accountAgeYears: number
}) {
  const joined = new Date(user.created_at).toLocaleDateString("en", {
    month: "short",
    year: "numeric",
  })

  const meta = [
    user.company && { icon: Building2, label: user.company },
    user.location && { icon: MapPin, label: user.location },
    {
      icon: CalendarDays,
      label: `Joined ${joined} · ${accountAgeYears} yrs`,
    },
  ].filter(Boolean) as { icon: typeof MapPin; label: string }[]

  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
      <Avatar className="size-20 shrink-0 rounded-2xl ring-1 ring-border sm:size-24">
        <AvatarImage src={user.avatar_url} alt={`${user.login} avatar`} />
        <AvatarFallback className="rounded-2xl text-xl">
          {user.login.slice(0, 2).toUpperCase()}
        </AvatarFallback>
      </Avatar>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">
            {user.name || user.login}
          </h1>
          <a
            href={user.html_url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-mono text-sm text-muted-foreground transition-colors hover:text-primary"
          >
            @{user.login}
            <ExternalLink className="size-3.5" aria-hidden />
          </a>
        </div>

        {user.bio && (
          <p className="mt-2 max-w-2xl text-pretty leading-relaxed text-muted-foreground">
            {user.bio}
          </p>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
          {meta.map((m) => (
            <span key={m.label} className="flex items-center gap-1.5">
              <m.icon className="size-3.5" aria-hidden />
              {m.label}
            </span>
          ))}
          {user.blog && (
            <a
              href={normalizeUrl(user.blog)}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 text-primary hover:underline"
            >
              <LinkIcon className="size-3.5" aria-hidden />
              {user.blog.replace(/^https?:\/\//, "")}
            </a>
          )}
          {user.twitter_username && (
            <a
              href={`https://twitter.com/${user.twitter_username}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 hover:text-foreground"
            >
              <XMark className="size-3" />@{user.twitter_username}
            </a>
          )}
        </div>
      </div>
    </div>
  )
}

function normalizeUrl(url: string): string {
  return /^https?:\/\//.test(url) ? url : `https://${url}`
}
