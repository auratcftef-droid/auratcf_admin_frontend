"use client"

import { Card, CardContent } from "@/components/ui/card"
import { TrendingUp, Users, Radio, BookOpenCheck } from "lucide-react"

interface DashboardEngagementRowProps {
  totalStudents: number
  totalUsers: number
  onlineUsersCount: number
  engagementDerived: number
  successRate: number
  userGrowthRate: number
}

export function DashboardEngagementRow({
  totalStudents,
  totalUsers,
  onlineUsersCount,
  engagementDerived,
  successRate,
  userGrowthRate,
}: DashboardEngagementRowProps) {
  const activeRate =
    totalUsers > 0 ? Math.min(100, Math.round((onlineUsersCount / totalUsers) * 1000) / 10) : 0

  const cards = [
    {
      label: "ELEVES",
      value: String(totalStudents),
      hint: userGrowthRate !== 0 ? `${userGrowthRate > 0 ? "+" : ""}${userGrowthRate}% ce mois` : "Inscrits plateforme",
      icon: Users,
      accent: "border-t-muted-foreground/30",
    },
    {
      label: "PRESENCE EN LIGNE",
      value: `${activeRate}%`,
      hint: `${onlineUsersCount} en ligne / ${totalUsers} membres`,
      icon: Radio,
      accent: "border-t-muted-foreground/30",
    },
    {
      label: "ENGAGEMENT",
      value: `${engagementDerived}%`,
      hint: "Élèves actifs / total utilisateurs",
      icon: TrendingUp,
      accent: "border-t-muted-foreground/30",
    },
    {
      label: "REUSSITE TESTS",
      value: `${Math.round(successRate)}%`,
      hint: "Tentatives réussies sur la période",
      icon: BookOpenCheck,
      accent: "border-t-muted-foreground/30",
    },
  ]

  return (
    <section className="space-y-3">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#2ECC71]">Suivi activité</p>
        <h3 className="text-xl font-black uppercase tracking-tight text-foreground">Engagement</h3>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <Card
            key={c.label}
            className={`overflow-hidden border border-border/80 border-t-2 shadow-sm ${c.accent}`}
          >
            <CardContent className="p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">{c.label}</span>
                <c.icon className="h-4 w-4 text-muted-foreground" aria-hidden />
              </div>
              <p className="text-4xl font-semibold tabular-nums tracking-tight text-foreground">{c.value}</p>
              <p className="text-xs text-muted-foreground">{c.hint}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  )
}
