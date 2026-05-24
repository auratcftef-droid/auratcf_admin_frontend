import { useState, useEffect, useMemo } from "react"
import { useDashboardStats } from "./useDashboardStats"
import { useLiveSessions } from "./useLiveSessions"
import { useBusinessMetrics } from "./useBusinessMetrics"
import { useTeachingMetrics } from "./useTeachingMetrics"
import useSWR from "swr"
import { useAuth } from "@/contexts/AuthContext"
import apiClient from "@/lib/api-client"

const fetcher = (url: string) => apiClient.get(url).then((res) => res)

const getBackendOrigin = () => {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3003/api"
  return apiUrl.replace(/\/api\/?$/, "")
}

const normalizeAssetUrl = (url: string | null | undefined): string | undefined => {
  if (!url) return undefined
  if (url.startsWith("http://") || url.startsWith("https://")) return url
  const origin = getBackendOrigin()
  if (url.startsWith("/")) return `${origin}${url}`
  return `${origin}/${url}`
}

function mapActivityType(raw: string | undefined): "user" | "payment" | "course" | "session" {
  const t = (raw || "").toLowerCase()
  if (t === "payment") return "payment"
  if (t === "course_enrolled" || t === "enrollment") return "course"
  if (t === "session" || t.includes("live")) return "session"
  return "user"
}

function normalizeContentItem(item: any) {
  const ct = String(item.contentType || item.type || "").toUpperCase()
  let tabType: "courses" | "tests" | "videos" | "simulations" = "courses"
  if (ct === "TEST") tabType = "tests"
  else if (ct === "SIMULATION") tabType = "simulations"
  else if (ct === "VIDEO" && item.isStandaloneVideo) tabType = "videos"
  else tabType = "courses"

  const enroll =
    item._count?.enrollments ??
    item.enrollmentCount ??
    item.students ??
    item.studentCount ??
    0

  const author = item.createdBy
    ? `${item.createdBy.firstName || ""} ${item.createdBy.lastName || ""}`.trim()
    : item.authorName || ""

  return {
    ...item,
    type: tabType,
    title: item.title || item.name || "Sans titre",
    description: item.description || "",
    status: item.isPublished === false ? "draft" : "published",
    createdAt: item.createdAt,
    students: typeof enroll === "number" ? enroll : 0,
    rating: item.rating ?? item.averageRating ?? 0,
    level: item.level,
    author,
    thumbnail: normalizeAssetUrl(item.thumbnailUrl || item.thumbnail || item.coverImage || item.profileImage),
  }
}

function formatActivityTime(iso: string | Date | undefined | null): string {
  if (!iso) return ""
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ""
  return d.toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short" })
}

export function useDashboardData() {
  const { isAuthenticated } = useAuth()

  const dashboardStats = useDashboardStats()
  const liveSessions = useLiveSessions()
  const businessMetrics = useBusinessMetrics()
  const teachingMetrics = useTeachingMetrics()

  const { data: contentResponse } = useSWR(
    isAuthenticated ? "/content-management/management?limit=100" : null,
    fetcher
  )

  const { data: usersResponse } = useSWR(isAuthenticated ? "/admin/users?limit=80" : null, fetcher)

  const { data: onlineUsersResponse } = useSWR(
    isAuthenticated ? "/admin/users?limit=500&fields=isOnline,id" : null,
    fetcher,
    { refreshInterval: 30_000, revalidateOnFocus: true, dedupingInterval: 15_000 }
  )

  const { data: dashboardResponse } = useSWR(isAuthenticated ? "/admin/dashboard" : null, fetcher)

  const { data: systemResponse } = useSWR(isAuthenticated ? "/admin/system/health" : null, fetcher)

  const [allContent, setAllContent] = useState<any[]>([])
  const [users, setUsers] = useState<any[]>([])
  const [activities, setActivities] = useState<any[]>([])
  const [recentPayments, setRecentPayments] = useState<any[]>([])
  const [systemMetrics, setSystemMetrics] = useState<any>({})
  const [onlineUsersCount, setOnlineUsersCount] = useState(0)
  const [courseFilter, setCourseFilter] = useState<"Tous" | "Publiés" | "Brouillons">("Tous")

  useEffect(() => {
    if (contentResponse?.success && contentResponse?.data) {
      const payload = contentResponse.data as any
      const raw = Array.isArray(payload) ? payload : payload.content || payload.items || []
      const list = Array.isArray(raw) ? raw : []
      setAllContent(list.map(normalizeContentItem))
    }
  }, [contentResponse])

  useEffect(() => {
    if (onlineUsersResponse?.success && onlineUsersResponse?.data) {
      const d = onlineUsersResponse.data as any
      const list = Array.isArray(d) ? d : d.users || []
      setOnlineUsersCount(list.filter((u: any) => u.isOnline === true).length)
    }
  }, [onlineUsersResponse])

  useEffect(() => {
    if (usersResponse?.success && usersResponse?.data) {
      const responseData = usersResponse.data as any
      const usersData = Array.isArray(responseData) ? responseData : responseData.users || []
      setUsers(
        usersData.map((user: any) => ({
          id: user.id,
          name: `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.email,
          email: user.email,
          status: user.status || "active",
          role: user.role || "Basic User",
          joinDate: user.createdAt ? new Date(user.createdAt).toLocaleDateString("fr-FR") : "Date inconnue",
          avatar: normalizeAssetUrl(user.profilePicture || user.avatar || user.profileImage),
          isOnline: user.isOnline,
        }))
      )
    }
  }, [usersResponse])

  useEffect(() => {
    if (dashboardResponse?.success && dashboardResponse?.data) {
      const data = dashboardResponse.data as any
      const activitiesData = data.recentActivities || []
      setActivities(
        activitiesData.map((activity: any, index: number) => ({
          id: activity.id || `activity-${index}`,
          user: activity.userName || activity.user || "Système",
          userId: activity.userId || null,
          userRole: activity.userRole || null,
          action: activity.action || "Action",
          timestamp: formatActivityTime(activity.timestamp),
          type: mapActivityType(activity.type),
          profilePicture: activity.profilePicture || null,
          isSystem: !activity.userId || activity.userName === "Système" || activity.type === "system",
        }))
      )
      const payments = data.recentPayments || []
      setRecentPayments(Array.isArray(payments) ? payments : [])
    }
  }, [dashboardResponse])

  useEffect(() => {
    if (systemResponse?.success && systemResponse?.data) {
      const data = systemResponse.data as any
      setSystemMetrics({
        apiResponseTime: data.responseTime || 0,
        serverUptime: data.uptime || 0,
        storageUsage: data.storage?.used || 0,
        storageTotal: data.storage?.total || 0,
      })
    }
  }, [systemResponse])

  const engagementDerived = useMemo(() => {
    const s = dashboardStats.stats
    if (s.engagementRate && s.engagementRate > 0) return Math.round(s.engagementRate * 10) / 10
    if (s.totalUsers > 0 && s.totalStudents != null) {
      return Math.round((s.totalStudents / s.totalUsers) * 1000) / 10
    }
    return 0
  }, [dashboardStats.stats])

  const isLoading =
    dashboardStats.isLoading ||
    liveSessions.isLoading ||
    businessMetrics.isLoading ||
    teachingMetrics.isLoading

  const refresh = () => {
    dashboardStats.refresh()
    liveSessions.refresh()
    businessMetrics.refresh()
    teachingMetrics.refresh()
  }

  return {
    stats: dashboardStats.stats,
    engagementDerived,
    onlineUsersCount,
    liveSessions: liveSessions.sessions,
    liveSessionsCount: liveSessions.sessionsCount,
    upcomingSessions: liveSessions.upcomingSessions,
    pastSessions: liveSessions.pastSessions,
    businessMetrics: businessMetrics.metrics,
    teachingStats: teachingMetrics.stats,
    allContent,
    users,
    activities,
    recentPayments,
    systemMetrics,
    courseFilter,
    setCourseFilter,
    teachingPeriod: teachingMetrics.period,
    setTeachingPeriod: teachingMetrics.setPeriod,
    isLoading,
    refresh,
  }
}
