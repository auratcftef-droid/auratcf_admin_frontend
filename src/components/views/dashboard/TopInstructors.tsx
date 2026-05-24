"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Star } from "lucide-react"
import { getComprehensiveProfilePictureUrl } from "@/lib/utils/profilePicture"

interface TopInstructorsProps {
  instructors: any[]
}

function displayName(i: any): string {
  if (i.name) return i.name
  const n = `${i.firstName || ""} ${i.lastName || ""}`.trim()
  return n || "Instructeur"
}

function initials(i: any): string {
  const n = displayName(i)
  const parts = n.split(/\s+/).filter(Boolean)
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase()
  return n.slice(0, 2).toUpperCase() || "?"
}

const rankColors = [
  "bg-amber-400 text-amber-950",
  "bg-slate-300 text-slate-800",
  "bg-orange-300 text-orange-900",
  "bg-muted text-muted-foreground",
  "bg-muted text-muted-foreground",
]

export function TopInstructors({ instructors }: TopInstructorsProps) {
  const list = (instructors || []).slice(0, 5)
  const pic = (i: any) => getComprehensiveProfilePictureUrl(i.email, i.profilePicture || i.profileImage || undefined)
  const maxHours = Math.max(...list.map((i) => i.hours ?? 0), 1)

  return (
    <Card className="border-border/80">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
          Meilleurs instructeurs
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        {list.length === 0 ? (
          <div className="flex min-h-[140px] flex-col items-center justify-center rounded-lg border border-dashed border-border bg-muted/20 px-4 py-8 text-center">
            <p className="text-sm text-muted-foreground">Aucune donnee sur la periode.</p>
            <p className="mt-1 text-xs text-muted-foreground">Les heures live par instructeur apparaitront ici.</p>
          </div>
        ) : (
          <div className="space-y-1">
            {list.map((instructor, index) => {
              const barPct = Math.round(((instructor.hours ?? 0) / maxHours) * 100)
              return (
                <div
                  key={instructor.id || index}
                  className="group flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-muted/40"
                >
                  <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold tabular-nums ${rankColors[index] ?? rankColors[4]}`}>
                    {index + 1}
                  </span>
                  <Avatar className="h-8 w-8 shrink-0 border border-border">
                    <AvatarImage
                      src={pic(instructor)}
                      alt=""
                      onError={(e) => {
                        if (instructor.email) {
                          const g = `https://www.gravatar.com/avatar/${instructor.email.toLowerCase().trim()}?d=mp&s=64`
                          if (e.currentTarget.src !== g) e.currentTarget.src = g
                        }
                      }}
                    />
                    <AvatarFallback className="text-xs font-semibold">{initials(instructor)}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-medium text-foreground">{displayName(instructor)}</span>
                      <div className="flex shrink-0 items-center gap-1 text-xs font-semibold tabular-nums text-foreground">
                        <Star className="h-3.5 w-3.5 text-amber-400 fill-amber-400" aria-hidden />
                        {instructor.rating ?? "—"}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="h-1 flex-1 rounded-full bg-muted overflow-hidden">
                        <div
                          className="h-full rounded-full bg-primary/70 transition-all"
                          style={{ width: `${barPct}%` }}
                        />
                      </div>
                      <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">
                        {instructor.hours != null ? `${instructor.hours}h` : "—"} · {instructor.sessions ?? 0} sess.
                      </span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
