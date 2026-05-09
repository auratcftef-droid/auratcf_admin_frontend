import { DataTable } from "../ui/DataTable"
import { UsersStatsCards } from "../shared/utils/UsersStatsCards"
import { UsersFilters } from "../shared/utils/UsersFilters"
import StatusBadge from "../atoms/StatusBadge"
import SubscriptionBadge from "../atoms/SubscriptionBadge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Eye, Edit, Trash2, MessageSquare } from "lucide-react"
import apiClient from "@/lib/api-client"

interface UsersViewProps {
  users: any[]
  stats: any
  paginationData: any
  isLoading: boolean
  filters: {
    searchTerm: string
    setSearchTerm: (term: string) => void
    page: number
    setPage: (page: number) => void
    limit: number
    setLimit: (limit: number) => void
    viewMode: 'students' | 'all' | 'tutors' | 'admins'
    setViewMode: (mode: 'students' | 'all' | 'tutors' | 'admins') => void
  }
  actions: {
    handleDeleteUser: (id: string) => Promise<any>
    handleToggleStatus: (id: string, status: string) => Promise<any>
    refresh: () => void
  }
}

export function UsersView({
  users,
  stats,
  paginationData,
  isLoading,
  filters,
  actions
}: UsersViewProps) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-[hsl(var(--foreground))]0">Loading users...</div>
      </div>
    )
  }

  return (
    <div className="users-view p-6">
      {/* Stats Cards */}
      <UsersStatsCards stats={stats} viewMode={filters.viewMode} />
      
      {/* Filters */}
      <UsersFilters filters={filters} />
      
      {/* Users Table */}
      <DataTable
        data={users}
        columns={[
          {
            key: 'name',
            label: 'Name',
            render: (value, user) => (
              <div className="flex items-center gap-3">
                <Avatar>
                  <AvatarImage src={user.profileImage} />
                  <AvatarFallback>
                    {user.firstName?.charAt(0)}{user.lastName?.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div className="font-medium">
                  {user.firstName} {user.lastName}
                </div>
              </div>
            )
          },
          { key: 'email', label: 'Email' },
          {
            key: 'status',
            label: 'Status',
            render: (status) => (
              <StatusBadge status={status as 'ACTIVE' | 'INACTIVE' | 'SUSPENDED'} />
            )
          },
          ...(filters.viewMode === 'students' ? [
            { key: 'level', label: 'Level' },
            {
              key: 'progress',
              label: 'Progress',
              render: (progress: any) => (
                <div className="flex items-center gap-2">
                  <div className="w-16 bg-[hsl(var(--muted))] rounded-full h-2">
                    <div 
                      className="bg-[hsl(var(--primary))] h-2 rounded-full" 
                      style={{ width: `${progress || 0}%` }}
                    />
                  </div>
                  <span className="text-sm">{progress || 0}%</span>
                </div>
              )
            }
          ] : []),
          ...(filters.viewMode !== 'admins' ? [{
            key: 'subscription',
            label: 'Subscription',
            render: (subscription: any, user: any) => (
              <SubscriptionBadge 
                subscription={subscription || 'FREE'} 
                role={user.role}
              />
            )
          }] : [])
        ]}
        actions={{
          message: filters.viewMode === 'students' || filters.viewMode === 'all' ? (user) => console.log('Message user:', user) : undefined,
          view: (user) => console.log('View user:', user),
          edit: (user) => console.log('Edit user:', user),
          delete: async (user) => {
            if (window.confirm('Are you sure you want to delete this user?')) {
              try {
                await apiClient.delete(`/admin/users/${user.id}`)
                actions.refresh()
              } catch (error) {
                console.error('Failed to delete user:', error)
              }
            }
          }
        }}
      />
    </div>
  )
}
