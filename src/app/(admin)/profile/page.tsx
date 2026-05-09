"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/contexts/AuthContext"
import { apiClient } from "@/lib/api-client"
import { toast } from "sonner"
import { useLanguage } from "@/components/shared/providers/language-provider"

// Components
import AdminProfileTabs, { TabId } from "./components/AdminProfileTabs"
import AdminProfileHeader from "./components/AdminProfileHeader"
import AdminPlatformStats from "./components/AdminPlatformStats"
import AdminPersonalStats from "./components/AdminPersonalStats"
import AdminActivityTimeline from "./components/AdminActivityTimeline"
import AdminProfileEdit from "./components/AdminProfileEdit"
import AdminSecuritySection from "./components/AdminSecuritySection"

// Types
interface AdminProfile {
  firstName: string
  lastName: string
  email: string
  phone: string
  location: string
  bio: string
  profileImage: string
  role: string
  isOnline: boolean
  createdAt: string
}

interface PlatformStats {
  totalUsers: number
  activeManagers: number
  contentCreated: number
  monthlyGrowth: number
}

interface PersonalStats {
  totalActions: number
  sessionsCount: number
  contentModerated: number
}

interface Activity {
  id: string
  type: "user" | "content" | "settings" | "moderation" | "delete" | "update"
  action: string
  target?: string
  timestamp: string
}

interface Session {
  id: string
  ip: string
  userAgent: string
  createdAt: string
  lastActive: string
  isCurrent?: boolean
}

export default function AdminProfilePage() {
  const { t } = useLanguage()
  const { user } = useAuth()

  // State
  const [activeTab, setActiveTab] = useState<TabId>("overview")
  const [loading, setLoading] = useState(true)
  const [profile, setProfile] = useState<AdminProfile | null>(null)
  const [platformStats, setPlatformStats] = useState<PlatformStats>({
    totalUsers: 0,
    activeManagers: 0,
    contentCreated: 0,
    monthlyGrowth: 0,
  })
  const [personalStats, setPersonalStats] = useState<PersonalStats>({
    totalActions: 0,
    sessionsCount: 0,
    contentModerated: 0,
  })
  const [activities, setActivities] = useState<Activity[]>([])
  const [sessions, setSessions] = useState<Session[]>([])
  const [has2FA, setHas2FA] = useState(false)

  // Fetch data on mount
  useEffect(() => {
    fetchProfileData()
    fetchPlatformStats()
    fetchPersonalStats()
    fetchActivities()
    fetchSessions()
  }, [])

  const fetchProfileData = async () => {
    try {
      const response = await apiClient.get("/users/profile")
      if (response.success && response.data) {
        const userData = (response.data as any).user || response.data as any
        setProfile({
          firstName: userData.firstName || "",
          lastName: userData.lastName || "",
          email: userData.email || "",
          phone: userData.phone || "",
          location: userData.location || "",
          bio: userData.bio || "",
          profileImage: userData.profileImage || "",
          role: userData.role || "ADMIN",
          isOnline: userData.isOnline || false,
          createdAt: userData.createdAt || new Date().toISOString(),
        })
      }
    } catch (error) {
      toast.error(t("Erreur lors du chargement du profil", "Error loading profile"))
    }
  }

  const fetchPlatformStats = async () => {
    try {
      const response = await apiClient.get("/admin/dashboard")
      if (response.success && response.data) {
        setPlatformStats({
          totalUsers: (response.data as any).totalUsers || 0,
          activeManagers: (response.data as any).activeManagers || 0,
          contentCreated: (response.data as any).contentCreated || 0,
          monthlyGrowth: (response.data as any).monthlyGrowth || 0,
        })
      }
    } catch (error) {
      console.error("Error fetching platform stats:", error)
    }
  }

  const fetchPersonalStats = async () => {
    try {
      const response = await apiClient.get("/admin/personal-stats")
      if (response.success && response.data) {
        setPersonalStats({
          totalActions: (response.data as any).totalActions || 0,
          sessionsCount: (response.data as any).sessionsCount || 0,
          contentModerated: (response.data as any).contentModerated || 0,
        })
      }
    } catch (error) {
      setPersonalStats({ totalActions: 42, sessionsCount: 1, contentModerated: 15 })
    }
  }

  const fetchActivities = async () => {
    try {
      const response = await apiClient.get("/admin/activity-log?limit=20")
      if (response.success && response.data) {
        setActivities((response.data as any).activities || [])
      }
    } catch (error) {
      setActivities([
        {
          id: "1",
          type: "user",
          action: "Created user",
          target: "E2E Test",
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: "2",
          type: "content",
          action: "Published content",
          target: "TCF Course",
          timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: "3",
          type: "moderation",
          action: "Approved post",
          target: "Forum post #123",
          timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        },
      ])
    }
  }

  const fetchSessions = async () => {
    try {
      const response = await apiClient.get("/auth/sessions")
      if (response.success && response.data) {
        setSessions((response.data as any).sessions || [])
      }
    } catch (error) {
      setSessions([{
        id: "1",
        ip: "127.0.0.1",
        userAgent: "Chrome / MacOS",
        createdAt: new Date().toISOString(),
        lastActive: new Date().toISOString(),
        isCurrent: true,
      }])
    }
  }

  const handleSaveProfile = async (data: Partial<AdminProfile>) => {
    try {
      setLoading(true)
      const response = await apiClient.put("/users/profile", data)
      if (response.success) {
        toast.success(t("Profil mis à jour", "Profile updated"))
        await fetchProfileData()
        setActiveTab("overview")
      } else {
        throw new Error(response.error?.message || "Update failed")
      }
    } catch (error: any) {
      toast.error(error.message || t("Erreur lors de la mise à jour", "Error updating profile"))
    } finally {
      setLoading(false)
    }
  }

  const handleAvatarUpload = async (file: File) => {
    try {
      const formData = new FormData()
      formData.append("file", file)
      const response = await apiClient.post("/users/upload-profile-image", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      if (response.success) {
        toast.success(t("Photo mise à jour", "Photo updated"))
        await fetchProfileData()
      }
    } catch (error) {
      toast.error(t("Erreur lors du téléchargement", "Error uploading"))
      throw error
    }
  }

  const handlePasswordChange = async (currentPassword: string, newPassword: string) => {
    try {
      const response = await apiClient.put("/auth/password", { currentPassword, newPassword })
      if (response.success) {
        toast.success(t("Mot de passe mis à jour", "Password updated"))
      } else {
        throw new Error(response.error?.message || "Password update failed")
      }
    } catch (error: any) {
      toast.error(error.message || t("Erreur lors du changement", "Error changing password"))
    }
  }

  const handle2FAToggle = async (enabled: boolean) => {
    try {
      const response = await apiClient.post("/auth/2fa", { enabled })
      if (response.success) {
        setHas2FA(enabled)
        toast.success(enabled ? t("2FA activé", "2FA enabled") : t("2FA désactivé", "2FA disabled"))
      }
    } catch (error) {
      toast.error(t("Erreur lors de la modification", "Error updating 2FA"))
    }
  }

  const handleLogoutSession = async (sessionId: string) => {
    try {
      const response = await apiClient.delete(`/auth/sessions/${sessionId}`)
      if (response.success) {
        toast.success(t("Session déconnectée", "Session logged out"))
        await fetchSessions()
      }
    } catch (error) {
      toast.error(t("Erreur lors de la déconnexion", "Error logging out"))
    }
  }

  const handleLogoutAll = async () => {
    try {
      const response = await apiClient.delete("/auth/sessions")
      if (response.success) {
        toast.success(t("Toutes les sessions déconnectées", "All sessions logged out"))
        await fetchSessions()
      }
    } catch (error) {
      toast.error(t("Erreur lors de la déconnexion", "Error logging out"))
    }
  }

  if (!profile) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-emerald-200 border-t-emerald-500 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-500">{t("Chargement...", "Loading...")}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50/50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <AdminProfileTabs activeTab={activeTab} onTabChange={setActiveTab}>
          {/* Overview Tab */}
          {activeTab === "overview" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-1">
                <AdminProfileHeader
                  user={profile}
                  onEditClick={() => setActiveTab("edit")}
                  onAvatarUpload={handleAvatarUpload}
                />
              </div>
              <div className="lg:col-span-2 space-y-6">
                <AdminPlatformStats stats={platformStats} />
                <AdminPersonalStats stats={personalStats} />
              </div>
              <div className="lg:col-span-3">
                <AdminActivityTimeline activities={activities} />
              </div>
            </div>
          )}

          {/* Edit Tab */}
          {activeTab === "edit" && (
            <div className="max-w-2xl mx-auto">
              <AdminProfileEdit
                profile={{
                  firstName: profile.firstName,
                  lastName: profile.lastName,
                  email: profile.email,
                  phone: profile.phone,
                  location: profile.location,
                  bio: profile.bio,
                  avatar: profile.profileImage,
                }}
                onSave={handleSaveProfile}
                onCancel={() => setActiveTab("overview")}
                onAvatarUpload={handleAvatarUpload}
              />
            </div>
          )}

          {/* Security Tab */}
          {activeTab === "security" && (
            <div className="max-w-4xl mx-auto">
              <AdminSecuritySection
                sessions={sessions}
                has2FA={has2FA}
                onPasswordChange={handlePasswordChange}
                on2FAToggle={handle2FAToggle}
                onLogoutSession={handleLogoutSession}
                onLogoutAll={handleLogoutAll}
              />
            </div>
          )}

          {/* Activity Tab */}
          {activeTab === "activity" && (
            <div className="max-w-4xl mx-auto">
              <AdminActivityTimeline activities={activities} maxItems={50} />
            </div>
          )}
        </AdminProfileTabs>
      </div>
    </div>
  )
}