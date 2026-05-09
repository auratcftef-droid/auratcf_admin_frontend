import { useState, useEffect } from "react"
import useSWR from "swr"
import { useAuth } from "@/contexts/AuthContext"
import apiClient from "@/lib/api-client"

const fetcher = (url: string) => apiClient.get(url).then(res => res)

interface LiveSession {
  id: string
  title: string
  instructor: string
  participants: number
  status: string
  startTime: string
}

export function useLiveSessions() {
  const { isAuthenticated, isAdmin } = useAuth()

  const { data: liveSessionsResponse, isLoading, mutate } = useSWR(
    // Backend exposes live sessions under /live-sessions (not /admin/live-sessions).
    isAuthenticated && isAdmin ? '/live-sessions?status=LIVE&limit=50' : null,
    fetcher,
    { refreshInterval: 30000 }
  )

  const [sessions, setSessions] = useState<LiveSession[]>([])
  const [sessionsCount, setSessionsCount] = useState(0)

  useEffect(() => {
    if (liveSessionsResponse?.success && liveSessionsResponse?.data) {
      const d = liveSessionsResponse.data as any
      const sessionData = d.sessions || d.liveSessions || (Array.isArray(d) ? d : [])

      setSessionsCount(Array.isArray(sessionData) ? sessionData.length : (d.total || 0))
      setSessions(Array.isArray(sessionData) ? sessionData : [])
    }
  }, [liveSessionsResponse])

  return {
    sessions,
    sessionsCount,
    isLoading,
    refresh: mutate
  }
}
