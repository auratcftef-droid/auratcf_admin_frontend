import { useState, useEffect } from "react"
import useSWR from "swr"
import { useAuth } from "@/contexts/AuthContext"
import apiClient from "@/lib/api-client"

const fetcher = (url: string) => apiClient.get(url).then(res => res)

interface TeachingStats {
  teachingHours: number[]
  totalHours: number
  growth: number
  topInstructors: Array<{
    id: string
    name: string
    hours: number
    sessions: number
    rating: number
    profilePicture?: string
  }>
}

export function useTeachingMetrics() {
  const { isAuthenticated, isAdmin } = useAuth()
  const [period, setPeriod] = useState<'7d' | '30d'>('7d')
  
  const { data: teachingResponse, isLoading, mutate } = useSWR(
    isAuthenticated && isAdmin ? `/admin/metrics/teaching?period=${period}` : null,
    fetcher, 
    { refreshInterval: 300000 }
  )

  const [stats, setStats] = useState<TeachingStats>({
    teachingHours: [0, 0, 0, 0, 0, 0, 0],
    totalHours: 0,
    growth: 0,
    topInstructors: []
  })

  useEffect(() => {
    if (teachingResponse?.success && teachingResponse?.data) {
      const d = teachingResponse.data as any
      
      setStats({
        teachingHours: d.teachingHours || [0, 0, 0, 0, 0, 0, 0],
        totalHours: d.totalHours || 0,
        growth: d.growth || 0,
        topInstructors: d.topInstructors || []
      })
    }
  }, [teachingResponse])

  return {
    stats,
    period,
    setPeriod,
    isLoading,
    refresh: mutate
  }
}
