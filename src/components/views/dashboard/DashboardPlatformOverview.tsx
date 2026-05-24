"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Users, UserCheck, BookOpen, FileText } from "lucide-react"

interface DashboardPlatformOverviewProps {
  onlineUsersCount: number
  totalUsers: number
  totalCourses: number
  totalTests: number
}

export function DashboardPlatformOverview({
  onlineUsersCount,
  totalUsers,
  totalCourses,
  totalTests,
}: DashboardPlatformOverviewProps) {
  const items = [
    {
      label: "UTILISATEURS EN LIGNE",
      sub: "Présence temps réel",
      value: String(onlineUsersCount),
      icon: UserCheck,
      accent: "border-t-muted-foreground/30",
    },
    {
      label: "TOTAL INSCRITS",
      sub: "Membres de la plateforme",
      value: String(totalUsers),
      icon: Users,
      accent: "border-t-muted-foreground/30",
    },
    {
      label: "COURS DISPONIBLES",
      sub: "Publiés",
      value: String(totalCourses),
      icon: BookOpen,
      accent: "border-t-muted-foreground/30",
    },
    {
      label: "TESTS CREES",
      sub: "Évaluations publiées",
      value: String(totalTests),
      icon: FileText,
      accent: "border-t-muted-foreground/30",
    },
  ]

  return (
    <section className="space-y-3">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#2ECC71]">Plateforme</p>
        <h3 className="text-xl font-black uppercase tracking-tight text-foreground">Vue d&apos;ensemble</h3>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {items.map((item) => (
          <Card key={item.label} className={`overflow-hidden border border-border/80 border-t-2 shadow-sm ${item.accent}`}>
            <CardContent className="p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">{item.label}</span>
                <item.icon className="h-4 w-4 text-muted-foreground" aria-hidden />
              </div>
              <p className="text-4xl font-semibold tabular-nums tracking-tight text-foreground">{item.value}</p>
              <p className="text-xs text-muted-foreground">{item.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  )
}
