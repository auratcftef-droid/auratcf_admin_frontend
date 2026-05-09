"use client"

import React from "react"
import { Eye, Edit, Trash2, MessageSquare } from "lucide-react"

import { useLanguage } from "@/components/shared/providers/language-provider"
import type { EnhancedUser } from "@/types/user"
import StatusBadge from "@/components/atoms/StatusBadge"
import OnlineStatusBadge from "@/components/atoms/OnlineStatusBadge"
import SubscriptionBadge from "@/components/atoms/SubscriptionBadge"
import UserAvatar from "@/components/atoms/UserAvatar"
import UserActionsDropdown from "./UserActionsDropdown"
import { getComprehensiveProfilePictureUrl } from '@/lib/utils/profilePicture'

import styles from "./UserTableRow.module.css"

interface UserTableRowProps {
  user: EnhancedUser
  viewMode: "students" | "all" | "tutors" | "admins"
  onView: (user: EnhancedUser) => void
  onEdit: (user: EnhancedUser) => void
  onDelete: (user: EnhancedUser) => void
  onMessage?: (user: EnhancedUser) => void
  onSuspend: (user: EnhancedUser) => void
}

export default function UserTableRow({ user, viewMode, onView, onEdit, onDelete, onMessage, onSuspend }: UserTableRowProps) {
  const { t } = useLanguage()

  const showStudentColumns = viewMode === "students" || viewMode === "all"
  const showAvatar = showStudentColumns || viewMode === "tutors" || viewMode === "admins"

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return t("admin.users.roles.admin", "Administrateur")
      case 'SENIOR_MANAGER':
        return t("admin.users.roles.seniorManager", "Manager Senior")
      case 'JUNIOR_MANAGER':
        return t("admin.users.roles.juniorManager", "Manager Junior")
      case 'STUDENT':
        return t("admin.users.roles.student", "Étudiant")
      case 'TUTOR':
        return t("admin.users.roles.tutor", "Tuteur")
      default:
        return role
    }
  }

  return (
    <tr className={styles.row}>
      <td className={styles.cell}>
        <input type="checkbox" className={styles.checkbox} />
      </td>

      <td className={styles.cell}>
        <div className={styles.userInfo}>
          {showAvatar && (
            <UserAvatar
              firstName={user.firstName}
              lastName={user.lastName}
              role={user.role}
              imageUrl={getComprehensiveProfilePictureUrl(user.email, user.profileImage)}
              isOnline={user.isOnline || false}
              size="md"
            />
          )}
          <div className={styles.nameContainer}>
            <div className={styles.name}>
              {user.firstName} {user.lastName}
            </div>
            <div className={styles.email}>{user.email}</div>
          </div>
        </div>
      </td>

      <td className={styles.cell}>
        <div className={styles.roleBadge}>
          {getRoleLabel(user.role)}
        </div>
      </td>

      <td className={styles.cell}>
        <OnlineStatusBadge isOnline={user.isOnline || false} />
      </td>

      {viewMode === 'admins' && (
        <td className={styles.cell}>
          <div className={styles.statNumber}>
            {user._count?.createdLiveSessions || 0}
          </div>
        </td>
      )}
      {viewMode === 'admins' && (
        <td className={styles.cell}>
          <div className={styles.statNumber}>
            {user.oneOnOneSessions || 0}
          </div>
        </td>
      )}
      {viewMode === 'admins' && (
        <td className={styles.cell}>
          <div className={styles.statNumber}>
            {user._count?.createdCourses || 0}
          </div>
        </td>
      )}
      {viewMode === 'admins' && (
        <td className={styles.cell}>
          <div className={styles.statNumber}>
            {user._count?.createdTests || 0}
          </div>
        </td>
      )}
      {viewMode === 'admins' && (
        <td className={styles.cell}>
          <div className={styles.statNumber}>
            {user.tcfTefSimulations || 0}
          </div>
        </td>
      )}

      {showStudentColumns && (
        <td className={styles.cell}>
          {user.role === 'ADMIN' || user.role === 'SENIOR_MANAGER' || user.role === 'JUNIOR_MANAGER'
            ? "__"
            : (user.level || "A1")
          }
        </td>
      )}
      {showStudentColumns && (
        <td className={styles.cell}>
          {user.role === 'ADMIN' || user.role === 'SENIOR_MANAGER' || user.role === 'JUNIOR_MANAGER' 
            ? "__" 
            : (user.language || "French")
          }
        </td>
      )}
      {showStudentColumns && (
        <td className={styles.cell}>
          <div className={styles.progressContainer}>
            <div className={styles.progressBar}>
              <div className={styles.progressFill} style={{ width: `${user.progress || 0}%` }} />
            </div>
            <span className={styles.progressText}>{user.progress || 0}%</span>
          </div>
        </td>
      )}
      {showStudentColumns && (
        <td className={styles.cell}>
          <span className={styles.mono}>{user.completedTests || 0}</span>
        </td>
      )}

      <td className={styles.cell}>
        {user.role === 'ADMIN' || user.role === 'SENIOR_MANAGER' || user.role === 'JUNIOR_MANAGER'
          ? "__"
          : <SubscriptionBadge subscription={user.subscription} role={user.role} />
        }
      </td>

      <td className={styles.cell}>
        <span className={styles.date}>
          {user.lastActivity ? new Date(user.lastActivity).toLocaleDateString('fr-FR', {
            day: '2-digit',
            month: '2-digit', 
            year: 'numeric'
          }) : new Date(user.createdAt).toLocaleDateString('fr-FR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
          })}
        </span>
      </td>

      <td className={styles.cell}>
        <UserActionsDropdown
          user={user}
          viewMode={viewMode}
          onView={onView}
          onMessage={onMessage || (() => {})}
          onSuspend={onSuspend}
        />
      </td>
    </tr>
  )
}

