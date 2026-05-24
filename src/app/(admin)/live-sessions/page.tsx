"use client"

import { useState, useMemo } from "react"
import { useRouter } from "next/navigation"
import { useLanguage } from "@/components/shared/providers/language-provider"
import { useAuth } from "@/contexts/AuthContext"
import apiClient from "@/lib/api-client"
import { toast } from "sonner"
import useSWR, { mutate } from "swr"
import UnifiedLoading from "@/components/shared/loading/UnifiedLoading"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Video, BookOpen, User, CalendarClock, BarChart3 } from "lucide-react"
import SimpleCreateSessionModal from "@/components/live-sessions/SimpleCreateSessionModal"
import SessionCard from "@/components/live-sessions/SessionCard"
import SessionsFilter from "@/components/live-sessions/SessionsFilter"
import OneOnOneSessions from "@/components/live-sessions/OneOnOneSessions"
import OverviewCards from "@/components/live-sessions/OverviewCards"
import OngoingSessionsSection from "@/components/live-sessions/OngoingSessionsSection"

export default function LiveSessionsPageNew() {
  const { t } = useLanguage()
  const { user } = useAuth()
  const router = useRouter()

  const [isCreateSessionOpen, setIsCreateSessionOpen] = useState(false)
  const [isCreateOneOnOneOpen, setIsCreateOneOnOneOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [levelFilter, setLevelFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")
  const [sessionType, setSessionType] = useState("group")

  const { data: liveSessionsData, error: sessionsError, isLoading: sessionsLoading } = useSWR(
    "/live-sessions/created",
    async (url) => {
      // apiClient.get() already returns response.data (axios body)
      // so response IS { success: true, data: [...sessions], pagination: {} }
      const response = await apiClient.get(url) as any
      const sessions = Array.isArray(response?.data)
        ? response.data
        : response?.data?.sessions || []
      return sessions
    }
  )

  const liveSessions = liveSessionsData || []

  const getCategoryInfo = (category: string) => {
    // Backend sends English uppercase, frontend uses French lowercase
    // Note: GRAMMAR and VOCABULARY are deprecated (part of WRITING) but kept for old sessions
    const labels: Record<string, string> = {
      // French lowercase (frontend filter values)
      comprehension_ecrite: t("Compréhension écrite", "Reading"),
      comprehension_orale: t("Compréhension orale", "Listening"),
      expression_ecrite: t("Expression écrite (incl. Grammaire & Vocabulaire)", "Writing (incl. Grammar & Vocabulary)"),
      expression_orale: t("Expression orale", "Speaking"),
      methodologie_tcf: t("Méthodologie TCF", "TCF Method"),
      // English uppercase (backend stored values)
      READING: t("Compréhension écrite", "Reading"),
      LISTENING: t("Compréhension orale", "Listening"),
      WRITING: t("Expression écrite (incl. Grammaire & Vocabulaire)", "Writing (incl. Grammar & Vocabulary)"),
      ORAL: t("Expression orale", "Speaking"),
      TCF_TEF: t("Méthodologie TCF", "TCF Method"),
      // Deprecated categories (old sessions) - now part of WRITING
      GRAMMAR: t("Grammaire (déprécié - voir Expression écrite)", "Grammar (deprecated - see Writing)"),
      VOCABULARY: t("Vocabulaire (déprécié - voir Expression écrite)", "Vocabulary (deprecated - see Writing)"),
    }
    return {
      label: labels[category] || category,
      icon: BookOpen,
      color: "bg-muted text-muted-foreground border border-border",
    }
  }

  const getStatusColor = (status: string) => {
    return "bg-muted text-muted-foreground border border-border"
  }

  const getSessionStatus = (session: any) => {
    if (!session) return "scheduled"
    const backendStatus = session.status?.toUpperCase()
    // Terminal states from backend are always trusted
    if (backendStatus === "CANCELLED") return "cancelled"
    if (backendStatus === "COMPLETED") return "completed"
    // For LIVE and SCHEDULED: always compute from date+duration — backend LIVE flag gets stuck
    const now = new Date()
    const sessionDate = new Date(session.scheduledDate || session.date)
    if (isNaN(sessionDate.getTime())) return backendStatus === "LIVE" ? "live" : "scheduled"
    const endTime = new Date(sessionDate.getTime() + (session.duration || 60) * 60000)
    if (now > endTime) return "completed"
    if (now >= sessionDate && now <= endTime) return "live"
    return "scheduled"
  }

  const getLevelDescription = (level: string) => {
    const descriptions: Record<string, string> = {
      A1: t("Débutant", "Beginner"),
      A2: t("Élémentaire", "Elementary"),
      B1: t("Intermédiaire", "Intermediate"),
      B2: t("Intermédiaire supérieur", "Upper Intermediate"),
      C1: t("Avancé", "Advanced"),
      C2: t("Maîtrise", "Mastery"),
    }
    return descriptions[level] || level
  }

  const formatSessionDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString("fr-FR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })
  }

  const liveSessionsList = useMemo(() => {
    if (!liveSessions || !Array.isArray(liveSessions)) return []
    return liveSessions.filter((s: any) => getSessionStatus(s) === "live")
  }, [liveSessions])

  const upcomingSessionsList = useMemo(() => {
    if (!liveSessions || !Array.isArray(liveSessions)) return []
    return liveSessions.filter((s: any) => getSessionStatus(s) === "scheduled")
  }, [liveSessions])

  const oneOnOneSessions = useMemo(() => {
    if (!liveSessions || !Array.isArray(liveSessions)) return []
    return liveSessions.filter((s: any) => s.isOneOnOne === true)
  }, [liveSessions])

  // Map French category filter to English for backend matching
  // expression_ecrite also matches deprecated GRAMMAR and VOCABULARY (old sessions)
  const categoryFilterToEnglish: Record<string, string[]> = {
    "all": [],
    "comprehension_ecrite": ["READING"],
    "comprehension_orale": ["LISTENING"],
    "expression_ecrite": ["WRITING", "GRAMMAR", "VOCABULARY"],
    "expression_orale": ["ORAL"],
    "methodologie_tcf": ["TCF_TEF"]
  }

  const filteredSessions = useMemo(() => {
    if (!liveSessions || !Array.isArray(liveSessions)) return []
    return liveSessions.filter((session: any) => {
      if (session.isOneOnOne === true) return false

      const matchesSearch = !searchQuery ||
        session.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        session.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        session.instructor?.toLowerCase().includes(searchQuery.toLowerCase())
      // Backend stores English uppercase category; expression_ecrite also covers GRAMMAR/VOCABULARY (old sessions)
      const allowedCategories = categoryFilterToEnglish[categoryFilter] || []
      const matchesCategory = categoryFilter === "all" || allowedCategories.includes(session.category)
      // Backend sends 'level' (string), not 'levels' (array) - handle null/undefined
      const matchesLevel = levelFilter === "all" || (session.level && session.level === levelFilter)
      const status = getSessionStatus(session)
      const matchesStatus = statusFilter === "all" || status === statusFilter

      return matchesSearch && matchesCategory && matchesLevel && matchesStatus
    })
  }, [liveSessions, searchQuery, categoryFilter, levelFilter, statusFilter])

  const handleJoinSession = (session: any) => {
    sessionStorage.setItem('currentSession', JSON.stringify({
      id: session.id,
      title: session.title,
      category: session.category,
      instructor: session.instructor,
    }))
    router.push(`/live-sessions/${session.id}`)
  }

  const handleStartSession = async (session: any) => {
    try {
      await apiClient.put(`/live-sessions/${session.id}/status`, { status: 'LIVE' })
      toast.success(t("Session démarrée", "Session started"))
      mutate("/live-sessions/created")
    } catch (error) {
      toast.error(t("Erreur lors du démarrage", "Error starting session"))
    }
  }

  const handleDeleteSession = async (sessionId: string) => {
    try {
      await apiClient.delete(`/live-sessions/${sessionId}`)
      toast.success(t("Session supprimée", "Session deleted"))
      mutate("/live-sessions/created")
    } catch (error) {
      toast.error(t("Erreur lors de la suppression", "Error deleting session"))
    }
  }

  const handleCreateSession = async (sessionData: any) => {
    try {
      await apiClient.post("/live-sessions", sessionData)
      toast.success(t("Session créée avec succès", "Session created successfully"))
      mutate("/live-sessions/created")
    } catch (error) {
      toast.error(t("Erreur lors de la création", "Error creating session"))
    }
  }

  const handleStopSession = async (session: any) => {
    try {
      await apiClient.put(`/live-sessions/${session.id}/status`, { status: 'COMPLETED' })
      toast.success(t("Session terminée", "Session stopped"))
      mutate("/live-sessions/created")
    } catch (error) {
      toast.error(t("Erreur lors de l'arrêt", "Error stopping session"))
    }
  }

  const handleViewParticipants = (session: any) => {
    router.push(`/live-sessions/${session.id}/participants`)
  }

  if (sessionsLoading) {
    return <UnifiedLoading />
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">{t("Sessions Live", "Live Sessions")}</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {t("Gérez vos sessions d'apprentissage en direct", "Manage your live learning sessions")}
          </p>
        </div>
        <Button onClick={() => setIsCreateSessionOpen(true)} className="bg-[hsl(var(--primary))] text-white">
          <BookOpen className="w-4 h-4 mr-2" />
          {t("Créer une session", "Create Session")}
        </Button>
      </div>

      <OverviewCards
        liveSessionsList={liveSessionsList}
        upcomingSessionsList={upcomingSessionsList}
        liveSessions={Array.isArray(liveSessions) ? liveSessions : []}
        getSessionStatus={getSessionStatus}
        formatSessionDate={formatSessionDate}
      />

      <OngoingSessionsSection
        sessions={liveSessionsList}
        onJoin={handleJoinSession}
        onStop={handleStopSession}
        onDelete={handleDeleteSession}
        onViewParticipants={handleViewParticipants}
        getCategoryInfo={getCategoryInfo}
      />

      <Tabs value={sessionType} onValueChange={setSessionType} className="w-full">
        <TabsList className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
          <TabsTrigger value="group">{t("Sessions de groupe", "Group Sessions")}</TabsTrigger>
          <TabsTrigger value="one-on-one">{t("Sessions individuelles", "One-on-One Sessions")}</TabsTrigger>
        </TabsList>

        {sessionType === "group" && (
          <div className="space-y-6 mt-6">
            <SessionsFilter
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              categoryFilter={categoryFilter}
              onCategoryChange={setCategoryFilter}
              levelFilter={levelFilter}
              onLevelChange={setLevelFilter}
              statusFilter={statusFilter}
              onStatusChange={setStatusFilter}
            />

            {sessionsLoading ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {[1, 2, 3, 4].map((i) => (
                  <Card key={i} className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))]">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="h-5 bg-[hsl(var(--muted))] dark:bg-gray-700 rounded w-3/4 mb-2 animate-pulse"></div>
                          <div className="h-4 bg-[hsl(var(--muted))] dark:bg-gray-700 rounded w-full animate-pulse"></div>
                        </div>
                        <div className="h-6 bg-[hsl(var(--muted))] dark:bg-gray-700 rounded w-16 animate-pulse"></div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex space-x-4">
                          <div className="h-4 bg-[hsl(var(--muted))] dark:bg-gray-700 rounded w-16 animate-pulse"></div>
                          <div className="h-4 bg-[hsl(var(--muted))] dark:bg-gray-700 rounded w-16 animate-pulse"></div>
                        </div>
                      </div>
                      <div className="flex justify-between">
                        <div className="h-4 bg-[hsl(var(--muted))] dark:bg-gray-700 rounded w-32 animate-pulse"></div>
                        <div className="h-8 bg-[hsl(var(--muted))] dark:bg-gray-700 rounded w-20 animate-pulse"></div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : filteredSessions.length === 0 ? (
              <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))]">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Video className="w-16 h-16 text-[hsl(var(--muted-foreground))] mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-[hsl(var(--foreground))] mb-2">
                    {t("Aucune session trouvée", "No sessions found")}
                  </h3>
                  <p className="text-[hsl(var(--muted-foreground))] mb-4">
                    {t("Créez votre première session en direct", "Create your first live session")}
                  </p>
                  <Button onClick={() => setIsCreateSessionOpen(true)} className="bg-[hsl(var(--primary))] text-white">
                    <BookOpen className="w-4 h-4 mr-2" />
                    {t("Créer une session", "Create Session")}
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {filteredSessions.map((session: any) => {
                  const categoryInfo = getCategoryInfo(session.category)
                  return (
                    <SessionCard
                      key={session.id}
                      session={session}
                      categoryInfo={categoryInfo}
                      onJoin={handleJoinSession}
                      onStart={handleStartSession}
                      onDelete={handleDeleteSession}
                      getSessionStatus={getSessionStatus}
                      getStatusColor={getStatusColor}
                      getLevelDescription={getLevelDescription}
                    />
                  )
                })}
              </div>
            )}
          </div>
        )}

        {sessionType === "one-on-one" && (
          <OneOnOneSessions
            sessions={oneOnOneSessions}
            onCreateSession={handleCreateSession}
            onEditSession={() => {}}
            onStartSession={handleStartSession}
            isCreateOpen={isCreateOneOnOneOpen}
            onOpenChange={setIsCreateOneOnOneOpen}
          />
        )}
      </Tabs>

      <SimpleCreateSessionModal
        isOpen={isCreateSessionOpen}
        onOpenChange={setIsCreateSessionOpen}
        onCreateSession={handleCreateSession}
        currentManager={user}
      />
    </div>
  )
}
