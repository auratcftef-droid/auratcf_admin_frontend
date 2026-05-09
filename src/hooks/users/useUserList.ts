import { useState, useEffect } from "react"
import useSWR from "swr"
import { useAuth } from "@/contexts/AuthContext"
import apiClient from "@/lib/api-client"
import type { EnhancedUser } from "@/types/user"

interface UserPaginationData {
  page: number
  limit: number
  total: number
  totalPages: number
}

export function useUserList() {
  const { isAuthenticated, isAdmin } = useAuth()
  
  const [searchTerm, setSearchTerm] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(20)
  const [viewMode, setViewMode] = useState<'students' | 'all' | 'tutors' | 'admins'>('all')

  // When switching tabs, reset pagination for predictable results.
  useEffect(() => {
    setPage(1)
  }, [viewMode])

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

  const getApiParams = () => {
    let roleParam = ''
    switch (viewMode) {
      case 'students': roleParam = 'role=STUDENT&'; break
      case 'tutors': roleParam = 'role=JUNIOR_MANAGER&role=SENIOR_MANAGER&'; break
      case 'admins': roleParam = 'role=ADMIN&'; break
    }
    return `${roleParam}page=${page}&limit=${limit}&search=${debouncedSearch}`
  }

  // Use different endpoints for tutors vs other users
  const usersUrl = viewMode === 'tutors' 
    ? `/admin/tutors?${getApiParams()}`
    : `/admin/users?${getApiParams()}`
  const { data: userData, isLoading, mutate } = useSWR(
    isAuthenticated && isAdmin ? usersUrl : null,
    (url: string) => apiClient.get(url),
    {
      keepPreviousData: true,
      revalidateOnFocus: false,
      dedupingInterval: 10_000,
    }
  )

  useEffect(() => {
    if (userData?.success && userData?.data) {
      const data = userData.data as any
      const usersList = Array.isArray(data) ? data : data.users || []
      
      const transformedUsers: EnhancedUser[] = usersList.map((user: any) => ({
        id: user.id,
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email,
        phone: user.phone,
        address: user.address,
        level: user.level || 'A1',
        subscription: user.subscriptionTier || 'FREE',
        language: user.language || 'French',
        progress: user.progress || 0,
        status: user.status || 'ACTIVE',
        lastActivity: user.lastLoginAt || user.lastActivityAt,
        enrollments: user._count?.courseEnrollments || 0,
        testAttempts: user._count?.testAttempts || 0,
        completedTests: user.completedTests || 0,  // ← Added completed tests
        averageScore: user.averageScore || 0,
        createdAt: user.createdAt,
        achievements: user.achievements || [],
        profileImage: user.profileImage,
        role: user.role || 'USER',
        subscriptionTier: user.subscriptionTier,
        lastLoginAt: user.lastLoginAt,
        isOnline: user.isOnline || false,  // ← Added online status
        _count: user._count
      }))

      setUsers(transformedUsers)
      
      const pagination = data.pagination
      if (pagination) {
        setPaginationData(pagination)
      }
    }
  }, [userData])

  return {
    users,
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
    refresh: mutate
  }
}
