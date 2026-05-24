"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { User, Clock, Calendar, Edit, Play, Plus } from "lucide-react"
import { useLanguage } from "@/components/shared/providers/language-provider"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

interface OneOnOneSessionsProps {
  sessions: any[]
  onCreateSession: (session: any) => void
  onEditSession: (session: any) => void
  onStartSession: (session: any) => void
  isCreateOpen: boolean
  onOpenChange: (open: boolean) => void
}

export default function OneOnOneSessions({
  sessions,
  onCreateSession,
  onEditSession,
  onStartSession,
  isCreateOpen,
  onOpenChange
}: OneOnOneSessionsProps) {
  const { t } = useLanguage()
  const [newSession, setNewSession] = useState({
    title: "",
    description: "",
    studentName: "",
    date: "",
    time: "",
    duration: 60,
    level: "B1"
  })

  const handleCreateOneOnOne = () => {
    onCreateSession(newSession)
    setNewSession({
      title: "",
      description: "",
      studentName: "",
      date: "",
      time: "",
      duration: 60,
      level: "B1"
    })
    onOpenChange(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-[hsl(var(--foreground))]">{t("Sessions individuelles", "One-on-One Sessions")}</h2>
          <p className="text-[hsl(var(--muted-foreground))] mt-1">
            {t("Sessions privées exclusivement pour les étudiants Pro+", "Private sessions exclusively for Pro+ students")}
          </p>
        </div>
        <Dialog open={isCreateOpen} onOpenChange={onOpenChange}>
          <DialogTrigger asChild>
            <Button className="bg-foreground text-background">
              <Plus className="w-4 h-4 mr-2" />
              {t("Créer une session individuelle", "Create One-on-One Session")}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))]">
            <DialogHeader>
              <DialogTitle className="text-[hsl(var(--foreground))]">
                {t("Créer une session individuelle", "Create One-on-One Session")}
              </DialogTitle>
              <DialogDescription className="text-[hsl(var(--muted-foreground))]">
                {t("Configurez votre session privée", "Configure your private session")}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-[hsl(var(--foreground))]">{t("Titre", "Title")}</label>
                <Input
                  value={newSession.title}
                  onChange={(e) => setNewSession({ ...newSession, title: e.target.value })}
                  className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] text-[hsl(var(--foreground))]"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-[hsl(var(--foreground))]">{t("Description", "Description")}</label>
                <Textarea
                  value={newSession.description}
                  onChange={(e) => setNewSession({ ...newSession, description: e.target.value })}
                  className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] text-[hsl(var(--foreground))]"
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-[hsl(var(--foreground))]">{t("Étudiant", "Student")}</label>
                  <Input
                    value={newSession.studentName}
                    onChange={(e) => setNewSession({ ...newSession, studentName: e.target.value })}
                    className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] text-[hsl(var(--foreground))]"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-[hsl(var(--foreground))]">{t("Niveau", "Level")}</label>
                  <Input
                    value={newSession.level}
                    onChange={(e) => setNewSession({ ...newSession, level: e.target.value })}
                    className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] text-[hsl(var(--foreground))]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-[hsl(var(--foreground))]">{t("Date", "Date")}</label>
                  <Input
                    type="date"
                    value={newSession.date}
                    onChange={(e) => setNewSession({ ...newSession, date: e.target.value })}
                    className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] text-[hsl(var(--foreground))]"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-[hsl(var(--foreground))]">{t("Heure", "Time")}</label>
                  <Input
                    type="time"
                    value={newSession.time}
                    onChange={(e) => setNewSession({ ...newSession, time: e.target.value })}
                    className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] text-[hsl(var(--foreground))]"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-[hsl(var(--foreground))]">{t("Durée (min)", "Duration (min)")}</label>
                  <Input
                    type="number"
                    value={newSession.duration}
                    onChange={(e) => setNewSession({ ...newSession, duration: parseInt(e.target.value) })}
                    className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] text-[hsl(var(--foreground))]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <Button variant="outline" onClick={() => onOpenChange(false)}>
                  {t("Annuler", "Cancel")}
                </Button>
                <Button onClick={handleCreateOneOnOne} className="bg-foreground text-background">
                  {t("Créer", "Create")}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {sessions.length === 0 ? (
        <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))]">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <User className="w-16 h-16 text-[hsl(var(--muted-foreground))] mb-4" />
            <h3 className="text-lg font-semibold text-[hsl(var(--foreground))] mb-2">
              {t("Aucune session individuelle", "No one-on-one sessions")}
            </h3>
            <p className="text-[hsl(var(--muted-foreground))] mb-4">
              {t("Commencez par créer votre première session privée", "Start by creating your first private session")}
            </p>
            <Button onClick={() => onOpenChange(true)} className="bg-foreground text-background">
              <Plus className="w-4 h-4 mr-2" />
              {t("Créer une session", "Create a session")}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {sessions.map((session) => (
            <Card key={session.id} className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))]">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-[hsl(var(--foreground))] text-lg">{session.title}</CardTitle>
                    <CardDescription className="text-[hsl(var(--muted-foreground))] mt-1">{session.description}</CardDescription>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {t("Individuelle", "One-on-One")}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <Badge variant="outline" className="text-xs">
                      <User className="w-3 h-3 mr-1" />
                      {session.studentName}
                    </Badge>
                    <Badge variant="outline" className="text-xs">
                      {session.level}
                    </Badge>
                  </div>
                  <div className="flex items-center space-x-1 text-[hsl(var(--muted-foreground))]">
                    <Clock className="w-4 h-4" />
                    <span className="text-sm">{session.duration} min</span>
                  </div>
                </div>
                <div className="flex items-center justify-between text-sm text-[hsl(var(--muted-foreground))]">
                  <div className="flex items-center space-x-1">
                    <Calendar className="w-4 h-4" />
                    <span>{session.date}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Clock className="w-4 h-4" />
                    <span>{session.time}</span>
                  </div>
                </div>
                <div className="flex justify-end space-x-2">
                  <Button variant="outline" size="sm" className="border-[hsl(var(--border))] dark:border-[hsl(var(--border))]">
                    <Edit className="w-4 h-4 mr-1" />
                    {t("Modifier", "Edit")}
                  </Button>
                  <Button variant="outline" size="sm" className="border-[hsl(var(--border))] dark:border-[hsl(var(--border))]">
                    <Play className="w-4 h-4 mr-1" />
                    {t("Démarrer", "Start")}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
