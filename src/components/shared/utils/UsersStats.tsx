import { Card, CardContent } from "@/components/ui/card"

interface UsersStatsProps {
  stats: any
  viewMode: 'students' | 'all' | 'tutors' | 'admins'
}

export function UsersStats({ stats, viewMode }: UsersStatsProps) {
  const getStatsForView = () => {
    switch (viewMode) {
      case 'students':
        return [
          { label: 'Total Students', value: stats.totalStudents || 0, color: 'blue' },
          { label: 'Active Students', value: stats.activeStudents || 0, color: 'green' },
          { label: 'Average Progress', value: `${stats.averageProgress || 0}%`, color: 'purple' },
          { label: 'Eligible TCF/TEF', value: stats.eligibleTCF || 0, color: 'orange' }
        ]
      case 'all':
        return [
          { label: 'Total Users', value: stats.totalUsers || 0, color: 'blue' },
          { label: 'Online Users', value: stats.onlineUsers || 0, color: 'green' },
          { label: 'Premium Subscribers', value: stats.premiumSubscribers || 0, color: 'purple' },
          { label: 'New This Month', value: stats.newThisMonth || 0, color: 'orange' }
        ]
      case 'tutors':
        return [
          { label: 'Total Tutors', value: stats.tutorsCount || 0, color: 'blue' },
          { label: 'Average Score', value: `${stats.averageScore || 0}%`, color: 'green' },
          { label: 'Students Managed', value: stats.totalEnrollments || 0, color: 'purple' }
        ]
      case 'admins':
        return [
          { label: 'Total Admins', value: stats.adminsCount || 0, color: 'blue' },
          { label: 'System Health', value: '98%', color: 'green' },
          { label: 'Total Users', value: stats.totalUsers || 0, color: 'purple' }
        ]
      default:
        return []
    }
  }

  const viewStats = getStatsForView()

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {viewStats.map((stat, index) => (
        <Card key={index}>
          <CardContent className="p-6">
            <div className="text-sm font-medium text-[hsl(var(--muted-foreground))]">{stat.label}</div>
            <div className="text-2xl font-bold text-[hsl(var(--foreground))]">{stat.value}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
