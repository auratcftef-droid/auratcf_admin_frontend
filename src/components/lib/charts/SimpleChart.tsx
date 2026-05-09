import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface SimpleChartProps {
  title: string
  data: number[]
  labels: string[]
  height?: number
  color?: string
}

export function SimpleChart({ title, data, labels, height = 200, color = '#3b82f6' }: SimpleChartProps) {
  const maxValue = Math.max(...data, 1)

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex items-end justify-between" style={{ height: `${height}px` }}>
            {data.map((value, index) => (
              <div key={index} className="flex flex-col items-center flex-1">
                <div className="w-full flex items-end justify-center" style={{ height: `${height - 40}px` }}>
                  <div
                    className="w-full rounded-t"
                    style={{ 
                      height: `${(value / maxValue) * 100}%`,
                      backgroundColor: color
                    }}
                  />
                </div>
                <span className="text-xs text-[hsl(var(--foreground))]0 mt-1">{labels[index]}</span>
              </div>
            ))}
          </div>
          <div className="text-center text-sm text-[hsl(var(--muted-foreground))]">
            Total: {data.reduce((sum, val) => sum + val, 0)}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
