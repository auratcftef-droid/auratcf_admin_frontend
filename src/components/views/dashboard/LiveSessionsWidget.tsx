import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Video } from "lucide-react"

interface LiveSessionsWidgetProps {
  sessions: any[]
  count: number
}

export function LiveSessionsWidget({ sessions, count }: LiveSessionsWidgetProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Video className="w-5 h-5" />
          Live Sessions
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-center">
          <div className="text-3xl font-bold text-[hsl(var(--primary))]">{count}</div>
          <p className="text-[hsl(var(--muted-foreground))]">Active Sessions</p>
        </div>
      </CardContent>
    </Card>
  )
}
