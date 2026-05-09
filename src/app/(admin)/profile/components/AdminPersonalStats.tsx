"use client"

import { Activity, Globe, ShieldCheck } from "lucide-react"
import { useLanguage } from "@/components/shared/providers/language-provider"
import styles from "./AdminPersonalStats.module.css"

interface AdminPersonalStatsProps {
  stats: {
    totalActions: number
    sessionsCount: number
    contentModerated: number
  }
}

export default function AdminPersonalStats({ stats }: AdminPersonalStatsProps) {
  const { t } = useLanguage()

  const personalCards = [
    {
      icon: Activity,
      label: t("Actions effectuées", "Actions performed"),
      value: stats.totalActions,
      color: "violet",
      iconWrapper: "iconWrapper violet",
    },
    {
      icon: Globe,
      label: t("Sessions actives", "Active sessions"),
      value: stats.sessionsCount,
      color: "cyan",
      iconWrapper: "iconWrapper cyan",
    },
    {
      icon: ShieldCheck,
      label: t("Contenu modéré", "Content moderated"),
      value: stats.contentModerated,
      color: "orange",
      iconWrapper: "iconWrapper orange",
    },
  ]

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>{t("Mon Activité", "My Activity")}</h3>
      
      <div className={styles.statsGrid}>
        {personalCards.map((card, index) => (
          <div key={index} className={styles.card}>
            <div className={styles.cardContent}>
              <div className={`${styles.iconWrapper} ${card.iconWrapper}`}>
                <card.icon className={styles.icon} />
              </div>
              <div className={styles.textContent}>
                <span className={styles.value}>{card.value}</span>
                <span className={styles.label}>{card.label}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
