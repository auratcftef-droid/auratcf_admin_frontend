import { useState, useEffect } from "react"
import useSWR from "swr"
import { useAuth } from "@/contexts/AuthContext"
import apiClient from "@/lib/api-client"
import { DashboardStats } from "@/types/dashboard"

const fetcher = (url: string) => apiClient.get(url).then(res => res)

export function useDashboardStats() {
  const { isAuthenticated, isAdmin } = useAuth()

  const { data: dashboardResponse, isLoading, mutate } = useSWR(
    isAuthenticated && isAdmin ? '/admin/dashboard' : null,
    fetcher,
    { refreshInterval: 60000 }
  )

  const [stats, setStats] = useState<DashboardStats>({
    activeUsers: 0,
    totalUsers: 0,
    totalRevenue: 0,
    growth: 0,
    engagementRate: 0,
    newSignups: 0,
    totalCourses: 0,
    totalTests: 0,
    totalStudents: 0,
    successRate: 0,
    userGrowthRate: 0,
  })

  useEffect(() => {
    if (dashboardResponse?.success && dashboardResponse?.data) {
      const d = dashboardResponse.data as any
      const s = d.stats || d.dashboardStats || {}

      setStats({
        activeUsers: s.activeUsers || 0,
        totalUsers: s.totalUsers || 0,
        totalRevenue: s.totalRevenue || 0,
        growth: s.growth || 0,
        engagementRate: s.engagementRate ?? 0,
        newSignups: s.newSignups ?? 0,
        totalCourses: s.totalCourses ?? 0,
        totalTests: s.totalTests ?? 0,
        totalStudents: s.totalStudents ?? 0,
        successRate: s.successRate ?? 0,
        userGrowthRate: s.userGrowthRate ?? 0,
      })
    }
  }, [dashboardResponse])

  return {
    stats,
    isLoading,
    refresh: mutate
  }
}
