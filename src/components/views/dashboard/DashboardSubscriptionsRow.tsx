"use client"

import { Card, CardContent } from "@/components/ui/card"
import { CreditCard, Percent, Wallet, Layers } from "lucide-react"
import { cn } from "@/lib/utils"

interface DashboardSubscriptionsRowProps {
  businessMetrics: {
    monthlyRevenue: string | null
    revenueCurrency: string
    revenueGrowth: number
    newSubscribers: number
    conversionRate: number
    activePlans: number
  }
}

export function DashboardSubscriptionsRow({ businessMetrics }: DashboardSubscriptionsRowProps) {
  const rev = businessMetrics.monthlyRevenue || "0"
  const currency = businessMetrics.revenueCurrency || "FCFA"
  const growth = businessMetrics.revenueGrowth || 0

  const items = [
    {
      title: "Nouveaux abonnés",
      value: businessMetrics.newSubscribers,
      footer: "Cette période",
      icon: Layers,
      bar: "from-emerald-500 to-teal-400",
    },
    {
      title: "Taux de conversion",
      value: `${businessMetrics.conversionRate}%`,
      footer: "Essai → payant",
      icon: Percent,
      bar: "from-sky-500 to-blue-500",
    },
    {
      title: "Revenu mensuel",
      value: `${rev} ${currency}`,
      footer: growth !== 0 ? `${growth > 0 ? "+" : ""}${growth}%` : "Évolution",
      icon: Wallet,
      bar: "from-violet-500 to-purple-500",
    },
    {
      title: "Plans actifs",
      value: businessMetrics.activePlans,
      footer: "Abonnements en cours",
      icon: CreditCard,
      bar: "from-amber-500 to-orange-500",
    },
  ]

  return (
    <section className="space-y-3">
      <div>
        <h3 className="text-lg font-semibold text-foreground">Abonnements & revenus</h3>
        <p className="text-sm text-muted-foreground">Indicateurs commerciaux agrégés</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {items.map((item) => (
          <Card key={item.title} className="overflow-hidden border-border/80">
            <div className={cn("h-1 bg-gradient-to-r", item.bar)} />
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-medium text-muted-foreground">{item.title}</p>
                <item.icon className="h-4 w-4 shrink-0 text-muted-foreground" />
              </div>
              <p className="mt-2 text-2xl font-bold tabular-nums text-foreground">{item.value}</p>
              <p className="mt-1 text-xs text-muted-foreground">{item.footer}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  )
}
