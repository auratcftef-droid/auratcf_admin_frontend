import { useState, useEffect } from "react"
import useSWR from "swr"
import { useAuth } from "@/contexts/AuthContext"
import apiClient from "@/lib/api-client"

const fetcher = (url: string) => apiClient.get(url).then(res => res)

interface DashboardStats {
  activeUsers: number
  recentActivities: any[]
  totalUsers: number
  totalRevenue: number
  growth: number
}

export function useDashboardStats() {
  const { isAuthenticated, isAdmin } = useAuth()

  const { data: dashboardResponse, isLoading, mutate } = useSWR(
    isAuthenticated && isAdmin ? '/admin/dashboard' : null,
    fetcher,
    { refreshInterval: 60000 }
  )

  const [stats, setStats] = useState<DashboardStats>({
    activeUsers: 0,
    recentActivities: [],
    totalUsers: 0,
    totalRevenue: 0,
    growth: 0
  })

  // Process dashboard response
  useEffect(() => {
    if (dashboardResponse?.success && dashboardResponse?.data) {
      const d = dashboardResponse.data as any
      const s = d.stats || d.dashboardStats || {}

      setStats({
        activeUsers: s.activeUsers || 0,
        recentActivities: Array.isArray(d.recentActivities)
          ? d.recentActivities.slice(0, 10).map((a: any) => ({
            id: a.id || Math.random().toString(36).substr(2, 9),
            user: a.userName || (a.user && typeof a.user === 'object' ? `${a.user.firstName || ''} ${a.user.lastName || ''}`.trim() : a.user) || 'Système',
            action: a.action || a.description || a.eventType || 'action',
            time: a.timestamp || a.createdAt || new Date().toISOString(),
            status: a.status || 'success',
            profilePicture: a.profilePicture
          }))
          : [],
        totalUsers: s.totalUsers || 0,
        totalRevenue: s.totalRevenue || 0,
        growth: s.growth || 0
      })
    }
  }, [dashboardResponse])

  return {
    stats,
    isLoading,
    refresh: mutate
  }
}
