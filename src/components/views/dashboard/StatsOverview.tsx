import { Card, CardContent } from "@/components/ui/card"
import type { LucideIcon } from "lucide-react"
import { TrendingUp, TrendingDown, Users, DollarSign, Target, Activity } from "lucide-react"
import { cn } from "@/lib/utils"

interface StatsOverviewProps {
  stats: any
  businessMetrics: any
}

interface StatsCardProps {
  title: string
  value: string | number
  change: number
  icon: LucideIcon
  trend?: "up" | "down"
}

const StatsCard: React.FC<StatsCardProps> = ({ title, value, change, icon: Icon, trend = "up" }) => {
  const isPositive = trend === "up"
  
  return (
    <div>
      <Card className="overflow-hidden hover:shadow-md transition-all duration-300 group">
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">{title}</p>
              <h3 className="text-2xl font-bold tracking-tight">{value}</h3>
            </div>
            <div className={cn(
              "p-2 rounded-full transition-colors group-hover:scale-110",
              isPositive ? "bg-emerald-500/10" : "bg-red-500/10"
            )}>
              <Icon className={cn(
                "h-5 w-5",
                isPositive ? "text-emerald-500" : "text-red-500"
              )} />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2">
            {isPositive ? (
              <TrendingUp className="h-4 w-4 text-emerald-500" />
            ) : (
              <TrendingDown className="h-4 w-4 text-red-500" />
            )}
            <span className={cn(
              "text-sm font-medium",
              isPositive ? "text-emerald-500" : "text-red-500"
            )}>
              {change > 0 ? "+" : ""}{change}%
            </span>
            <span className="text-sm text-muted-foreground">vs mois dernier</span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export function StatsOverview({ stats, businessMetrics }: StatsOverviewProps) {
  const overviewStats = [
    { 
      title: 'Utilisateurs actifs', 
      value: stats.activeUsers || 0, 
      change: stats.activeUsersGrowth || 0, 
      icon: Users,
      trend: (stats.activeUsersGrowth || 0) >= 0 ? "up" as const : "down" as const
    },
    { 
      title: 'Revenu mensuel', 
      value: `$${(businessMetrics.monthlyRevenue || 0).toLocaleString()}`, 
      change: businessMetrics.revenueGrowth || 0, 
      icon: DollarSign,
      trend: (businessMetrics.revenueGrowth || 0) >= 0 ? "up" as const : "down" as const
    },
    { 
      title: 'Nouveaux abonnés', 
      value: businessMetrics.newSubscribers || 0, 
      change: businessMetrics.subscriberGrowth || 0, 
      icon: Target,
      trend: (businessMetrics.subscriberGrowth || 0) >= 0 ? "up" as const : "down" as const
    },
    { 
      title: 'Taux de conversion', 
      value: `${businessMetrics.conversionRate || 0}%`, 
      change: businessMetrics.conversionGrowth || 0, 
      icon: Activity,
      trend: (businessMetrics.conversionGrowth || 0) >= 0 ? "up" as const : "down" as const
    }
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {overviewStats.map((stat, index) => (
        <StatsCard 
          key={index} 
          title={stat.title}
          value={stat.value}
          change={stat.change}
          icon={stat.icon}
          trend={stat.trend}
        />
      ))}
    </div>
  )
}
