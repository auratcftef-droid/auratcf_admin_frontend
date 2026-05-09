import { useUserStats } from "./useUserStats"
import { useUserList } from "./useUserList"
import apiClient from "@/lib/api-client"

export function useUsersData() {
  const userStats = useUserStats()
  const userList = useUserList()

  // Combined refresh function
  const refresh = () => {
    userStats.refresh()
    userList.refresh()
  }

  return {
    // Data
    stats: userStats.stats,
    users: userList.users,
    paginationData: userList.paginationData,
    
    // Filters and state
    filters: userList.filters,
    
    // Loading and actions
    isLoading: userStats.isLoading && userList.isLoading,
    isLoadingStats: userStats.isLoading,
    isLoadingUsers: userList.isLoading,
    refresh,
    actions: {
      handleDeleteUser: async (id: string) => {
        try {
          await apiClient.delete(`/admin/users/${id}`)
          refresh()
          return { success: true }
        } catch (error) {
          console.error('Failed to delete user:', error)
          return { success: false, error }
        }
      },
      handleToggleStatus: async (id: string, currentStatus: string) => {
        const newStatus = currentStatus === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE'
        try {
          await apiClient.patch(`/admin/users/${id}/status`, { status: newStatus })
          refresh()
          return { success: true }
        } catch (error) {
          console.error('Failed to update user status:', error)
          return { success: false, error }
        }
      },
      refresh
    }
  }
}
