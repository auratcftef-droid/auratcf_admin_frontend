"use client"

import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { 
  User, 
  CreditCard, 
  BookOpen, 
  Video, 
  Activity, 
  Clock,
  CheckCircle,
  AlertCircle,
  Settings
} from "lucide-react"
import { cn } from "@/lib/utils"
import { getComprehensiveProfilePictureUrl } from "@/lib/utils/profilePicture"

interface ActivityItem {
  id: string
  user: string
  userId: string | null
  userRole: string | null
  userEmail: string | null
  action: string
  timestamp: string
  type: "user" | "payment" | "course" | "session" | string
  profilePicture: string | null
  isSystem: boolean
}

interface RecentActivitiesProps {
  activities: ActivityItem[]
}

const getActivityIcon = (type: string, isSystem: boolean) => {
  if (isSystem) return Settings
  switch (type) {
    case "user": 
    case "login": 
    case "registration": return User
    case "payment": return CreditCard
    case "course": 
    case "enrollment": return BookOpen
    case "session": return Video
    case "test": return CheckCircle
    case "error": return AlertCircle
    default: return Activity
  }
}

const getActivityColor = (type: string, isSystem: boolean) => {
  if (isSystem) return "bg-slate-100 text-slate-600"
  switch (type) {
    case "user": 
    case "login": return "bg-blue-100 text-blue-600"
    case "registration": return "bg-green-100 text-green-600"
    case "payment": return "bg-emerald-100 text-emerald-600"
    case "course": return "bg-violet-100 text-violet-600"
    case "session": return "bg-orange-100 text-orange-600"
    case "test": return "bg-pink-100 text-pink-600"
    default: return "bg-gray-100 text-gray-600"
  }
}

function ActivityCard({ 
  activity, 
  onViewProfile
}: { 
  activity: ActivityItem
  onViewProfile: (userId: string, userRole: string | null) => void
}) {
  const Icon = getActivityIcon(activity.type, activity.isSystem)
  const iconColorClass = getActivityColor(activity.type, activity.isSystem)
  const avatarUrl = getComprehensiveProfilePictureUrl(activity.userEmail || '', activity.profilePicture || undefined)

  return (
    <div 
      className={cn(
        "flex items-center gap-3 p-3 rounded-xl border bg-card",
        activity.userId ? "cursor-pointer" : ""
      )}
      onClick={() => activity.userId && onViewProfile(activity.userId, activity.userRole)}
    >
      {/* Avatar or System Icon */}
      {activity.isSystem ? (
        <div className={cn("h-10 w-10 rounded-full flex items-center justify-center shrink-0", iconColorClass)}>
          <Icon className="h-5 w-5" />
        </div>
      ) : (
        <Avatar className="h-10 w-10 shrink-0 border-2 border-background shadow-sm">
          <AvatarImage 
            src={avatarUrl || undefined} 
            alt={activity.user}
            className="object-cover"
          />
          <AvatarFallback className={cn("text-sm font-medium", iconColorClass)}>
            {activity.user.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>
      )}

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className="text-sm text-foreground">
          <span className="font-semibold">{activity.user}</span>{" "}
          <span className="text-muted-foreground">{activity.action}</span>
        </p>
        <div className="flex items-center gap-1.5 mt-0.5">
          <Clock className="h-3 w-3 text-muted-foreground" />
          <p className="text-xs text-muted-foreground">{activity.timestamp}</p>
        </div>
      </div>

    </div>
  )
}

export function RecentActivities({ activities }: RecentActivitiesProps) {
  const router = useRouter()

  const handleViewProfile = (userId: string, userRole: string | null) => {
    // ADMIN goes to own profile page, others go to user detail page
    if (userRole === 'ADMIN') {
      router.push('/profile')
    } else {
      router.push(`/users/${userId}/profile`)
    }
  }

  const recentActivities = activities.slice(0, 5)

  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold">Activité Récente</CardTitle>
        <CardDescription className="text-xs">Derniers événements et actions</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
            {recentActivities.length === 0 ? (
              <div className="text-center py-6 text-muted-foreground">
                <Activity className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">Aucune activité récente</p>
              </div>
            ) : (
              recentActivities.map((activity) => (
                <ActivityCard 
                  key={activity.id} 
                  activity={activity} 
                  onViewProfile={handleViewProfile}
                />
              ))
            )}
          </div>
        </CardContent>
    </Card>
  )
}
