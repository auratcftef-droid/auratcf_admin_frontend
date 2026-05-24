"use client"

import Link from "next/link"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Radio, CalendarClock, Clock } from "lucide-react"
import type { LiveSession } from "@/hooks/dashboard/useLiveSessions"

interface DashboardLiveSessionsPanelProps {
  sessions: LiveSession[]
  sessionsCount: number
  upcomingSessions: LiveSession[]
  pastSessions: LiveSession[]
}

function formatSessionDate(iso: string | undefined) {
  if (!iso) return "—"
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return "—"
  return d.toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" })
}

function SessionRow({ s, action }: { s: LiveSession; action?: React.ReactNode }) {
  const places = (s.maxParticipants ?? 0) - (s.participants ?? 0)
  return (
    <div className="flex items-center justify-between gap-2 rounded-md border border-border bg-muted/20 px-3 py-2">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-foreground truncate">{s.title}</p>
        <p className="text-xs text-muted-foreground">
          {s.participants ?? 0} inscrits &middot; {(s.maxParticipants ?? 0) > 0 ? `${places > 0 ? places : 0} places dispo` : "—"}
        </p>
      </div>
      {action}
    </div>
  )
}

export function DashboardLiveSessionsPanel({
  sessions,
  sessionsCount,
  upcomingSessions,
  pastSessions,
}: DashboardLiveSessionsPanelProps) {
  return (
    <section className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">Suivi activite</p>
          <h3 className="text-2xl font-bold tracking-tight text-foreground">Sessions live</h3>
        </div>
        <Button asChild variant="outline" size="sm" className="gap-2 border-border bg-transparent">
          <Link href="/live-sessions">Gerer les sessions</Link>
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* PASSEES */}
        <Card className="border border-border shadow-sm">
          <CardHeader className="px-5 pt-5 pb-2 flex flex-row items-center justify-between space-y-0">
            <span className="text-xs font-medium uppercase tracking-widest text-muted-foreground">Passees</span>
            <Clock className="h-4 w-4 text-muted-foreground" aria-hidden />
          </CardHeader>
          <CardContent className="px-5 pb-5 space-y-3">
            <p className="text-4xl font-semibold tabular-nums tracking-tight text-foreground">{pastSessions.length}</p>
            <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
              {pastSessions.length === 0 ? (
                <p className="text-xs text-muted-foreground">Aucune session passee</p>
              ) : (
                pastSessions.map((s) => (
                  <SessionRow
                    key={s.id}
                    s={s}
                    action={
                      <span className="shrink-0 text-xs text-muted-foreground">{formatSessionDate(s.date)}</span>
                    }
                  />
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* EN DIRECT */}
        <Card className="border border-border shadow-sm">
          <CardHeader className="px-5 pt-5 pb-2 flex flex-row items-center justify-between space-y-0">
            <span className="text-xs font-medium uppercase tracking-widest text-muted-foreground">En direct</span>
            <Radio className="h-4 w-4 text-muted-foreground" aria-hidden />
          </CardHeader>
          <CardContent className="px-5 pb-5 space-y-3">
            <p className="text-4xl font-semibold tabular-nums tracking-tight text-foreground">{sessionsCount}</p>
            <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
              {sessions.length === 0 ? (
                <p className="text-xs text-muted-foreground">Aucune session en cours</p>
              ) : (
                sessions.map((s) => (
                  <SessionRow
                    key={s.id}
                    s={s}
                    action={
                      <Button asChild size="sm" variant="outline" className="shrink-0 h-7 text-xs border-border bg-transparent">
                        <Link href="/live-sessions">Rejoindre</Link>
                      </Button>
                    }
                  />
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* A VENIR */}
        <Card className="border border-border shadow-sm">
          <CardHeader className="px-5 pt-5 pb-2 flex flex-row items-center justify-between space-y-0">
            <span className="text-xs font-medium uppercase tracking-widest text-muted-foreground">A venir</span>
            <CalendarClock className="h-4 w-4 text-muted-foreground" aria-hidden />
          </CardHeader>
          <CardContent className="px-5 pb-5 space-y-3">
            <p className="text-4xl font-semibold tabular-nums tracking-tight text-foreground">{upcomingSessions.length}</p>
            <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
              {upcomingSessions.length === 0 ? (
                <p className="text-xs text-muted-foreground">Aucune session planifiee</p>
              ) : (
                upcomingSessions.map((s) => (
                  <SessionRow
                    key={s.id}
                    s={s}
                    action={
                      <span className="shrink-0 text-xs text-muted-foreground">{formatSessionDate(s.date)}</span>
                    }
                  />
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  )
}
