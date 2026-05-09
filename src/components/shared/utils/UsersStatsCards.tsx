import { StatCard } from "@/components/atoms/StatCard"

interface UsersStatsCardsProps {
  stats: any
  viewMode: 'students' | 'all' | 'tutors' | 'admins'
}

export function UsersStatsCards({ stats, viewMode }: UsersStatsCardsProps) {
  const getStatsForView = () => {
    switch (viewMode) {
      case 'students':
        return [
          { title: 'Total Students', value: stats.totalStudents || 0, color: 'blue' as const },
          { title: 'Active Students', value: stats.activeStudents || 0, color: 'green' as const },
          { title: 'Average Progress', value: `${stats.averageProgress || 0}%`, color: 'purple' as const },
          { title: 'Eligible TCF/TEF', value: stats.eligibleTCF || 0, color: 'orange' as const }
        ]
      case 'all':
        return [
          { title: 'Total Users', value: stats.totalUsers || 0, color: 'blue' as const },
          { title: 'Online Users', value: stats.onlineUsers || 0, color: 'green' as const },
          { title: 'Premium Subscribers', value: stats.premiumSubscribers || 0, color: 'purple' as const },
          { title: 'New This Month', value: stats.newThisMonth || 0, color: 'orange' as const }
        ]
      case 'tutors':
        return [
          { title: 'Total Tutors', value: stats.tutorsCount || 0, color: 'blue' as const },
          { title: 'Average Score', value: `${stats.averageScore || 0}%`, color: 'green' as const },
          { title: 'Students Managed', value: stats.totalEnrollments || 0, color: 'purple' as const }
        ]
      case 'admins':
        return [
          { title: 'Total Admins', value: stats.adminsCount || 0, color: 'blue' as const },
          { title: 'System Health', value: '98%', color: 'green' as const },
          { title: 'Total Users', value: stats.totalUsers || 0, color: 'purple' as const }
        ]
      default:
        return []
    }
  }

  const viewStats = getStatsForView()

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {viewStats.map((stat, index) => (
        <StatCard
          key={index}
          title={stat.title}
          value={stat.value}
          color={stat.color}
        />
      ))}
    </div>
  )
}
