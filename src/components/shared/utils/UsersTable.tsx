import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { MoreHorizontal, Eye, Edit, Trash2, MessageSquare } from "lucide-react"
import { getComprehensiveProfilePictureUrl } from "@/lib/utils/profilePicture"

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
  actions: {
    handleDeleteUser: (id: string) => Promise<any>
    handleToggleStatus: (id: string, status: string) => Promise<any>
    refresh: () => void
  }
}

export function UsersTable({ users, paginationData, filters, actions }: UsersTableProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE': return 'bg-green-100 text-green-800'
      case 'INACTIVE': return 'bg-gray-100 text-gray-800'
      case 'SUSPENDED': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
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
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user) => (
            <TableRow key={user.id}>
              <TableCell>
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarImage 
                      src={getComprehensiveProfilePictureUrl(user.email, user.profileImage || undefined)} 
                      alt={`${user.firstName} ${user.lastName}`}
                    />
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
                  <TableCell>{user.progress || 0}%</TableCell>
                </>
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
                  <Button size="sm" variant="ghost" onClick={() => actions.handleDeleteUser(user.id)}>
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
