"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Video, CalendarClock, BarChart3 } from "lucide-react"
import { useLanguage } from "@/components/shared/providers/language-provider"

interface OverviewCardsProps {
  liveSessionsList: any[]
  upcomingSessionsList: any[]
  liveSessions: any[]
  getSessionStatus: (session: any) => string
  formatSessionDate: (date: string) => string
}

export default function OverviewCards({
  liveSessionsList,
  upcomingSessionsList,
  liveSessions,
  getSessionStatus,
  formatSessionDate
}: OverviewCardsProps) {
  const { t } = useLanguage()

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <Card className="border shadow-sm">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-muted-foreground">{t("En direct", "Live Now")}</span>
            <Video className="h-4 w-4 text-muted-foreground" />
          </div>
          <p className="text-3xl font-semibold tabular-nums text-foreground">{liveSessionsList.length}</p>
          <div className="mt-3 space-y-1">
            {liveSessionsList.length === 0 ? (
              <p className="text-xs text-muted-foreground">{t("Aucune session en direct", "No live sessions")}</p>
            ) : (
              liveSessionsList.slice(0, 2).map((s: any) => (
                <div key={s.id} className="flex items-center justify-between py-1">
                  <span className="text-sm text-foreground truncate">{s.title}</span>
                  <span className="text-xs text-muted-foreground">{s.participants || 0} {t("participants", "participants")}</span>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      <Card className="border shadow-sm">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-muted-foreground">{t("À venir", "Upcoming")}</span>
            <CalendarClock className="h-4 w-4 text-muted-foreground" />
          </div>
          <p className="text-3xl font-semibold tabular-nums text-foreground">{upcomingSessionsList.length}</p>
          <div className="mt-3 space-y-1">
            {upcomingSessionsList.length === 0 ? (
              <p className="text-xs text-muted-foreground">{t("Aucune session", "No sessions")}</p>
            ) : (
              upcomingSessionsList.slice(0, 2).map((s: any) => (
                <div key={s.id} className="flex items-center justify-between py-1">
                  <span className="text-sm text-foreground truncate">{s.title}</span>
                  <span className="text-xs text-muted-foreground">{formatSessionDate(s.scheduledDate || s.date)}</span>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      <Card className="border shadow-sm">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-muted-foreground">{t("Total", "Total")}</span>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </div>
          <p className="text-3xl font-semibold tabular-nums text-foreground">{liveSessions.length}</p>
          <div className="mt-3 space-y-1">
            <div className="flex justify-between items-center text-xs">
              <span className="text-muted-foreground">{t("En direct", "Live")}</span>
              <span className="tabular-nums">{liveSessionsList.length}</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-muted-foreground">{t("Planifiées", "Scheduled")}</span>
              <span className="tabular-nums">{upcomingSessionsList.length}</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-muted-foreground">{t("Terminées", "Completed")}</span>
              <span className="tabular-nums">
                {liveSessions.filter((s: any) => getSessionStatus(s) === 'completed').length}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
