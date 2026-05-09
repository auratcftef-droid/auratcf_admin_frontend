"use client"

import { useState } from "react"
import { User, Edit3, Lock, Activity } from "lucide-react"
import { useLanguage } from "@/components/shared/providers/language-provider"
import styles from "./AdminProfileTabs.module.css"

type TabId = "overview" | "edit" | "security" | "activity"

interface AdminProfileTabsProps {
  activeTab: TabId
  onTabChange: (tab: TabId) => void
  children: React.ReactNode
}

const tabs = [
  { id: "overview" as TabId, label: "Aperçu", labelEn: "Overview", icon: User },
  { id: "edit" as TabId, label: "Modifier", labelEn: "Edit", icon: Edit3 },
  { id: "security" as TabId, label: "Sécurité", labelEn: "Security", icon: Lock },
  { id: "activity" as TabId, label: "Activité", labelEn: "Activity", icon: Activity },
]

export default function AdminProfileTabs({
  activeTab,
  onTabChange,
  children,
}: AdminProfileTabsProps) {
  const { t, language } = useLanguage()

  return (
    <div className={styles.container}>
      {/* Tab Navigation */}
      <div className={styles.tabContainer}>
        <div className={styles.tabList}>
          {tabs.map((tab) => {
            const Icon = tab.icon
            const isActive = activeTab === tab.id

            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`${styles.tab} ${isActive ? styles.activeTab : styles.inactiveTab}`}
              >
                <Icon className={`${styles.tabIcon} ${isActive ? styles.activeIcon : styles.inactiveIcon}`} />
                <span>{language === "fr" ? tab.label : tab.labelEn}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Tab Content */}
      <div className={styles.content}>
        {children}
      </div>
    </div>
  )
}

export type { TabId }
