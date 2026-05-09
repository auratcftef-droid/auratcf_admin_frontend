"use client"

import { useState } from "react"
import { Camera, Save, X } from "lucide-react"
import { useLanguage } from "@/components/shared/providers/language-provider"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import styles from "./AdminProfileEdit.module.css"

interface AdminProfileEditProps {
  profile: {
    firstName: string
    lastName: string
    email: string
    phone: string
    location: string
    bio: string
    avatar: string
  }
  onSave: (data: AdminProfileEditProps["profile"]) => void
  onCancel: () => void
  onAvatarUpload?: (file: File) => Promise<void>
}

export default function AdminProfileEdit({
  profile,
  onSave,
  onCancel,
  onAvatarUpload,
}: AdminProfileEditProps) {
  const { t } = useLanguage()
  const [formData, setFormData] = useState(profile)
  const [isUploading, setIsUploading] = useState(false)

  const handleChange = (field: keyof typeof formData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave(formData)
  }

  return (
    <form onSubmit={handleSubmit} className={styles.container}>
      <div className={styles.header}>
        <h3 className={styles.title}>{t("Modifier le Profil", "Edit Profile")}</h3>
        <button type="button" onClick={onCancel} className={styles.closeButton}>
          <X className={styles.closeIcon} />
        </button>
      </div>

      {/* Avatar Upload */}
      <div className={styles.avatarSection}>
        <div className={styles.avatarWrapper}>
          {formData.avatar ? (
            <img src={formData.avatar} alt="Avatar" className={styles.avatar} />
          ) : (
            <div className={styles.avatarFallback}>
              {formData.firstName?.[0] || formData.email?.[0] || "A"}
            </div>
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
        </div>
        <p className={styles.avatarHint}>{t("Cliquez pour changer", "Click to change")}</p>
      </div>

      {/* Form Fields */}
      <div className={styles.formGrid}>
        <div className={styles.formField}>
          <Label htmlFor="firstName">{t("Prénom", "First Name")}</Label>
          <Input
            id="firstName"
            value={formData.firstName}
            onChange={(e) => handleChange("firstName", e.target.value)}
            className={styles.input}
          />
        </div>

        <div className={styles.formField}>
          <Label htmlFor="lastName">{t("Nom", "Last Name")}</Label>
          <Input
            id="lastName"
            value={formData.lastName}
            onChange={(e) => handleChange("lastName", e.target.value)}
            className={styles.input}
          />
        </div>

        <div className={styles.formField}>
          <Label htmlFor="email">{t("Email", "Email")}</Label>
          <Input
            id="email"
            type="email"
            value={formData.email}
            onChange={(e) => handleChange("email", e.target.value)}
            className={styles.input}
            disabled
          />
        </div>

        <div className={styles.formField}>
          <Label htmlFor="phone">{t("Téléphone", "Phone")}</Label>
          <Input
            id="phone"
            value={formData.phone}
            onChange={(e) => handleChange("phone", e.target.value)}
            className={styles.input}
          />
        </div>

        <div className={styles.formField}>
          <Label htmlFor="location">{t("Localisation", "Location")}</Label>
          <Input
            id="location"
            value={formData.location}
            onChange={(e) => handleChange("location", e.target.value)}
            className={styles.input}
          />
        </div>

        <div className={`${styles.formField} ${styles.fullWidth}`}>
          <Label htmlFor="bio">{t("Bio", "Bio")}</Label>
          <Textarea
            id="bio"
            value={formData.bio}
            onChange={(e) => handleChange("bio", e.target.value)}
            className={styles.textarea}
            rows={4}
          />
        </div>
      </div>

      {/* Actions */}
      <div className={styles.actions}>
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          className={styles.cancelButton}
        >
          {t("Annuler", "Cancel")}
        </Button>
        <Button
          type="submit"
          className={styles.saveButton}
        >
          <Save className={styles.saveIcon} />
          {t("Enregistrer", "Save")}
        </Button>
      </div>
    </form>
  )
}
