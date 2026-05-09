"use client"

import { useState } from "react"
import { Lock, Smartphone, Globe, LogOut, AlertTriangle } from "lucide-react"
import { useLanguage } from "@/components/shared/providers/language-provider"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import styles from "./AdminSecuritySection.module.css"

interface Session {
  id: string
  ip: string
  userAgent: string
  createdAt: string
  lastActive: string
  isCurrent?: boolean
}

interface AdminSecuritySectionProps {
  sessions: Session[]
  has2FA: boolean
  onPasswordChange: (currentPassword: string, newPassword: string) => void
  on2FAToggle: (enabled: boolean) => void
  onLogoutSession: (sessionId: string) => void
  onLogoutAll: () => void
}

export default function AdminSecuritySection({
  sessions,
  has2FA,
  onPasswordChange,
  on2FAToggle,
  onLogoutSession,
  onLogoutAll,
}: AdminSecuritySectionProps) {
  const { t } = useLanguage()
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPasswordChange, setShowPasswordChange] = useState(false)

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (newPassword !== confirmPassword) {
      return
    }
    onPasswordChange(currentPassword, newPassword)
    setCurrentPassword("")
    setNewPassword("")
    setConfirmPassword("")
    setShowPasswordChange(false)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>{t("Sécurité", "Security")}</h3>

      <div className={styles.securityGrid}>
        {/* Password Change Card */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <div className={`${styles.iconWrapper} ${styles.blueIcon}`}>
              <Lock className={styles.icon} />
            </div>
            <div>
              <h4 className={styles.cardTitle}>{t("Mot de passe", "Password")}</h4>
              <p className={styles.cardDescription}>
                {t("Changez votre mot de passe régulièrement", "Change your password regularly")}
              </p>
            </div>
          </div>

          {showPasswordChange ? (
            <form onSubmit={handlePasswordSubmit} className={styles.passwordForm}>
              <div className={styles.formField}>
                <Label htmlFor="currentPassword">{t("Mot de passe actuel", "Current Password")}</Label>
                <Input
                  id="currentPassword"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className={styles.input}
                />
              </div>
              <div className={styles.formField}>
                <Label htmlFor="newPassword">{t("Nouveau mot de passe", "New Password")}</Label>
                <Input
                  id="newPassword"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className={styles.input}
                />
              </div>
              <div className={styles.formField}>
                <Label htmlFor="confirmPassword">{t("Confirmer", "Confirm")}</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={styles.input}
                />
              </div>
              <div className={styles.formActions}>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowPasswordChange(false)}
                  className={styles.cancelButton}
                >
                  {t("Annuler", "Cancel")}
                </Button>
                <Button type="submit" className={styles.saveButton}>
                  {t("Mettre à jour", "Update")}
                </Button>
              </div>
            </form>
          ) : (
            <Button
              onClick={() => setShowPasswordChange(true)}
              variant="outline"
              className={styles.actionButton}
            >
              {t("Changer le mot de passe", "Change Password")}
            </Button>
          )}
        </div>

        {/* 2FA Card */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <div className={`${styles.iconWrapper} ${styles.emeraldIcon}`}>
              <Smartphone className={styles.icon} />
            </div>
            <div>
              <h4 className={styles.cardTitle}>{t("Authentification 2FA", "2FA Authentication")}</h4>
              <p className={styles.cardDescription}>
                {t("Sécurisez votre compte", "Secure your account")}
              </p>
            </div>
          </div>

          <div className={styles.toggleRow}>
            <span className={styles.toggleLabel}>
              {has2FA ? t("Activé", "Enabled") : t("Désactivé", "Disabled")}
            </span>
            <Switch
              checked={has2FA}
              onCheckedChange={on2FAToggle}
            />
          </div>
        </div>

        {/* Active Sessions Card */}
        <div className={`${styles.card} ${styles.fullWidth}`}>
          <div className={styles.cardHeader}>
            <div className={`${styles.iconWrapper} ${styles.violetIcon}`}>
              <Globe className={styles.icon} />
            </div>
            <div className={styles.sessionHeaderText}>
              <h4 className={styles.cardTitle}>{t("Sessions actives", "Active Sessions")}</h4>
              <p className={styles.cardDescription}>
                {t("Gérez vos sessions", "Manage your sessions")}
              </p>
            </div>
            <Button
              onClick={onLogoutAll}
              variant="destructive"
              size="sm"
              className={styles.logoutAllButton}
            >
              <LogOut className={styles.logoutIcon} />
              {t("Tout déconnecter", "Logout All")}
            </Button>
          </div>

          <div className={styles.sessionsList}>
            {sessions.length === 0 ? (
              <div className={styles.emptyState}>
                <AlertTriangle className={styles.emptyIcon} />
                <p>{t("Aucune session active", "No active sessions")}</p>
              </div>
            ) : (
              sessions.map((session) => (
                <div key={session.id} className={styles.sessionItem}>
                  <div className={styles.sessionInfo}>
                    <div className={styles.sessionDetails}>
                      <span className={styles.sessionIp}>{session.ip}</span>
                      {session.isCurrent && (
                        <span className={styles.currentBadge}>{t("Actuelle", "Current")}</span>
                      )}
                    </div>
                    <p className={styles.sessionAgent}>{session.userAgent}</p>
                    <p className={styles.sessionTime}>
                      {t("Dernier accès", "Last access")}: {formatDate(session.lastActive)}
                    </p>
                  </div>
                  {!session.isCurrent && (
                    <Button
                      onClick={() => onLogoutSession(session.id)}
                      variant="ghost"
                      size="sm"
                      className={styles.logoutButton}
                    >
                      <LogOut className={styles.logoutIconSmall} />
                    </Button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
