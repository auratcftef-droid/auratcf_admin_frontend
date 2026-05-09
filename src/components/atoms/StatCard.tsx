import { Card, CardContent } from "@/components/ui/card"

interface StatCardProps {
  title: string
  value: string | number
  change?: string
  color?: 'blue' | 'green' | 'purple' | 'orange'
}

export function StatCard({ title, value, change, color = 'blue' }: StatCardProps) {
  const colorClasses = {
    blue: 'text-blue-600',
    green: 'text-green-600',
    purple: 'text-purple-600',
    orange: 'text-orange-600'
  }

  return (
    <Card>
      <CardContent className="p-6">
        <div className="text-sm font-medium text-[hsl(var(--muted-foreground))] mb-2">{title}</div>
        <div className={`text-2xl font-bold ${colorClasses[color]}`}>{value}</div>
        {change && (
          <div className="text-sm text-[hsl(var(--success))] mt-1">{change}</div>
        )}
      </CardContent>
    </Card>
  )
}
