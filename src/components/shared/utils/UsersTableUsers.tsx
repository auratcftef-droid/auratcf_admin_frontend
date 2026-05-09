import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { MoreHorizontal, Eye, Edit, Trash2, MessageSquare } from "lucide-react"
import apiClient from "@/lib/api-client"

interface UsersTableProps {
  users: any[]
  paginationData: any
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
  refresh: () => void
}

export function UsersTable({ users, paginationData, filters, refresh }: UsersTableProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE': return 'bg-green-100 text-green-800'
      case 'INACTIVE': return 'bg-gray-100 text-gray-800'
      case 'SUSPENDED': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getSubscriptionColor = (subscription: string, role?: string) => {
    if (role === 'ADMIN' || role === 'JUNIOR_MANAGER' || role === 'SENIOR_MANAGER') {
      return 'bg-gray-100 text-gray-800'
    }

    switch (subscription?.toUpperCase()) {
      case "FREE":
      case "GRATUIT":
        return "bg-green-100 text-green-800"
      case "ESSENTIEL":
      case "ESSENTIAL":
        return "bg-blue-100 text-blue-800"
      case "PREMIUM":
        return "bg-orange-100 text-orange-800"
      case "PRO_PLUS":
        return "bg-purple-100 text-purple-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const handleDeleteUser = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await apiClient.delete(`/admin/users/${id}`)
        refresh()
      } catch (error) {
        console.error('Failed to delete user:', error)
      }
    }
  }

  return (
    <div className="bg-[var(--color-canvas)] rounded-lg shadow">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Status</TableHead>
            {filters.viewMode === 'students' && (
              <>
                <TableHead>Level</TableHead>
                <TableHead>Progress</TableHead>
              </>
            )}
            {filters.viewMode !== 'admins' && (
              <TableHead>Subscription</TableHead>
            )}
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user) => (
            <TableRow key={user.id}>
              <TableCell>
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarImage src={user.profileImage} />
                    <AvatarFallback>
                      {user.firstName?.charAt(0)}{user.lastName?.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-medium">
                      {user.firstName} {user.lastName}
                    </div>
                  </div>
                </div>
              </TableCell>
              <TableCell>{user.email}</TableCell>
              <TableCell>
                <Badge className={getStatusColor(user.status)}>
                  {user.status}
                </Badge>
              </TableCell>
              {filters.viewMode === 'students' && (
                <>
                  <TableCell>{user.level || 'A1'}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="w-16 bg-[var(--color-surface-2)] rounded-full h-2">
                        <div 
                          className="bg-[hsl(var(--primary))] h-2 rounded-full" 
                          style={{ width: `${user.progress || 0}%` }}
                        />
                      </div>
                      <span className="text-sm">{user.progress || 0}%</span>
                    </div>
                  </TableCell>
                </>
              )}
              {filters.viewMode !== 'admins' && (
                <TableCell>
                  <Badge className={getSubscriptionColor(user.subscription, user.role)}>
                    {user.subscription || 'FREE'}
                  </Badge>
                </TableCell>
              )}
              <TableCell>
                <div className="flex items-center gap-2">
                  {(filters.viewMode === 'students' || filters.viewMode === 'all') && (
                    <Button size="sm" variant="ghost">
                      <MessageSquare className="w-4 h-4" />
                    </Button>
                  )}
                  <Button size="sm" variant="ghost">
                    <Eye className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="ghost">
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => handleDeleteUser(user.id)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
