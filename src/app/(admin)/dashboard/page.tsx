"use client"

import { DashboardView } from "@/components/views/dashboard/DashboardView"
import { useDashboardData } from "@/hooks/dashboard/useDashboardData"

export default function DashboardPage() {
  const dashboardData = useDashboardData()

  return <DashboardView {...dashboardData} />
}
