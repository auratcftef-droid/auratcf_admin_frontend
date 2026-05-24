import { useState, useEffect } from "react"
import useSWR from "swr"
import { useAuth } from "@/contexts/AuthContext"
import apiClient from "@/lib/api-client"

const fetcher = (url: string) => apiClient.get(url).then((res) => res)

export interface LiveSession {
  id: string
  title: string
  instructor?: string
  instructorName?: string
  participants?: number
  participantCount?: number
  maxParticipants?: number
  duration?: number
  status: string
  startTime?: string
  date?: string
  createdBy?: { firstName?: string; lastName?: string }
  computedState?: "past" | "live" | "upcoming"
}

function normalizeSession(raw: any): LiveSession {
  const instructor =
    raw.instructor ||
    raw.instructorName ||
    (raw.createdBy
      ? `${raw.createdBy.firstName || ""} ${raw.createdBy.lastName || ""}`.trim()
      : "") ||
    "—"
  return {
    id: raw.id,
    title: raw.title || "Session",
    instructor,
    participants: raw.participantCount ?? raw.participants ?? raw._count?.participants ?? 0,
    maxParticipants: raw.maxParticipants ?? 0,
    duration: raw.duration ?? 60,
    status: raw.status || "",
    startTime: raw.startTime || raw.date,
    date: raw.date,
    createdBy: raw.createdBy,
  }
}

function classifySession(s: LiveSession): "past" | "live" | "upcoming" {
  const backendStatus = s.status?.toUpperCase()
  if (backendStatus === "CANCELLED" || backendStatus === "COMPLETED") return "past"
  if (!s.date) return "upcoming"
  const now = Date.now()
  const start = new Date(s.date).getTime()
  const end = start + (s.duration ?? 60) * 60 * 1000
  if (now > end) return "past"
  if (now >= start && now <= end) return "live"
  return "upcoming"
}

export function useLiveSessions() {
  const { isAuthenticated, isAdmin } = useAuth()

  const { data: allResponse, isLoading, mutate } = useSWR(
    isAuthenticated && isAdmin ? "/live-sessions?limit=100&sortBy=date&sortOrder=desc" : null,
    fetcher,
    { refreshInterval: 30000 }
  )

  const [sessions, setSessions] = useState<LiveSession[]>([])
  const [sessionsCount, setSessionsCount] = useState(0)
  const [upcomingSessions, setUpcomingSessions] = useState<LiveSession[]>([])
  const [pastSessions, setPastSessions] = useState<LiveSession[]>([])

  useEffect(() => {
    if (allResponse?.success && allResponse?.data) {
      const d = allResponse.data as any
      const sessionData = Array.isArray(d) ? d : d.sessions || d.liveSessions || []
      const normalized: LiveSession[] = sessionData.map(normalizeSession).map((s: LiveSession) => ({
        ...s,
        computedState: classifySession(s),
      }))

      const live = normalized.filter((s) => s.computedState === "live")
      const upcoming = normalized
        .filter((s) => s.computedState === "upcoming")
        .sort((a, b) => new Date(a.date ?? "").getTime() - new Date(b.date ?? "").getTime())
      const past = normalized
        .filter((s) => s.computedState === "past")
        .sort((a, b) => new Date(b.date ?? "").getTime() - new Date(a.date ?? "").getTime())

      setSessions(live)
      setSessionsCount(live.length)
      setUpcomingSessions(upcoming)
      setPastSessions(past)
    }
  }, [allResponse])

  return {
    sessions,
    sessionsCount,
    upcomingSessions,
    pastSessions,
    isLoading,
    refresh: () => mutate(),
  }
}
