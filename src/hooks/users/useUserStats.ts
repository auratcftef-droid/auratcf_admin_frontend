import { useState, useEffect } from "react"
import useSWR from "swr"
import { useAuth } from "@/contexts/AuthContext"
import apiClient from "@/lib/api-client"

const fetcher = (url: string) => apiClient.get(url).then(res => res)

interface UserStats {
  totalStudents: number
  activeStudents: number
  averageProgress: number
  totalEnrollments: number
  completedCourses: number
  eligibleTCF: number
  totalUsers: number
  onlineUsers: number
  suspendedUsers: number
  premiumSubscribers: number
  averageScore: number
  newThisMonth: number
  tutorsCount: number
  adminsCount: number
  monthlyGrowth: number
}

export function useUserStats() {
  const { isAuthenticated, isAdmin } = useAuth()
  
  const { data: statsResponse, isLoading, mutate } = useSWR(
    isAuthenticated && isAdmin ? '/admin/dashboard' : null,
    fetcher,
    {
      refreshInterval: 120000,
      revalidateOnFocus: false,
      dedupingInterval: 30_000,
    }
  )

  const { data: onlineResponse } = useSWR(
    isAuthenticated && isAdmin ? '/admin/users?limit=500&fields=isOnline,id' : null,
    fetcher,
    { refreshInterval: 30_000, revalidateOnFocus: true, dedupingInterval: 15_000 }
  )

  const [stats, setStats] = useState<UserStats>({
    totalStudents: 0,
    activeStudents: 0,
    averageProgress: 0,
    totalEnrollments: 0,
    completedCourses: 0,
    eligibleTCF: 0,
    totalUsers: 0,
    onlineUsers: 0,
    suspendedUsers: 0,
    premiumSubscribers: 0,
    averageScore: 0,
    newThisMonth: 0,
    tutorsCount: 0,
    adminsCount: 0,
    monthlyGrowth: 0
  })

  useEffect(() => {
    if (!statsResponse?.success || !statsResponse?.data) return
    const data = statsResponse.data as any
    const statsData = data.stats || data

    let onlineUsers = statsData.onlineUsers || 0
    if (onlineResponse?.success && onlineResponse?.data) {
      const d = onlineResponse.data as any
      const list = Array.isArray(d) ? d : d.users || []
      onlineUsers = list.filter((u: any) => u.isOnline === true).length
    }

    setStats({
      totalStudents: statsData.totalStudents || 0,
      activeStudents: statsData.activeUsers || 0,
      averageProgress: statsData.averageProgress || 0,
      totalEnrollments: statsData.totalEnrollments || 0,
      completedCourses: statsData.completedCourses || 0,
      eligibleTCF: statsData.eligibleTCF || 0,
      totalUsers: statsData.totalUsers || 0,
      onlineUsers,
      suspendedUsers: statsData.suspendedUsers || 0,
      premiumSubscribers: statsData.premiumSubscribers || 0,
      averageScore: statsData.averageScore || 0,
      newThisMonth: statsData.newThisMonth || 0,
      tutorsCount: statsData.tutorsCount || 0,
      adminsCount: statsData.adminsCount || 0,
      monthlyGrowth: statsData.monthlyGrowth || 0,
    })
  }, [statsResponse, onlineResponse])

  return {
    stats,
    isLoading,
    refresh: mutate
  }
}
