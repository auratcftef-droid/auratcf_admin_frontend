import { useState, useEffect } from "react"
import { useDashboardStats } from "./useDashboardStats"
import { useLiveSessions } from "./useLiveSessions"
import { useBusinessMetrics } from "./useBusinessMetrics"
import { useTeachingMetrics } from "./useTeachingMetrics"
import useSWR from "swr"
import { useAuth } from "@/contexts/AuthContext"
import apiClient from "@/lib/api-client"

const fetcher = (url: string) => apiClient.get(url).then(res => res)

const getBackendOrigin = () => {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3003/api'
  return apiUrl.replace(/\/api\/?$/, '')
}

const normalizeAssetUrl = (url: string | null | undefined): string | undefined => {
  if (!url) return undefined
  if (url.startsWith('http://') || url.startsWith('https://')) return url
  const origin = getBackendOrigin()
  if (url.startsWith('/')) return `${origin}${url}`
  return `${origin}/${url}`
}

export function useDashboardData() {
  const { isAuthenticated, isAdmin } = useAuth()
  
  // Individual data hooks
  const dashboardStats = useDashboardStats()
  const liveSessions = useLiveSessions()
  const businessMetrics = useBusinessMetrics()
  const teachingMetrics = useTeachingMetrics()
  
  // Content management data
  const { data: contentResponse } = useSWR(
    isAuthenticated ? '/content-management/management?limit=100' : null, 
    fetcher
  )

  // Users data - using real admin endpoint
  const { data: usersResponse } = useSWR(
    isAuthenticated ? '/admin/users?limit=50' : null, 
    fetcher
  )

  // Dashboard data - using real admin endpoint
  const { data: dashboardResponse } = useSWR(
    isAuthenticated ? '/admin/dashboard' : null, 
    fetcher
  )

  // System health data - using real admin endpoint
  const { data: systemResponse } = useSWR(
    isAuthenticated ? '/admin/system/health' : null, 
    fetcher
  )

  const [allContent, setAllContent] = useState<any[]>([])
  const [users, setUsers] = useState<any[]>([])
  const [activities, setActivities] = useState<any[]>([])
  const [systemMetrics, setSystemMetrics] = useState<any>({})
  const [activeTab, setActiveTab] = useState<'courses' | 'tests' | 'videos' | 'simulations'>('courses')
  const [courseFilter, setCourseFilter] = useState<'Tous' | 'Publiés' | 'Brouillons'>('Tous')

  // Process content data
  useEffect(() => {
    if (contentResponse?.success && contentResponse?.data) {
      setAllContent(Array.isArray(contentResponse.data) ? contentResponse.data : [])
    }
  }, [contentResponse])

  // Process users data
  useEffect(() => {
    if (usersResponse?.success && usersResponse?.data) {
      const responseData = usersResponse.data as any
      const usersData = Array.isArray(responseData) ? responseData : (responseData.users || [])
      setUsers(usersData.map((user: any) => ({
        id: user.id,
        name: `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email,
        email: user.email,
        status: user.status || 'active',
        role: user.role || 'Basic User',
        joinDate: user.createdAt ? new Date(user.createdAt).toLocaleDateString('fr-FR') : 'Date inconnue',
        avatar: normalizeAssetUrl(user.profilePicture || user.avatar || user.profileImage)
      })))
    }
  }, [usersResponse])

  // Process activities from dashboard data
  useEffect(() => {
    if (dashboardResponse?.success && dashboardResponse?.data) {
      const data = dashboardResponse.data as any
      const activitiesData = data.recentActivities || []
      setActivities(activitiesData.map((activity: any, index: number) => ({
        id: activity.id || `activity-${index}`,
        user: activity.user || 'Système',
        action: activity.action || 'Action inconnue',
        timestamp: activity.timestamp || new Date().toLocaleString('fr-FR'),
        type: activity.type || 'user'
      })))
    }
  }, [dashboardResponse])

  // Process system metrics data
  useEffect(() => {
    if (systemResponse?.success && systemResponse?.data) {
      const data = systemResponse.data as any
      setSystemMetrics({
        apiResponseTime: data.responseTime || 0,
        serverUptime: data.uptime || 0,
        storageUsage: data.storage?.used || 0,
        storageTotal: data.storage?.total || 0
      })
    }
  }, [systemResponse])

  // Combine all loading states
  const isLoading = dashboardStats.isLoading || 
                   liveSessions.isLoading || 
                   businessMetrics.isLoading || 
                   teachingMetrics.isLoading

  // Combined refresh function
  const refresh = () => {
    dashboardStats.refresh()
    liveSessions.refresh()
    businessMetrics.refresh()
    teachingMetrics.refresh()
  }

  return {
    // Data
    stats: dashboardStats.stats,
    liveSessions: liveSessions.sessions,
    liveSessionsCount: liveSessions.sessionsCount,
    businessMetrics: businessMetrics.metrics,
    teachingStats: teachingMetrics.stats,
    allContent,
    users,
    activities,
    systemMetrics,
    
    // Filters and state
    activeTab,
    setActiveTab,
    courseFilter,
    setCourseFilter,
    teachingPeriod: teachingMetrics.period,
    setTeachingPeriod: teachingMetrics.setPeriod,
    
    // Loading and actions
    isLoading,
    refresh
  }
}
