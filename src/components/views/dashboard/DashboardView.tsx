"use client"

import UnifiedLoading from "@/components/shared/loading/UnifiedLoading"
import { DashboardHero } from "./DashboardHero"
import { DashboardPlatformOverview } from "./DashboardPlatformOverview"
import { DashboardEngagementRow } from "./DashboardEngagementRow"
import { DashboardContentManagement } from "./DashboardContentManagement"
import { DashboardLiveSessionsPanel } from "./DashboardLiveSessionsPanel"
import { DashboardSubscriptionsRow } from "./DashboardSubscriptionsRow"
import { DashboardRecentPayments } from "./DashboardRecentPayments"
import { RevenueChart } from "./RevenueChart"
import { TeachingPerformance } from "./TeachingPerformance"
import { TopInstructors } from "./TopInstructors"

export interface DashboardViewProps {
  stats: any
  engagementDerived: number
  onlineUsersCount: number
  liveSessions: any[]
  liveSessionsCount: number
  upcomingSessions: any[]
  pastSessions: any[]
  businessMetrics: any
  teachingStats: any
  allContent: any[]
  activities: any[]
  recentPayments: any[]
  courseFilter: "Tous" | "Publiés" | "Brouillons"
  setCourseFilter: (filter: "Tous" | "Publiés" | "Brouillons") => void
  teachingPeriod: "7d" | "30d"
  setTeachingPeriod: (period: "7d" | "30d") => void
  isLoading: boolean
}

export function DashboardView({
  stats,
  engagementDerived,
  onlineUsersCount,
  liveSessions,
  liveSessionsCount,
  upcomingSessions,
  pastSessions,
  businessMetrics,
  teachingStats,
  allContent,
  activities,
  recentPayments,
  courseFilter,
  setCourseFilter,
  teachingPeriod,
  setTeachingPeriod,
  isLoading,
}: DashboardViewProps) {
  if (isLoading) {
    return <UnifiedLoading />
  }

  return (
    <div className="dashboard-view mx-auto max-w-[1600px] space-y-10 px-4 py-6 md:px-6 md:py-8">
      <DashboardHero />

      <DashboardPlatformOverview
        onlineUsersCount={onlineUsersCount}
        totalUsers={stats.totalUsers ?? 0}
        totalCourses={stats.totalCourses ?? 0}
        totalTests={stats.totalTests ?? 0}
      />

      <DashboardEngagementRow
        totalStudents={stats.totalStudents ?? 0}
        totalUsers={stats.totalUsers ?? 0}
        onlineUsersCount={onlineUsersCount}
        engagementDerived={engagementDerived}
        successRate={stats.successRate ?? 0}
        userGrowthRate={stats.userGrowthRate ?? 0}
      />

      <DashboardContentManagement
        allContent={allContent}
        courseFilter={courseFilter}
        setCourseFilter={setCourseFilter}
        activities={activities}
      />

      <DashboardLiveSessionsPanel
        sessions={liveSessions}
        sessionsCount={liveSessionsCount}
        upcomingSessions={upcomingSessions}
        pastSessions={pastSessions}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <TeachingPerformance stats={teachingStats} period={teachingPeriod} onPeriodChange={setTeachingPeriod} />
        <TopInstructors instructors={teachingStats.topInstructors} />
      </div>

      <DashboardSubscriptionsRow businessMetrics={businessMetrics} />

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <RevenueChart metrics={businessMetrics} />
        </div>
        <div className="lg:col-span-2">
          <DashboardRecentPayments payments={recentPayments} />
        </div>
      </div>
    </div>
  )
}
