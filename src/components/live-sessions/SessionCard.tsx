"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Users, Calendar, Clock, Video, Play, Trash2 } from "lucide-react"
import { useLanguage } from "@/components/shared/providers/language-provider"

interface SessionCardProps {
  session: any
  categoryInfo: any
  onJoin: (session: any) => void
  onStart: (session: any) => void
  onDelete: (id: string) => void
  getSessionStatus: (session: any) => string
  getStatusColor: (status: string) => string
  getLevelDescription: (level: string) => string
}

export default function SessionCard({ 
  session, 
  categoryInfo, 
  onJoin, 
  onStart, 
  onDelete,
  getSessionStatus,
  getStatusColor,
  getLevelDescription
}: SessionCardProps) {
  const { t } = useLanguage()
  const status = getSessionStatus(session)
  const CategoryIcon = categoryInfo.icon
  const statusLabels: Record<string, string> = {
    scheduled: "Programmée",
    live: "En cours",
    expired: "Expirée",
    completed: "Terminée",
    cancelled: "Annulée"
  }

  return (
    <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] min-h-[200px]">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-[hsl(var(--foreground))] text-lg">{session.title}</CardTitle>
            <CardDescription className="text-[hsl(var(--muted-foreground))] mt-1">{session.description}</CardDescription>
          </div>
          <Badge variant="outline" className={getStatusColor(status)}>
            {statusLabels[status] || statusLabels.scheduled}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Badge variant="outline" className={categoryInfo.color}>
              <CategoryIcon className="w-3 h-3 mr-1" />
              {categoryInfo.label}
            </Badge>
            {(session.levels || []).map((level: string) => (
              <Badge key={level} variant="outline" className="text-xs">
                {level} - {getLevelDescription(level)}
              </Badge>
            ))}
          </div>
          <div className="flex items-center space-x-1 text-[hsl(var(--muted-foreground))]">
            <Users className="w-4 h-4" />
            <span className="text-sm">
              {session.currentParticipants}/{session.maxParticipants}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between text-sm text-[hsl(var(--muted-foreground))]">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-1">
              <Calendar className="w-4 h-4" />
              <span>{session.date}</span>
            </div>
            <div className="flex items-center space-x-1">
              <Clock className="w-4 h-4" />
              <span>
                {session.time} ({session.duration}min)
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="text-sm text-[hsl(var(--muted-foreground))]">
            {t("Instructeur:", "Instructor:")} {session.instructor}
          </div>
          <div className="flex items-center space-x-2">
            {status === "live" && (
              <Button
                size="sm"
                className="bg-foreground text-background"
                onClick={() => onJoin(session)}
              >
                <Video className="w-3 h-3 mr-1" />
                {t("Rejoindre", "Join")}
              </Button>
            )}
            {status === "scheduled" && (
              <Button
                size="sm"
                className="bg-foreground text-background"
                onClick={() => onStart(session)}
              >
                <Play className="w-3 h-3 mr-1" />
                {t("Démarrer", "Start")}
              </Button>
            )}
            <Button
              size="sm"
              variant="outline"
              className="border-border bg-transparent"
              onClick={() => onDelete(session.id)}
            >
              <Trash2 className="w-3 h-3" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
