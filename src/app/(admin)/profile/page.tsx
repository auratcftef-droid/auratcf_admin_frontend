"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/contexts/AuthContext"
import { apiClient } from "@/lib/api-client"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { useLanguage } from "@/components/language-provider"
import { useTheme } from "@/components/theme-provider"
import {
  Activity,
  Bell,
  Camera,
  Globe,
  Lock,
  Mail,
  MapPin,
  Phone,
  Save,
  Settings,
  Shield,
  TrendingUp,
  User,
  Users,
  BookOpen
} from "lucide-react"
import { cn } from "@/lib/utils"

type AdminStats = {
  totalUsers: number
  activeManagers: number
  contentCreated: number
  monthlyGrowth: number
}

export default function AdminProfilePage() {
  const { t } = useLanguage()
  const { theme } = useTheme()
  const { user } = useAuth()

  const [showPassword, setShowPassword] = useState(false)
  const [activeTab, setActiveTab] = useState("profile")
  const [loading, setLoading] = useState(false)
  const [adminData, setAdminData] = useState<any>(null)
  const [profileData, setProfileData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    bio: "",
    location: "",
    avatar: ""
  })
  const [adminStats, setAdminStats] = useState<AdminStats>({
    totalUsers: 0,
    activeManagers: 0,
    contentCreated: 0,
    monthlyGrowth: 0
  })

  const normalizeImageUrl = (url: string | null | undefined): string => {
    if (!url) return ""
    if (url.startsWith("http://") || url.startsWith("https://")) return url
    if (url.startsWith("/")) return `http://localhost:3001${url}`
    return `http://localhost:3001/uploads/${url}`
  }

  useEffect(() => {
    fetchAdminData()
    fetchAdminStats()
  }, [])

  const fetchAdminData = async () => {
    try {
      const response = (await apiClient.get("/users/profile")) as any
      const responseData = response?.data || response
      let userData: any = null

      if (response?.success && responseData) {
        if (responseData.user && typeof responseData.user === "object") {
          userData = responseData.user
        } else if (responseData.firstName || responseData.email) {
          userData = responseData
        } else if ((response as any).firstName || (response as any).email) {
          userData = response
        }
      }

      if (!userData || !userData.email) {
        toast.error(t("Impossible de charger les données du profil", "Unable to load profile data"))
        return
      }

      setAdminData(userData)
      setProfileData({
        firstName: userData.firstName || userData.first_name || "",
        lastName: userData.lastName || userData.last_name || "",
        email: userData.email || "",
        phone: userData.phone || userData.phoneNumber || "",
        bio: userData.bio || userData.biography || "",
        location: userData.city || userData.location || userData.address || "",
        avatar: normalizeImageUrl(
          userData.profileImage || userData.profilePicture || userData.avatar || userData.imageUrl || ""
        )
      })
    } catch (error: any) {
      toast.error(
        error?.response?.data?.error?.message || error?.message || t("Erreur lors du chargement du profil", "Error loading profile")
      )
    }
  }

  const fetchAdminStats = async () => {
    try {
      const response = (await apiClient.get("/admin/statistics")) as any
      if (response.success && response.data) {
        const stats = response.data
        setAdminStats({
          totalUsers: stats.totalUsers || 0,
          activeManagers: stats.activeManagers || 0,
          contentCreated: stats.contentCreated || 0,
          monthlyGrowth: stats.monthlyGrowth || 0
        })
      }
    } catch (error) {
      // defaults already set
    }
  }

  const handleSaveProfile = async () => {
    try {
      setLoading(true)
      const updatePayload = {
        firstName: profileData.firstName,
        lastName: profileData.lastName,
        email: profileData.email,
        phone: profileData.phone,
        bio: profileData.bio,
        city: profileData.location,
        location: profileData.location,
        profileImage: profileData.avatar
      }
      const response = (await apiClient.put("/users/profile", updatePayload)) as any
      if (response.success) {
        toast.success(t("Profil mis à jour avec succès", "Profile updated successfully"))
        await fetchAdminData()
      } else {
        throw new Error(response.error?.message || "Failed to update profile")
      }
    } catch (error: any) {
      toast.error(
        error?.response?.data?.error?.message || error?.message || t("Erreur lors de la mise à jour", "Error updating profile")
      )
    } finally {
      setLoading(false)
    }
  }

  const handleProfileImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      setLoading(true)
      const formData = new FormData()
      formData.append("file", file)
      const response = await apiClient.post("/users/upload-profile-image", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      })
      const fileData = (response as any)?.data?.file || (response as any)?.file
      const imageUrl =
        fileData?.url ||
        fileData?.fileUrl ||
        fileData?.path ||
        (response as any)?.data?.imageUrl ||
        (response as any)?.data?.url ||
        (fileData?.id ? `/uploads/profiles/${fileData.id}` : null)

      if ((response as any)?.success && imageUrl) {
        const finalImageUrl = normalizeImageUrl(imageUrl)
        setProfileData(prev => ({ ...prev, avatar: finalImageUrl }))
        try {
          await apiClient.put("/users/profile", { profileImage: finalImageUrl })
        } catch (saveErr) {
          // ignore
        }
        toast.success(t("Photo de profil mise à jour", "Profile picture updated"))
        setTimeout(() => fetchAdminData(), 400)
      } else {
        toast.error(t("Erreur lors du téléchargement", "Error uploading image"))
      }
    } catch (error) {
      toast.error(t("Erreur lors du téléchargement", "Error uploading image"))
    } finally {
      setLoading(false)
    }
  }

  const StatCard = ({
    title,
    value,
    tone = "default"
  }: {
    title: string
    value: string | number
    tone?: "default" | "positive" | "negative"
  }) => (
    <Card
      className={cn(
        "border shadow-none rounded-2xl",
        theme === "dark" ? "border-gray-800 bg-slate-900" : "border-gray-200 bg-white"
      )}
    >
      <CardContent className="pt-6 pb-5">
        <p className={cn("text-sm", theme === "dark" ? "text-gray-400" : "text-gray-500")}>{title}</p>
        <p
          className={cn(
            "text-3xl font-semibold mt-2",
            tone === "positive"
              ? "text-emerald-500"
              : tone === "negative"
              ? "text-rose-500"
              : theme === "dark"
              ? "text-white"
              : "text-gray-900"
          )}
        >
          {value}
        </p>
      </CardContent>
    </Card>
  )

  const AvatarBlock = (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div className="flex items-center gap-4">
        <img
          src={
            profileData.avatar ||
            `https://ui-avatars.com/api/?name=${encodeURIComponent(
              `${profileData.firstName} ${profileData.lastName}` || "Admin"
            )}&background=6366f1&color=fff&size=128`
          }
          alt="Avatar"
          className="w-28 h-28 rounded-full border border-gray-200 object-cover"
        />
        <div>
          <p className="text-xl font-semibold text-gray-900">
            {`${profileData.firstName} ${profileData.lastName}`.trim() || user?.email?.split("@")[0] || "Admin"}
          </p>
          <p className="text-base text-gray-500">{profileData.email || user?.email}</p>
        </div>
      </div>
      <div>
        <label className="inline-flex items-center justify-center px-4 py-2 rounded-full border border-gray-200 bg-white text-sm font-medium text-gray-700 cursor-pointer hover:bg-gray-50">
          {t("Téléverser une photo", "Upload New Picture")}
          <input type="file" accept="image/*" onChange={handleProfileImageUpload} className="hidden" disabled={loading} />
        </label>
      </div>
    </div>
  )

  // Clamp growth to avoid extreme values from small previous-month baselines
  const rawGrowth = Number.isFinite(adminStats.monthlyGrowth) ? adminStats.monthlyGrowth : 0
  const growthCapped = Math.max(-100, Math.min(100, Math.round(rawGrowth)))

  return (
    <div className={cn("min-h-screen w-full bg-gray-100", theme === "dark" && "bg-[#0b1220]")}>
      <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        {/* Header row */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{t("Paramètres du profil", "Profile Settings")}</h1>
            <p className="text-sm text-gray-500 mt-1">
              {t("Gérez vos informations personnelles et préférences", "Manage your personal info and preferences")}
            </p>
          </div>
          <Button
            onClick={handleSaveProfile}
            disabled={loading}
            className="bg-[#3b82f6] hover:bg-[#2563eb] text-white rounded-full px-5"
          >
            <Save className="w-4 h-4 mr-2" />
            {t("Enregistrer les modifications", "Save Changes")}
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title={t("Utilisateurs totaux", "Total Users")} value={adminStats.totalUsers.toLocaleString()} />
          <StatCard title={t("Managers actifs", "Active Managers")} value={adminStats.activeManagers} />
          <StatCard title={t("Contenus créés", "Content Created")} value={adminStats.contentCreated.toLocaleString()} />
          <StatCard
            title={t("Croissance mensuelle", "Monthly Growth")}
            value={`${growthCapped}%`}
            tone={growthCapped >= 0 ? "positive" : "negative"}
          />
        </div>

        {/* Tabs */}
        <Card className="border border-gray-200 shadow-none rounded-2xl">
          <CardContent className="p-6">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid grid-cols-4 w-full rounded-full bg-gray-100 p-1 mb-6">
                {[
                  { key: "profile", label: t("Profil", "Profile") },
                  { key: "security", label: t("Sécurité", "Security") },
                  { key: "preferences", label: t("Préférences", "Preferences") },
                  { key: "activity", label: t("Activité", "Activity") }
                ].map(tab => (
                  <TabsTrigger
                    key={tab.key}
                    value={tab.key}
                    className="rounded-full data-[state=active]:bg-white data-[state=active]:shadow-sm"
                  >
                    {tab.label}
                  </TabsTrigger>
                ))}
              </TabsList>

              <TabsContent value="profile" className="space-y-6">
                <div className="border border-gray-200 rounded-2xl p-6 bg-white">
                  {AvatarBlock}
                  <hr className="my-6" />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>{t("Prénom", "First Name")}</Label>
            <Input value={profileData.firstName} onChange={e => setProfileData({ ...profileData, firstName: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>{t("Nom", "Last Name")}</Label>
            <Input value={profileData.lastName} onChange={e => setProfileData({ ...profileData, lastName: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>{t("Email", "Email")}</Label>
            <Input type="email" value={profileData.email} onChange={e => setProfileData({ ...profileData, email: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>{t("Téléphone", "Phone")}</Label>
            <Input value={profileData.phone} onChange={e => setProfileData({ ...profileData, phone: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>{t("Localisation", "Location")}</Label>
            <Input value={profileData.location} onChange={e => setProfileData({ ...profileData, location: e.target.value })} />
          </div>
        </div>
        <div className="mt-4 space-y-2">
          <Label>{t("Biographie", "Bio")}</Label>
          <Textarea
            value={profileData.bio}
            onChange={e => setProfileData({ ...profileData, bio: e.target.value })}
            rows={4}
            className="resize-none"
                    />
                  </div>
        <div className="mt-6 flex justify-between">
          <Button variant="outline" className="text-red-600 border-red-200 hover:bg-red-50">
            {t("Supprimer le compte", "Delete Account")}
          </Button>
          <Button onClick={handleSaveProfile} disabled={loading} className="bg-[#3b82f6] hover:bg-[#2563eb] text-white">
            <Save className="w-4 h-4 mr-2" />
            {t("Enregistrer les modifications", "Save Changes")}
          </Button>
        </div>
      </div>
              </TabsContent>

              <TabsContent value="security" className="space-y-6">
                <div className="border border-gray-200 rounded-2xl p-6 bg-white space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 space-y-4">
                      <h3 className="text-lg font-semibold text-gray-900">{t("Changer le mot de passe", "Change Password")}</h3>
                      <p className="text-sm text-gray-500">{t("Mettez à jour votre mot de passe pour plus de sécurité.", "Update your password for enhanced security.")}</p>
                      <div className="space-y-3">
                        <div className="space-y-2">
                          <Label>{t("Mot de passe actuel", "Current Password")}</Label>
                          <Input type={showPassword ? "text" : "password"} placeholder={t("Entrez votre mot de passe actuel", "Enter your current password")} />
                        </div>
                        <div className="space-y-2">
                          <Label>{t("Nouveau mot de passe", "New Password")}</Label>
                          <Input type="password" placeholder={t("Entrez un nouveau mot de passe", "Enter new password")} />
                        </div>
                        <div className="space-y-2">
                          <Label>{t("Confirmez le mot de passe", "Confirm New Password")}</Label>
                          <Input type="password" placeholder={t("Confirmez le nouveau mot de passe", "Confirm new password")} />
                        </div>
                      </div>
                      <Button className="bg-rose-600 hover:bg-rose-700 text-white w-fit mt-2">
                        {t("Modifier le mot de passe", "Change Password")}
                      </Button>
                    </div>
                    <div className="border border-gray-200 rounded-2xl p-4 bg-gray-50 space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="p-3 rounded-xl bg-blue-100 text-blue-600">
                          <Shield className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">{t("Authentification à deux facteurs", "Two-Factor Authentication")}</p>
                          <p className="text-sm text-gray-500">{t("Ajoutez une couche supplémentaire de sécurité.", "Add an extra layer of security.")}</p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between bg-white border border-gray-200 rounded-xl p-3">
                        <div>
                          <p className="font-medium text-gray-800">{t("Application d'authentification", "Authenticator App")}</p>
                          <p className="text-xs text-gray-500">{t("Activée", "Enabled")}</p>
                        </div>
                        <Switch checked className="data-[state=checked]:bg-blue-600" />
                      </div>
                    </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="preferences" className="space-y-6">
                <div className="border border-gray-200 rounded-2xl p-6 bg-white space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900">{t("Paramètres de notification", "Notification Settings")}</h3>
                  <div className="space-y-3">
                    {[
                      { title: t("Notifications par email", "Email Notifications"), desc: t("Recevez des mises à jour et alertes par email.", "Receive email updates and alerts.") },
                      { title: t("Rapports d'activité", "Activity Reports"), desc: t("Recevez des rapports hebdomadaires d'activité.", "Get weekly reports on your account activity.") },
                      { title: t("Notifications multilingues", "Multilingual Notifications"), desc: t("Activez les notifications multilingues.", "Enable notifications in multiple languages.") }
                    ].map((item, idx) => (
                      <div
                        key={item.title}
                        className="flex items-center justify-between border border-gray-200 rounded-xl px-4 py-3 bg-gray-50"
                      >
                        <div>
                          <p className="font-medium text-gray-800">{item.title}</p>
                          <p className="text-sm text-gray-500">{item.desc}</p>
                        </div>
                        <Switch defaultChecked={idx !== 2} className="data-[state=checked]:bg-blue-600" />
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-end">
                    <Button className="bg-[#3b82f6] hover:bg-[#2563eb] text-white rounded-full">
                      {t("Enregistrer les préférences", "Save Preferences")}
                    </Button>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="activity">
                <div className="border border-gray-200 rounded-2xl p-6 bg-white">
                  <p className="text-sm text-gray-500">Activity log integration not implemented yet.</p>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
