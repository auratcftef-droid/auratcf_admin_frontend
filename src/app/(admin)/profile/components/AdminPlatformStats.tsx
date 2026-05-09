"use client"

import { Users, UserCog, BookOpen, TrendingUp, TrendingDown } from "lucide-react"
import { useLanguage } from "@/components/shared/providers/language-provider"
import styles from "./AdminPlatformStats.module.css"

interface AdminPlatformStatsProps {
  stats: {
    totalUsers: number
    activeManagers: number
    contentCreated: number
    monthlyGrowth: number
  }
}

export default function AdminPlatformStats({ stats }: AdminPlatformStatsProps) {
  const { t } = useLanguage()

  const formatNumber = (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`
    return num.toString()
  }

  const formatGrowth = (growth: number) => {
    const isPositive = growth >= 0
    const value = Math.abs(growth).toFixed(1)
    return { value, isPositive }
  }

  const statCards = [
    {
      icon: Users,
      label: t("Utilisateurs", "Users"),
      value: formatNumber(stats.totalUsers),
      color: "blue",
      iconWrapper: "iconWrapper blue",
    },
    {
      icon: UserCog,
      label: t("Managers", "Managers"),
      value: formatNumber(stats.activeManagers),
      color: "emerald",
      iconWrapper: "iconWrapper emerald",
    },
    {
      icon: BookOpen,
      label: t("Contenus", "Content"),
      value: formatNumber(stats.contentCreated),
      color: "amber",
      iconWrapper: "iconWrapper amber",
    },
    {
      icon: stats.monthlyGrowth >= 0 ? TrendingUp : TrendingDown,
      label: t("Croissance", "Growth"),
      value: `${formatGrowth(stats.monthlyGrowth).value}%`,
      isGrowth: true,
      isPositive: formatGrowth(stats.monthlyGrowth).isPositive,
      color: stats.monthlyGrowth >= 0 ? "emerald" : "rose",
      iconWrapper: `iconWrapper ${stats.monthlyGrowth >= 0 ? "emerald" : "rose"}`,
    },
  ]

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>{t("Statistiques Plateforme", "Platform Statistics")}</h3>
      
      <div className={styles.platformGrid}>
        {statCards.map((card, index) => (
          <div key={index} className={styles.card}>
            <div className={styles.cardHeader}>
              <div className={`${styles.iconWrapper} ${card.iconWrapper}`}>
                <card.icon className={styles.icon} />
              </div>
              {card.isGrowth && (
                <span className={`${styles.growthBadge} ${card.isPositive ? styles.positive : styles.negative}`}>
                  {card.isPositive ? "+" : "-"}{card.value}
                </span>
              )}
            </div>
            <div className={styles.cardContent}>
              <span className={styles.value}>{card.value}</span>
              <span className={styles.label}>{card.label}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
