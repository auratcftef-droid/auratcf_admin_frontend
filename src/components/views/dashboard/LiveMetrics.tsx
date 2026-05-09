import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

// Live Sales Metrics (inspired by 21st.dev - vaib215/live-sales-dashboard)
interface LiveMetric {
  label: string
  value: string | number
  subtext?: string
}

interface LiveMetricsProps {
  metrics: LiveMetric[]
}

export function LiveMetrics({ metrics }: LiveMetricsProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {metrics.map((metric, index) => (
        <div
          key={index}
          className="p-4 rounded-lg border bg-card hover:shadow-md transition-all duration-300"
        >
          <p className="text-xs font-medium text-muted-foreground mb-1">{metric.label}</p>
          <p className="text-2xl font-bold">{metric.value}</p>
          {metric.subtext && (
            <p className="text-xs text-muted-foreground mt-1">{metric.subtext}</p>
          )}
        </div>
      ))}
    </div>
  )
}
