"use client"

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { TrendingUp, TrendingDown } from "lucide-react"
import { cn } from "@/lib/utils"

interface TeachingPerformanceProps {
  stats: any
  period: "7d" | "30d"
  onPeriodChange: (period: "7d" | "30d") => void
}

const DAYS_7 = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"]

function buildChartData(hours: number[], period: "7d" | "30d") {
  if (period === "7d") {
    return DAYS_7.map((day, i) => ({ label: day, heures: hours[i] ?? 0 }))
  }
  return hours.map((h, i) => ({ label: `J${i + 1}`, heures: h }))
}

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-border bg-background px-3 py-2 shadow-md">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className="text-sm font-bold tabular-nums text-foreground">
        {payload[0].value}<span className="text-xs font-normal text-muted-foreground">h</span>
      </p>
    </div>
  )
}

export function TeachingPerformance({ stats, period, onPeriodChange }: TeachingPerformanceProps) {
  const hours = stats.teachingHours || [0, 0, 0, 0, 0, 0, 0]
  const growth = stats.growth ?? 0
  const total = stats.totalHours ?? 0
  const chartData = buildChartData(hours, period)
  const isPositive = growth >= 0

  return (
    <Card className="border-border/80 overflow-hidden">
      <CardHeader className="flex flex-col gap-3 space-y-0 sm:flex-row sm:items-start sm:justify-between pb-2">
        <div className="space-y-0.5">
          <CardTitle className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
            Performance pedagogique
          </CardTitle>
          <p className="text-2xl font-bold tabular-nums text-foreground">
            {total}<span className="text-base font-medium text-muted-foreground">h</span>
            <span
              className={cn(
                "ml-3 inline-flex items-center gap-1 text-sm font-semibold",
                isPositive ? "text-emerald-600 dark:text-emerald-400" : "text-red-500"
              )}
            >
              {isPositive
                ? <TrendingUp className="h-4 w-4" />
                : <TrendingDown className="h-4 w-4" />}
              {growth > 0 ? "+" : ""}{Math.round(growth * 10) / 10}%
            </span>
          </p>
          <p className="text-xs text-muted-foreground">Heures de session live cumulees</p>
        </div>
        <div className="flex gap-1 rounded-lg border border-border bg-muted/30 p-0.5 self-start">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className={cn(
              "h-7 rounded-md px-3 text-xs",
              period === "7d" && "bg-background shadow-sm text-foreground hover:bg-background"
            )}
            onClick={() => onPeriodChange("7d")}
          >
            7j
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className={cn(
              "h-7 rounded-md px-3 text-xs",
              period === "30d" && "bg-background shadow-sm text-foreground hover:bg-background"
            )}
            onClick={() => onPeriodChange("30d")}
          >
            30j
          </Button>
        </div>
      </CardHeader>
      <CardContent className="px-0 pb-4">
        <ResponsiveContainer width="100%" height={160}>
          <AreaChart data={chartData} margin={{ top: 8, right: 16, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="teachingGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.25} />
                <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
              axisLine={false}
              tickLine={false}
              interval={period === "30d" ? 4 : 0}
            />
            <YAxis
              tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `${v}h`}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ stroke: "hsl(var(--border))", strokeWidth: 1 }} />
            <Area
              type="monotone"
              dataKey="heures"
              stroke="hsl(var(--primary))"
              strokeWidth={2}
              fill="url(#teachingGrad)"
              dot={false}
              activeDot={{ r: 4, strokeWidth: 0, fill: "hsl(var(--primary))" }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
