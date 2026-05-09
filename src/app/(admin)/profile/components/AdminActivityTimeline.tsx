"use client"

import { 
  UserPlus, 
  BookOpen, 
  Settings, 
  Shield, 
  Trash2, 
  Edit3,
  CheckCircle,
  AlertCircle,
  Clock
} from "lucide-react"
import { useLanguage } from "@/components/shared/providers/language-provider"
import styles from "./AdminActivityTimeline.module.css"

interface Activity {
  id: string
  type: "user" | "content" | "settings" | "moderation" | "delete" | "update"
  action: string
  target?: string
  timestamp: string
}

interface AdminActivityTimelineProps {
  activities: Activity[]
  maxItems?: number
}

export default function AdminActivityTimeline({ 
  activities, 
  maxItems = 10 
}: AdminActivityTimelineProps) {
  const { t } = useLanguage()

  const getActivityIcon = (type: Activity["type"]) => {
    switch (type) {
      case "user":
        return { Icon: UserPlus, color: styles.blue }
      case "content":
        return { Icon: BookOpen, color: styles.emerald }
      case "settings":
        return { Icon: Settings, color: styles.amber }
      case "moderation":
        return { Icon: Shield, color: styles.violet }
      case "delete":
        return { Icon: Trash2, color: styles.rose }
      case "update":
        return { Icon: Edit3, color: styles.cyan }
      default:
        return { Icon: CheckCircle, color: styles.slate }
    }
  }

  const formatTimeAgo = (timestamp: string) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return t("À l'instant", "Just now")
    if (diffMins < 60) return t(`Il y a ${diffMins} min`, `${diffMins}m ago`)
    if (diffHours < 24) return t(`Il y a ${diffHours}h`, `${diffHours}h ago`)
    if (diffDays < 7) return t(`Il y a ${diffDays} jours`, `${diffDays}d ago`)
    return date.toLocaleDateString("fr-FR", { day: "2-digit", month: "short" })
  }

  const displayActivities = activities.slice(0, maxItems)

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>{t("Activité Récente", "Recent Activity")}</h3>
      
      <div className={styles.timeline}>
        {displayActivities.length === 0 ? (
          <div className={styles.emptyState}>
            <Clock className={styles.emptyIcon} />
            <p className={styles.emptyText}>{t("Aucune activité récente", "No recent activity")}</p>
          </div>
        ) : (
          displayActivities.map((activity, index) => {
            const { Icon, color } = getActivityIcon(activity.type)
            const isLast = index === displayActivities.length - 1

            return (
              <div key={activity.id} className={styles.timelineItem}>
                <div className={styles.timelineLeft}>
                  <div className={`${styles.iconWrapper} ${color}`}>
                    <Icon className={styles.icon} />
                  </div>
                  {!isLast && <div className={styles.timelineLine} />}
                </div>
                
                <div className={styles.timelineContent}>
                  <p className={styles.actionText}>
                    {activity.action}
                    {activity.target && (
                      <span className={styles.targetText}> {activity.target}</span>
                    )}
                  </p>
                  <span className={styles.timestamp}>{formatTimeAgo(activity.timestamp)}</span>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
