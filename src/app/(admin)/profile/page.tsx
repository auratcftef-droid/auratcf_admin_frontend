"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/contexts/AuthContext"
import { apiClient } from "@/lib/api-client"
import { toast } from "sonner"
import { motion } from "framer-motion"
import { 
  User, Shield, Mail, Phone, MapPin, Calendar, Camera, Edit3, Key, Save, X, Eye, EyeOff, CheckCircle
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { getComprehensiveProfilePictureUrl } from "@/lib/utils/profilePicture"
import { cn } from "@/lib/utils"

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
  lastLogin?: string
}

const formatDate = (dateString: string) => {
  if (!dateString) return "N/A"
  return new Date(dateString).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric"
  })
}

export default function AdminProfilePage() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [profile, setProfile] = useState<AdminProfile | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [showPasswordForm, setShowPasswordForm] = useState(false)
  
  // Edit form state
  const [editForm, setEditForm] = useState<Partial<AdminProfile>>({})
  
  // Password form state
  const [passwordData, setPasswordData] = useState({ 
    current: "", 
    new: "", 
    confirm: "" 
  })
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  })

  useEffect(() => {
    fetchProfileData()
  }, [])

  const fetchProfileData = async () => {
    try {
      const response = await apiClient.get("/users/profile")
      if (response.success && response.data) {
        const userData = (response.data as any).user || response.data
        const profileData: AdminProfile = {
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
          lastLogin: userData.lastLoginAt || userData.updatedAt
        }
        setProfile(profileData)
        setEditForm(profileData)
      }
    } catch (error) {
      toast.error("Erreur lors du chargement du profil")
    } finally {
      setLoading(false)
    }
  }

  const handleSaveProfile = async () => {
    try {
      setSaving(true)
      const response = await apiClient.put("/users/profile", editForm)
      if (response.success) {
        toast.success("Profil mis à jour avec succès")
        await fetchProfileData()
        setIsEditing(false)
      }
    } catch (error: any) {
      toast.error(error.message || "Erreur lors de la mise à jour")
    } finally {
      setSaving(false)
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
        toast.success("Photo de profil mise à jour")
        await fetchProfileData()
      }
    } catch (error) {
      toast.error("Erreur lors du téléchargement")
    }
  }

  const handlePasswordChange = async () => {
    if (passwordData.new !== passwordData.confirm) {
      toast.error("Les mots de passe ne correspondent pas")
      return
    }
    if (passwordData.new.length < 8) {
      toast.error("Le mot de passe doit contenir au moins 8 caractères")
      return
    }
    
    try {
      setSaving(true)
      const response = await apiClient.put("/auth/password", {
        currentPassword: passwordData.current,
        newPassword: passwordData.new
      })
      if (response.success) {
        toast.success("Mot de passe mis à jour avec succès")
        setShowPasswordForm(false)
        setPasswordData({ current: "", new: "", confirm: "" })
      }
    } catch (error: any) {
      toast.error(error.message || "Erreur lors du changement de mot de passe")
    } finally {
      setSaving(false)
    }
  }

  const cancelEdit = () => {
    setEditForm(profile || {})
    setIsEditing(false)
  }

  const cancelPasswordChange = () => {
    setShowPasswordForm(false)
    setPasswordData({ current: "", new: "", confirm: "" })
  }

  if (loading || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-[#2ECC71]/20 border-t-[#2ECC71] rounded-full animate-spin" />
          <p className="text-sm text-muted-foreground uppercase tracking-wider">Chargement...</p>
        </div>
      </div>
    )
  }

  const fullName = `${profile.firstName} ${profile.lastName}`.trim() || profile.email
  const initials = `${profile.firstName?.[0] || ""}${profile.lastName?.[0] || ""}`.toUpperCase() || "A"
  const avatarUrl = getComprehensiveProfilePictureUrl(profile.email, profile.profileImage)

  return (
    <div className="min-h-screen bg-[#f0f2f5] dark:bg-[#1c1e21] p-6">
      <motion.div 
        className="max-w-5xl mx-auto"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        {/* Page Header */}
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#2ECC71] mb-2">
            Administration
          </p>
          <h1 className="text-3xl font-black uppercase tracking-tight">
            Mon Profil
          </h1>
          <p className="text-muted-foreground mt-2">
            Gérez vos informations personnelles et la sécurité de votre compte
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Profile Card - Left Column */}
          <div className="lg:col-span-1">
            <Card className="border-0 shadow-sm">
              <CardContent className="p-6">
                <div className="flex flex-col items-center">
                  <div className="relative mb-4">
                    <Avatar className="w-28 h-28 ring-4 ring-[#2ECC71]/20">
                      <AvatarImage src={avatarUrl || undefined} alt={fullName} />
                      <AvatarFallback className="text-3xl bg-muted text-muted-foreground">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                    <div className={cn(
                      "absolute bottom-1 right-1 w-4 h-4 rounded-full border-2 border-white dark:border-[#242526]",
                      profile.isOnline ? "bg-[#2ECC71]" : "bg-muted-foreground"
                    )} />
                    <label className="absolute bottom-0 left-0 w-9 h-9 rounded-full bg-[#2ECC71] text-white flex items-center justify-center cursor-pointer hover:bg-[#27AE60] shadow-lg transition-colors">
                      <Camera className="w-4 h-4" />
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => e.target.files?.[0] && handleAvatarUpload(e.target.files[0])}
                      />
                    </label>
                  </div>
                  
                  <h2 className="text-xl font-bold text-center">{fullName}</h2>
                  <Badge className="mt-2 bg-[#2ECC71]/10 text-[#27AE60] hover:bg-[#2ECC71]/20 border-0">
                    <Shield className="w-3 h-3 mr-1" />
                    Administrateur
                  </Badge>
                  
                  <div className="mt-4 text-center">
                    <p className="text-xs text-muted-foreground uppercase tracking-wider">
                      Membre depuis
                    </p>
                    <p className="text-sm font-medium">{formatDate(profile.createdAt)}</p>
                  </div>
                </div>

                <Separator className="my-6" />

                {/* Contact Info */}
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center shrink-0">
                      <Mail className="w-4 h-4 text-muted-foreground" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-muted-foreground uppercase tracking-wider">Email</p>
                      <p className="text-sm font-medium truncate">{profile.email}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center shrink-0">
                      <Phone className="w-4 h-4 text-muted-foreground" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-muted-foreground uppercase tracking-wider">Téléphone</p>
                      <p className="text-sm font-medium truncate">
                        {profile.phone || "Non renseigné"}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center shrink-0">
                      <MapPin className="w-4 h-4 text-muted-foreground" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-muted-foreground uppercase tracking-wider">Localisation</p>
                      <p className="text-sm font-medium truncate">
                        {profile.location || "Non renseigné"}
                      </p>
                    </div>
                  </div>

                  {profile.lastLogin && (
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center shrink-0">
                        <Calendar className="w-4 h-4 text-muted-foreground" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs text-muted-foreground uppercase tracking-wider">Dernière connexion</p>
                        <p className="text-sm font-medium">{formatDate(profile.lastLogin)}</p>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Password Card */}
            <Card className="border-0 shadow-sm mt-6">
              <CardHeader className="pb-4">
                <CardTitle className="text-base font-bold flex items-center gap-2">
                  <Key className="w-4 h-4 text-[#2ECC71]" />
                  Sécurité
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                {!showPasswordForm ? (
                  <Button
                    onClick={() => setShowPasswordForm(true)}
                    variant="outline"
                    className="w-full rounded-xl"
                  >
                    Changer le mot de passe
                  </Button>
                ) : (
                  <div className="space-y-3">
                    <div className="relative">
                      <Input
                        type={showPasswords.current ? "text" : "password"}
                        placeholder="Mot de passe actuel"
                        value={passwordData.current}
                        onChange={(e) => setPasswordData({ ...passwordData, current: e.target.value })}
                        className="rounded-xl pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPasswords({ ...showPasswords, current: !showPasswords.current })}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      >
                        {showPasswords.current ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    
                    <div className="relative">
                      <Input
                        type={showPasswords.new ? "text" : "password"}
                        placeholder="Nouveau mot de passe"
                        value={passwordData.new}
                        onChange={(e) => setPasswordData({ ...passwordData, new: e.target.value })}
                        className="rounded-xl pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPasswords({ ...showPasswords, new: !showPasswords.new })}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      >
                        {showPasswords.new ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    
                    <div className="relative">
                      <Input
                        type={showPasswords.confirm ? "text" : "password"}
                        placeholder="Confirmer le mot de passe"
                        value={passwordData.confirm}
                        onChange={(e) => setPasswordData({ ...passwordData, confirm: e.target.value })}
                        className="rounded-xl pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPasswords({ ...showPasswords, confirm: !showPasswords.confirm })}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      >
                        {showPasswords.confirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>

                    <div className="flex gap-2 pt-2">
                      <Button
                        onClick={handlePasswordChange}
                        disabled={saving || !passwordData.current || !passwordData.new || !passwordData.confirm}
                        className="flex-1 bg-[#2ECC71] hover:bg-[#27AE60] text-white rounded-xl"
                      >
                        <Save className="w-4 h-4 mr-2" />
                        Mettre à jour
                      </Button>
                      <Button
                        variant="outline"
                        onClick={cancelPasswordChange}
                        className="rounded-xl"
                      >
                        <X className="w-4 h-4 mr-2" />
                        Annuler
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Profile Details - Right Column */}
          <div className="lg:col-span-2">
            <Card className="border-0 shadow-sm h-full">
              <CardHeader className="flex flex-row items-center justify-between pb-4">
                <div>
                  <CardTitle className="text-lg font-bold flex items-center gap-2">
                    <User className="w-5 h-5 text-[#2ECC71]" />
                    Informations personnelles
                  </CardTitle>
                </div>
                {!isEditing && !showPasswordForm && (
                  <Button
                    onClick={() => setIsEditing(true)}
                    variant="outline"
                    size="sm"
                    className="rounded-xl"
                  >
                    <Edit3 className="w-4 h-4 mr-2" />
                    Modifier
                  </Button>
                )}
              </CardHeader>
              
              <CardContent className="pt-0">
                {!isEditing ? (
                  /* View Mode */
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Prénom</p>
                        <p className="text-base font-medium">{profile.firstName || "Non renseigné"}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Nom</p>
                        <p className="text-base font-medium">{profile.lastName || "Non renseigné"}</p>
                      </div>
                    </div>

                    <Separator />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Email</p>
                        <p className="text-base font-medium">{profile.email}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Téléphone</p>
                        <p className="text-base font-medium">{profile.phone || "Non renseigné"}</p>
                      </div>
                    </div>

                    <Separator />

                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Localisation</p>
                      <p className="text-base font-medium">{profile.location || "Non renseigné"}</p>
                    </div>

                    <Separator />

                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Bio</p>
                      <p className="text-base text-muted-foreground">
                        {profile.bio || "Aucune description renseignée."}
                      </p>
                    </div>
                  </div>
                ) : (
                  /* Edit Mode */
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                          Prénom
                        </label>
                        <Input
                          value={editForm.firstName || ""}
                          onChange={(e) => setEditForm({ ...editForm, firstName: e.target.value })}
                          className="rounded-xl"
                          placeholder="Votre prénom"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                          Nom
                        </label>
                        <Input
                          value={editForm.lastName || ""}
                          onChange={(e) => setEditForm({ ...editForm, lastName: e.target.value })}
                          className="rounded-xl"
                          placeholder="Votre nom"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        Email
                      </label>
                      <Input
                        type="email"
                        value={editForm.email || ""}
                        onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                        className="rounded-xl"
                        placeholder="votre@email.com"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        Téléphone
                      </label>
                      <Input
                        value={editForm.phone || ""}
                        onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                        className="rounded-xl"
                        placeholder="+33 6 12 34 56 78"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        Localisation
                      </label>
                      <Input
                        value={editForm.location || ""}
                        onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
                        className="rounded-xl"
                        placeholder="Ville, Pays"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        Bio
                      </label>
                      <Textarea
                        value={editForm.bio || ""}
                        onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                        className="rounded-xl min-h-[120px] resize-none"
                        placeholder="Décrivez-vous en quelques mots..."
                      />
                    </div>

                    <div className="flex gap-3 pt-4">
                      <Button
                        onClick={handleSaveProfile}
                        disabled={saving}
                        className="flex-1 bg-[#2ECC71] hover:bg-[#27AE60] text-white rounded-xl"
                      >
                        {saving ? (
                          <>
                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                            Enregistrement...
                          </>
                        ) : (
                          <>
                            <Save className="w-4 h-4 mr-2" />
                            Enregistrer
                          </>
                        )}
                      </Button>
                      <Button
                        variant="outline"
                        onClick={cancelEdit}
                        disabled={saving}
                        className="rounded-xl"
                      >
                        <X className="w-4 h-4 mr-2" />
                        Annuler
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
