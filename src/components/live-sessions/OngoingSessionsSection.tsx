"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Users,
  Clock,
  Video,
  MoreHorizontal,
  StopCircle,
  Trash2,
  Eye,
  Radio,
  BookOpen,
} from "lucide-react"
import { useLanguage } from "@/components/shared/providers/language-provider"

interface OngoingSessionsSectionProps {
  sessions: any[]
  onJoin: (session: any) => void
  onStop: (session: any) => void
  onDelete: (sessionId: string) => void
  onViewParticipants: (session: any) => void
  getCategoryInfo: (category: string) => { label: string; icon: any; color: string }
}

function elapsedTime(dateString: string) {
  const start = new Date(dateString)
  const now = new Date()
  const diffMs = now.getTime() - start.getTime()
  if (diffMs < 0) return "0 min"
  const mins = Math.floor(diffMs / 60000)
  if (mins < 60) return `${mins} min`
  const hrs = Math.floor(mins / 60)
  const remaining = mins % 60
  return `${hrs}h ${remaining}min`
}

export default function OngoingSessionsSection({
  sessions,
  onJoin,
  onStop,
  onDelete,
  onViewParticipants,
  getCategoryInfo,
}: OngoingSessionsSectionProps) {
  const { t } = useLanguage()
  const [confirmStop, setConfirmStop] = useState<any | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)

  if (sessions.length === 0) {
    return (
      <section className="space-y-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
            {t("En cours", "Ongoing")}
          </p>
          <h2 className="text-xl font-semibold tracking-tight text-foreground">
            {t("Sessions en direct", "Live Sessions")}
          </h2>
        </div>
        <Card className="border border-border shadow-sm">
          <CardContent className="flex flex-col items-center justify-center py-12 gap-3">
            <Radio className="w-10 h-10 text-muted-foreground" />
            <p className="text-sm font-medium text-foreground">
              {t("Aucune session en cours", "No ongoing sessions")}
            </p>
            <p className="text-xs text-muted-foreground">
              {t("Les sessions actives apparaitront ici", "Active sessions will appear here")}
            </p>
          </CardContent>
        </Card>
      </section>
    )
  }

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
            {t("En cours", "Ongoing")}
          </p>
          <h2 className="text-xl font-semibold tracking-tight text-foreground">
            {t("Sessions en direct", "Live Sessions")}
          </h2>
        </div>
        <Badge variant="outline" className="border-border text-foreground tabular-nums">
          {sessions.length} {t("active(s)", "active")}
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {sessions.map((session: any) => {
          const categoryInfo = getCategoryInfo(session.category)
          const CategoryIcon = categoryInfo.icon || BookOpen
          const startDate = session.scheduledDate || session.startTime || session.date
          const elapsed = startDate ? elapsedTime(startDate) : "—"
          const participants = session.currentParticipants ?? session.participantCount ?? session.participants ?? 0
          const maxParticipants = session.maxParticipants ?? "—"

          return (
            <Card key={session.id} className="border border-border shadow-sm">
              <CardHeader className="px-5 pt-5 pb-3 flex flex-row items-start justify-between space-y-0 gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground border border-border rounded px-2 py-0.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-foreground inline-block" />
                      {t("En direct", "Live")}
                    </span>
                  </div>
                  <p className="text-base font-semibold text-foreground truncate">{session.title}</p>
                  {session.description && (
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{session.description}</p>
                  )}
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0 shrink-0">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuItem onClick={() => onJoin(session)}>
                      <Video className="mr-2 h-4 w-4" />
                      {t("Rejoindre", "Join Session")}
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => onViewParticipants(session)}>
                      <Eye className="mr-2 h-4 w-4" />
                      {t("Voir participants", "View Participants")}
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => setConfirmStop(session)}
                      className="text-muted-foreground"
                    >
                      <StopCircle className="mr-2 h-4 w-4" />
                      {t("Terminer la session", "Stop Session")}
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => setConfirmDelete(session.id)}
                      className="text-destructive focus:text-destructive"
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      {t("Supprimer", "Delete")}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </CardHeader>

              <CardContent className="px-5 pb-5 space-y-4">
                <div className="flex flex-wrap gap-2">
                  <Badge variant="outline" className="border-border text-muted-foreground text-xs">
                    <CategoryIcon className="w-3 h-3 mr-1" />
                    {categoryInfo.label}
                  </Badge>
                  {(session.levels || []).slice(0, 3).map((level: string) => (
                    <Badge key={level} variant="outline" className="border-border text-muted-foreground text-xs">
                      {level}
                    </Badge>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" />
                    <span>{participants} / {maxParticipants} {t("participants", "participants")}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{t("Durée:", "Elapsed:")} {elapsed}</span>
                  </div>
                  {session.instructor && (
                    <div className="col-span-2 flex items-center gap-1.5">
                      <span className="text-muted-foreground">{t("Instructeur:", "Instructor:")} </span>
                      <span className="text-foreground font-medium">{session.instructor}</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <Button
                    size="sm"
                    className="flex-1 bg-foreground text-background h-8 text-xs"
                    onClick={() => onJoin(session)}
                  >
                    <Video className="w-3.5 h-3.5 mr-1.5" />
                    {t("Rejoindre la session", "Join Session")}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 text-xs border-border bg-transparent"
                    onClick={() => onViewParticipants(session)}
                  >
                    <Users className="w-3.5 h-3.5 mr-1.5" />
                    {t("Participants", "Participants")}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 w-8 p-0 border-border bg-transparent"
                    onClick={() => setConfirmStop(session)}
                  >
                    <StopCircle className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <AlertDialog open={!!confirmStop} onOpenChange={(open) => !open && setConfirmStop(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("Terminer la session", "Stop Session")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t(
                `Voulez-vous vraiment terminer "${confirmStop?.title}" ? Les participants seront déconnectés.`,
                `Are you sure you want to stop "${confirmStop?.title}"? Participants will be disconnected.`
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("Annuler", "Cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (confirmStop) {
                  onStop(confirmStop)
                  setConfirmStop(null)
                }
              }}
            >
              {t("Terminer", "Stop")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={!!confirmDelete} onOpenChange={(open) => !open && setConfirmDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("Supprimer la session", "Delete Session")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t(
                "Cette action est irreversible. La session sera definitivement supprimee.",
                "This action cannot be undone. The session will be permanently deleted."
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("Annuler", "Cancel")}</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground"
              onClick={() => {
                if (confirmDelete) {
                  onDelete(confirmDelete)
                  setConfirmDelete(null)
                }
              }}
            >
              {t("Supprimer", "Delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  )
}
