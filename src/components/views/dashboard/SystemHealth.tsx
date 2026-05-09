import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

interface SystemHealthProps {
  metrics: {
    apiResponseTime: number
    serverUptime: number
    storageUsage: number
    storageTotal: number
  }
}

export function SystemHealth({ metrics }: SystemHealthProps) {
  const badgeClasses: Record<string, string> = {
    emerald: "text-emerald-600 bg-emerald-500/10 border-emerald-500/20",
    yellow: "text-amber-600 bg-amber-500/10 border-amber-500/20",
    red: "text-red-600 bg-red-500/10 border-red-500/20",
    gray: "text-zinc-600 bg-zinc-500/10 border-zinc-500/20",
  }
  const barClasses: Record<string, string> = {
    emerald: "bg-emerald-500",
    yellow: "bg-amber-500",
    red: "bg-red-500",
    gray: "bg-zinc-400",
  }

  const getHealthStatus = (value: number, type: 'api' | 'uptime' | 'storage') => {
    switch (type) {
      case 'api':
        if (value < 200) return { status: 'Excellent', color: 'emerald' }
        if (value < 500) return { status: 'Bon', color: 'yellow' }
        return { status: 'Lent', color: 'red' }
      case 'uptime':
        if (value > 99.5) return { status: 'Excellent', color: 'emerald' }
        if (value > 99) return { status: 'Bon', color: 'yellow' }
        return { status: 'Problème', color: 'red' }
      case 'storage':
        const percentage = (value / metrics.storageTotal) * 100
        if (percentage < 70) return { status: 'Bon', color: 'emerald' }
        if (percentage < 85) return { status: 'Modéré', color: 'yellow' }
        return { status: 'Critique', color: 'red' }
      default:
        return { status: 'Inconnu', color: 'gray' }
    }
  }

  const apiStatus = getHealthStatus(metrics.apiResponseTime, 'api')
  const uptimeStatus = getHealthStatus(metrics.serverUptime, 'uptime')
  const storageStatus = getHealthStatus(metrics.storageUsage, 'storage')
  const storagePercentage = (metrics.storageUsage / metrics.storageTotal) * 100
  const apiWidth = `${Math.min(100, (500 - metrics.apiResponseTime) / 5)}%`

  return (
    <Card>
      <CardHeader>
        <CardTitle>Santé du Système</CardTitle>
        <CardDescription>Métriques de performance en temps réel</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Temps de réponse API</span>
              <Badge variant="outline" className={badgeClasses[apiStatus.color] || badgeClasses.gray}>
                {apiStatus.status}
              </Badge>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div className={`h-full ${barClasses[apiStatus.color] || barClasses.gray}`} style={{ width: apiWidth }} />
            </div>
            <p className="text-xs text-muted-foreground">{metrics.apiResponseTime}ms moyen</p>
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Disponibilité serveur</span>
              <Badge variant="outline" className={badgeClasses[uptimeStatus.color] || badgeClasses.gray}>
                {uptimeStatus.status}
              </Badge>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div
                className={`h-full ${barClasses[uptimeStatus.color] || barClasses.gray}`}
                style={{ width: `${metrics.serverUptime}%` }}
              />
            </div>
            <p className="text-xs text-muted-foreground">Derniers 30 jours</p>
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Utilisation stockage</span>
              <Badge variant="outline" className={badgeClasses[storageStatus.color] || badgeClasses.gray}>
                {storageStatus.status}
              </Badge>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div
                className={`h-full ${barClasses[storageStatus.color] || barClasses.gray}`}
                style={{ width: `${storagePercentage}%` }}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              {(metrics.storageUsage / 1024).toFixed(1)}GB / {(metrics.storageTotal / 1024).toFixed(1)}GB
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
