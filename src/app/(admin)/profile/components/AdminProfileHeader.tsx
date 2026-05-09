"use client"

import { useState } from "react"
import { Mail, Phone, MapPin, Calendar, Shield, Edit3, Camera } from "lucide-react"
import { useLanguage } from "@/components/shared/providers/language-provider"
import { getComprehensiveProfilePictureUrl } from "@/lib/utils/profilePicture"
import styles from "./AdminProfileHeader.module.css"

interface AdminProfileHeaderProps {
  user: {
    firstName: string
    lastName: string
    email: string
    phone?: string
    location?: string
    profileImage?: string
    role: string
    isOnline?: boolean
    createdAt?: string
  }
  onEditClick: () => void
  onAvatarUpload?: (file: File) => void
}

export default function AdminProfileHeader({
  user,
  onEditClick,
  onAvatarUpload,
}: AdminProfileHeaderProps) {
  const { t } = useLanguage()
  const [isUploading, setIsUploading] = useState(false)

  const fullName = `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.email.split("@")[0]
  const initials = `${user.firstName?.[0] || ""}${user.lastName?.[0] || ""}`.toUpperCase() || "A"

  const avatarUrl = getComprehensiveProfilePictureUrl(user.email, user.profileImage)

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !onAvatarUpload) return

    setIsUploading(true)
    try {
      await onAvatarUpload(file)
    } finally {
      setIsUploading(false)
    }
  }

  const formatJoinDate = (dateString?: string) => {
    if (!dateString) return t("Non spécifié", "Not specified")
    return new Date(dateString).toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    })
  }

  return (
    <div className={styles.container}>
      {/* Avatar Section */}
      <div className={styles.avatarSection}>
        <div className={styles.avatarWrapper}>
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={fullName}
              className={styles.avatar}
            />
          ) : (
            <div className={styles.avatarFallback}>{initials}</div>
          )}
          
          {onAvatarUpload && (
            <label className={styles.cameraButton}>
              <Camera className={styles.cameraIcon} />
              <input
                type="file"
                accept="image/*"
                className={styles.hiddenInput}
                onChange={handleFileChange}
                disabled={isUploading}
              />
            </label>
          )}
          
          <div className={`${styles.statusIndicator} ${user.isOnline ? styles.online : styles.offline}`} />
        </div>

        <div className={styles.nameSection}>
          <h2 className={styles.userName}>{fullName}</h2>
          <div className={styles.roleBadge}>
            <Shield className={styles.roleIcon} />
            <span>{t("Administrateur", "Administrator")}</span>
          </div>
        </div>
      </div>

      {/* Contact Info */}
      <div className={styles.contactSection}>
        <div className={styles.contactItem}>
          <div className={styles.iconWrapper}>
            <Mail className={styles.icon} />
          </div>
          <div className={styles.contactText}>
            <span className={styles.contactLabel}>{t("Email", "Email")}</span>
            <span className={styles.contactValue}>{user.email}</span>
          </div>
        </div>

        {user.phone && (
          <div className={styles.contactItem}>
            <div className={styles.iconWrapper}>
              <Phone className={styles.icon} />
            </div>
            <div className={styles.contactText}>
              <span className={styles.contactLabel}>{t("Téléphone", "Phone")}</span>
              <span className={styles.contactValue}>{user.phone}</span>
            </div>
          </div>
        )}

        <div className={styles.contactItem}>
          <div className={styles.iconWrapper}>
            <MapPin className={styles.icon} />
          </div>
          <div className={styles.contactText}>
            <span className={styles.contactLabel}>{t("Localisation", "Location")}</span>
            <span className={styles.contactValue}>
              {user.location || t("Non spécifié", "Not specified")}
            </span>
          </div>
        </div>

        <div className={styles.contactItem}>
          <div className={styles.iconWrapper}>
            <Calendar className={styles.icon} />
          </div>
          <div className={styles.contactText}>
            <span className={styles.contactLabel}>{t("Membre depuis", "Member since")}</span>
            <span className={styles.contactValue}>{formatJoinDate(user.createdAt)}</span>
          </div>
        </div>
      </div>

      {/* Edit Button */}
      <button className={styles.editButton} onClick={onEditClick}>
        <Edit3 className={styles.editIcon} />
        {t("Modifier le profil", "Edit Profile")}
      </button>
    </div>
  )
}
