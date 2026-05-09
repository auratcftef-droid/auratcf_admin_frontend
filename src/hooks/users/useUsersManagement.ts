import { useState, useEffect } from "react"
import useSWR from 'swr'
import { userService } from "@/services/userService"
import { useAuth } from "@/contexts/AuthContext"
import { EnhancedUser, UserPaginationData, UserStats } from "@/types/user"

export function useUsersManagement() {
  const { isAuthenticated, isAdmin } = useAuth()
  
  const [searchTerm, setSearchTerm] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(20)
  const [viewMode, setViewMode] = useState<'students' | 'all' | 'tutors' | 'admins'>('students')

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm)
    }, 500)
    return () => clearTimeout(timer)
  }, [searchTerm])

  const [users, setUsers] = useState<EnhancedUser[]>([])
  const [paginationData, setPaginationData] = useState<UserPaginationData>({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0
  })

  const [stats, setStats] = useState<UserStats>({
    totalStudents: 0,
    activeStudents: 0,
    averageProgress: 0,
    totalEnrollments: 0,
    completedCourses: 0,
    eligibleTCF: 0,
    totalUsers: 0,
    onlineUsers: 0,
    premiumSubscribers: 0,
    averageScore: 0,
    newThisMonth: 0,
    tutorsCount: 0,
    adminsCount: 0,
    monthlyGrowth: 0
  })

  // Fetch stats 
  const { data: statsData } = useSWR(
    isAuthenticated && isAdmin ? 'user-stats' : null,
    () => userService.getStatistics()
  )

  const getApiParams = () => {
    let roleParam = ''
    switch (viewMode) {
      case 'students': roleParam = 'role=STUDENT&'; break
      case 'tutors': roleParam = 'role=JUNIOR_MANAGER&role=SENIOR_MANAGER&'; break
      case 'admins': roleParam = 'role=ADMIN&'; break
    }
    return `${roleParam}page=${page}&limit=${limit}&search=${debouncedSearch}`
  }

  // Fetch users 
  const { data: userData, isLoading, mutate } = useSWR(
    isAuthenticated && isAdmin ? `users-${viewMode}-${page}-${limit}-${debouncedSearch}` : null,
    () => userService.getUsers(getApiParams())
  )

  useEffect(() => {
    if (statsData?.success && statsData?.data) {
      const data = statsData.data as any
      // Handle different possible structures from the backend API
      const s = data.stats || data
      
      setStats(prev => ({
        ...prev,
        totalStudents: s.students?.total ?? s.totalStudents ?? s.totalUsers ?? 0,
        activeStudents: s.students?.active ?? s.activeStudents ?? s.totalUsers ?? 0,
        averageProgress: s.students?.avgProgress ?? s.averageProgress ?? 0,
        totalEnrollments: s.totalEnrollments ?? 0,
        completedCourses: s.completedCourses ?? 0,
        eligibleTCF: s.students?.eligibleTcf ?? s.eligibleTCF ?? 0,
        totalUsers: s.totalUsers ?? 0,
        onlineUsers: s.onlineUsers ?? 0,
        premiumSubscribers: s.premiumSubscribers ?? 0,
        averageScore: s.averageScore ?? 0,
        newThisMonth: s.newThisMonth ?? 0,
        tutorsCount: s.tutorsCount ?? s.tutors?.total ?? 0,
        adminsCount: s.adminsCount ?? s.admins?.total ?? 0,
        monthlyGrowth: s.monthlyGrowth ?? 0
      }))
    }
  }, [statsData])

  useEffect(() => {
    if (userData?.success && userData?.data) {
      const data = userData.data as any
      const usersList = Array.isArray(data) ? data : (data.users || [])
      setUsers(usersList)
      
      if (userData.pagination) {
        setPaginationData(userData.pagination)
      } else if (data.pagination) {
        setPaginationData(data.pagination)
      }
    }
  }, [userData])

  const handleDeleteUser = async (id: string) => {
    try {
      await userService.deleteUser(id)
      mutate()
      return { success: true }
    } catch (e) {
      return { success: false, error: e }
    }
  }

  const handleToggleStatus = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE'
    try {
      await userService.updateUserStatus(id, newStatus)
      mutate()
      return { success: true }
    } catch (e) {
      return { success: false, error: e }
    }
  }

  return {
    users,
    stats,
    paginationData,
    isLoading,
    filters: {
      searchTerm,
      setSearchTerm,
      page,
      setPage,
      limit,
      setLimit,
      viewMode,
      setViewMode
    },
    actions: {
      handleDeleteUser,
      handleToggleStatus,
      refresh: mutate
    }
  }
}
