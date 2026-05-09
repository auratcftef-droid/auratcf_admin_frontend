import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { GraduationCap } from "lucide-react"

interface TeachingPerformanceProps {
  stats: any
  period: '7d' | '30d'
  onPeriodChange: (period: '7d' | '30d') => void
}

export function TeachingPerformance({ stats, period, onPeriodChange }: TeachingPerformanceProps) {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const hours = stats.teachingHours || [0, 0, 0, 0, 0, 0, 0]
  const maxHours = Math.max(...hours, 1)

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <GraduationCap className="w-5 h-5" />
            Teaching Performance
          </CardTitle>
          <div className="flex gap-2">
            <Button
              variant={period === '7d' ? 'default' : 'outline'}
              size="sm"
              onClick={() => onPeriodChange('7d')}
            >
              7 days
            </Button>
            <Button
              variant={period === '30d' ? 'default' : 'outline'}
              size="sm"
              onClick={() => onPeriodChange('30d')}
            >
              30 days
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex items-end justify-between h-32">
            {days.map((day, index) => (
              <div key={day} className="flex flex-col items-center flex-1">
                <div className="w-full flex items-end justify-center h-24">
                  <div
                    className="w-8 bg-[hsl(var(--primary))] rounded-t"
                    style={{ height: `${(hours[index] / maxHours) * 100}%` }}
                  />
                </div>
                <span className="text-xs text-[hsl(var(--foreground))]0 mt-1">{day}</span>
              </div>
            ))}
          </div>
          <div className="text-center text-sm text-[hsl(var(--muted-foreground))]">
            Total: {stats.totalHours || 0} hours
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
