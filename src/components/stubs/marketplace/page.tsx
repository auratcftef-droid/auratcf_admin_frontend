"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  User,
  Star,
  MessageCircle,
  Calendar,
  Clock,
  CheckCircle,
  X,
  Edit,
  Plus,
  Users,
  Award,
  BookOpen,
  Target,
  TrendingUp,
  Mail,
  Phone,
  MapPin,
  Globe,
  Shield,
  Check,
  AlertCircle,
  Camera,
  Save,
  Trash2,
  PhoneCall,
} from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { useLanguage } from "@/components/shared/providers/language-provider"
import { useAuth } from "@/contexts/AuthContext"
import apiClient from "@/lib/api-client"
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import { EmeraldLoader } from "@/components/shared/utils/EmeraldLoader"

const getBackendOrigin = (): string => {
  const base = (typeof window !== "undefined" ? (window as any).__NEXT_PUBLIC_API_URL__ : undefined) || process.env.NEXT_PUBLIC_API_URL || "http://localhost:3003/api"
  return base.replace(/\/api\/?$/, "")
}

interface TutorProfile {
  id: string
  name: string
  title: string
  bio: string
  specialties: string[]
  subjects?: string[]
  experience: number
  rating: number
  totalStudents: number
  languages: string[]
  availability: string[]
  workingHours?: string[]
  location: string
  website?: string
  phone?: string
  email: string
  isActive: boolean
  joinedDate: string
  lastActive: string
  profileImage?: string
  acceptsMessages?: boolean
}

interface StudentRequest {
  id: string
  studentId: string
  studentName: string
  studentAvatar: string
  studentLevel: string
  requestType: "session" | "message" | "expertise"
  subject: string
  description: string
  urgency: "low" | "medium" | "high"
  requestedDate: string
  status: "pending" | "accepted" | "declined" | "completed"
  createdAt: string
}

export default function MarketplaceProfilePage() {
  const { t } = useLanguage()
  const { user, isAuthenticated, isAdmin, loading } = useAuth()
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(true)
  const [isProfileActive, setIsProfileActive] = useState(false)
  const [showSuccessMessage, setShowSuccessMessage] = useState(false)
  const [activeTab, setActiveTab] = useState<"profile" | "requests" | "sessionRequests">("profile")
  const [error, setError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [showAddSpecialtyDialog, setShowAddSpecialtyDialog] = useState(false)
  const [selectedSpecialties, setSelectedSpecialties] = useState<string[]>([])
  const [showAddSubjectDialog, setShowAddSubjectDialog] = useState(false)
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([])
  const [availableSubjects, setAvailableSubjects] = useState<string[]>([])
  const [showAddAvailabilityDialog, setShowAddAvailabilityDialog] = useState(false)
  const [selectedAvailabilities, setSelectedAvailabilities] = useState<string[]>([])
  const [availableAvailabilities, setAvailableAvailabilities] = useState<string[]>([])
  const [showAddWorkingHoursDialog, setShowAddWorkingHoursDialog] = useState(false)
  const [workingHoursStart, setWorkingHoursStart] = useState("09:00")
  const [workingHoursEnd, setWorkingHoursEnd] = useState("17:00")
  const [selectedDay, setSelectedDay] = useState("")

  const availableSpecialties = ["TCF", "TEF"]
  const daysOfWeek = [
    { value: "Lundi", label: "Lundi" },
    { value: "Mardi", label: "Mardi" },
    { value: "Mercredi", label: "Mercredi" },
    { value: "Jeudi", label: "Jeudi" },
    { value: "Vendredi", label: "Vendredi" },
    { value: "Samedi", label: "Samedi" },
    { value: "Dimanche", label: "Dimanche" },
  ]

  const [profile, setProfile] = useState<TutorProfile>({
    id: "", name: "", title: "", bio: "", specialties: [],
    experience: 0, rating: 0, totalStudents: 0, languages: [],
    availability: [], workingHours: [], location: "", website: "",
    phone: "", email: "", isActive: false, joinedDate: "",
    lastActive: "", acceptsMessages: false,
  })

  const [studentRequests, setStudentRequests] = useState<StudentRequest[]>([])
  const [sessionRequests, setSessionRequests] = useState<StudentRequest[]>([])

  useEffect(() => {
    const fetchOptions = async () => {
      try {
        const subjectsRes = await apiClient.get("/marketplace/subjects") as any
        setAvailableSubjects(
          subjectsRes.success && Array.isArray(subjectsRes.data)
            ? subjectsRes.data
            : ["Grammaire", "Expression Orale", "Méthodologie TCF/TEF", "Vocabulaire", "Phonétique", "Conversation", "Compréhension Orale", "Compréhension Écrite", "Expression Écrite"]
        )
        const availRes = await apiClient.get("/marketplace/availability-options") as any
        setAvailableAvailabilities(
          availRes.success && Array.isArray(availRes.data)
            ? availRes.data
            : ["Lun-Ven", "Mar-Sam", "Lun-Dim", "Week-end", "Soirées"]
        )
      } catch {
        setAvailableSubjects(["Grammaire", "Expression Orale", "Méthodologie TCF/TEF", "Vocabulaire", "Phonétique", "Conversation"])
        setAvailableAvailabilities(["Lun-Ven", "Mar-Sam", "Lun-Dim", "Week-end", "Soirées"])
      }
    }
    fetchOptions()
  }, [])

  useEffect(() => {
    const load = async () => {
      if (loading) return
      if (!isAuthenticated || !isAdmin) { router.push("/"); return }
      if (!user) return
      try {
        setIsLoading(true)
        const profileRes = await apiClient.get("/manager/marketplace/profile") as any
        if (profileRes.success && profileRes.data) {
          const d = profileRes.data as any
          const imgUrl = d.profilePicture || d.profileImage || ""
          setProfile({
            id: d.id || user?.id || "",
            name: `${user?.firstName || ""} ${user?.lastName || ""}`.trim(),
            title: d.title || "Formateur Expert",
            bio: d.bio || "",
            specialties: Array.isArray(d.specialties) ? d.specialties : [],
            subjects: Array.isArray(d.subjects) ? d.subjects : [],
            experience: d.experience || 0,
            rating: d.rating || 0,
            totalStudents: d.totalStudents || 0,
            languages: Array.isArray(d.languages) ? d.languages : ["Français"],
            availability: Array.isArray(d.availability) ? d.availability : [],
            workingHours: Array.isArray(d.workingHours) ? d.workingHours : [],
            location: d.location || "",
            website: d.website || "",
            phone: d.phone || "",
            email: user?.email || "",
            isActive: d.isActive === true,
            joinedDate: d.joinedDate || new Date().toISOString(),
            lastActive: d.lastActive || new Date().toISOString(),
            profileImage: imgUrl.startsWith("/uploads") ? `${getBackendOrigin()}${imgUrl}` : imgUrl,
            acceptsMessages: d.acceptsMessages === true,
          })
          setIsProfileActive(d.isActive === true)
        }
        const reqRes = await apiClient.get("/manager/marketplace/requests", { params: { requestType: "EXPERTISE" } }) as any
        if (reqRes.success) setStudentRequests(Array.isArray(reqRes.data) ? reqRes.data : [])
        const sessRes = await apiClient.get("/manager/marketplace/requests", { params: { requestType: "SESSION" } }) as any
        if (sessRes.success) setSessionRequests(Array.isArray(sessRes.data) ? sessRes.data : [])
      } catch (e) {
        setError("Erreur lors du chargement des données")
      } finally {
        setIsLoading(false)
      }
    }
    load()
  }, [isAuthenticated, isAdmin, user, router, loading])

  const handleActivateProfile = async () => {
    try {
      const next = !isProfileActive
      const res = await apiClient.post("/manager/marketplace/activate", { isActive: next }) as any
      if (res.success) {
        setIsProfileActive(next)
        setProfile(prev => ({ ...prev, isActive: next }))
        toast.success(next ? "Profil activé avec succès" : "Profil désactivé avec succès")
      } else {
        toast.error(res.error?.message || "Erreur lors de l'activation")
      }
    } catch (e: any) {
      toast.error(e.message || "Erreur lors de l'activation")
    }
  }

  const handleProfileUpdate = async (updatedProfile: Partial<TutorProfile>) => {
    try {
      setIsSaving(true)
      const data = {
        bio: updatedProfile.bio ?? profile.bio,
        location: updatedProfile.location ?? profile.location,
        phone: updatedProfile.phone ?? profile.phone,
        website: updatedProfile.website ?? profile.website,
        title: updatedProfile.title ?? profile.title,
        specialties: updatedProfile.specialties ?? profile.specialties,
        subjects: updatedProfile.subjects ?? profile.subjects,
        languages: updatedProfile.languages ?? profile.languages,
        availability: updatedProfile.availability ?? profile.availability,
        workingHours: updatedProfile.workingHours ?? profile.workingHours,
        acceptsMessages: updatedProfile.acceptsMessages ?? profile.acceptsMessages,
      }
      const res = await apiClient.put("/manager/marketplace/profile", data) as any
      if (res.success) {
        setProfile(prev => ({ ...prev, ...data }))
        toast.success("Profil mis à jour avec succès")
      } else {
        toast.error("Erreur lors de la mise à jour")
      }
    } catch {
      toast.error("Erreur lors de la mise à jour")
    } finally {
      setIsSaving(false)
    }
  }

  const handleRequestAction = async (requestId: string, action: "accept" | "decline") => {
    try {
      const res = await apiClient.post(`/manager/marketplace/requests/${requestId}/action`, { action, managerId: user?.id }) as any
      if (res.success) {
        const newStatus: StudentRequest["status"] = action === "accept" ? "accepted" : "declined"
        const update = (list: StudentRequest[]): StudentRequest[] =>
          list.map(r => r.id === requestId ? { ...r, status: newStatus } : r)
        setStudentRequests(update)
        setSessionRequests(update)
        toast.success(action === "accept" ? "Demande acceptée" : "Demande refusée")
      }
    } catch { toast.error("Erreur lors du traitement") }
  }

  const handleDeleteRequest = async (requestId: string) => {
    try {
      const res = await apiClient.delete(`/manager/marketplace/requests/${requestId}`) as any
      if (res.success) {
        setStudentRequests(p => p.filter(r => r.id !== requestId))
        setSessionRequests(p => p.filter(r => r.id !== requestId))
        toast.success("Demande supprimée")
      }
    } catch { toast.error("Erreur suppression") }
  }

  if (isLoading) return <div className="flex h-full items-center justify-center"><EmeraldLoader /></div>

  const tabs = [
    { key: "profile", label: "Mon Profil" },
    { key: "requests", label: `Demandes expertise (${studentRequests.length})` },
    { key: "sessionRequests", label: `Demandes session (${sessionRequests.length})` },
  ] as const

  return (
    <div className="space-y-6 p-6">
      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-400">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}
      {showSuccessMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-400">
          <CheckCircle className="h-4 w-4 shrink-0" />
          Profil mis à jour avec succès
        </div>
      )}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#2ECC71]">Marketplace</p>
          <h1 className="text-2xl font-bold text-foreground">Profil Formateur</h1>
          <p className="text-sm text-muted-foreground">Gérez votre profil visible par les étudiants</p>
        </div>
        <Button
          onClick={handleActivateProfile}
          className={isProfileActive
            ? "bg-red-500 hover:bg-red-600 text-white"
            : "bg-[#2ECC71] hover:bg-[#27c066] text-white"}
        >
          {isProfileActive ? "Désactiver le profil" : "Activer le profil"}
        </Button>
      </div>

      <div className="flex gap-1 rounded-xl border border-border bg-muted/40 p-1 w-fit">
        {tabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === tab.key
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "profile" && (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="border-border/80 lg:col-span-2">
            <CardHeader><CardTitle className="text-base">Informations générales</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16">
                  <AvatarImage src={profile.profileImage} />
                  <AvatarFallback className="text-lg font-bold bg-[#2ECC71]/10 text-[#2ECC71]">
                    {profile.name.slice(0, 2).toUpperCase() || "?"}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold text-foreground">{profile.name}</p>
                  <p className="text-sm text-muted-foreground">{profile.email}</p>
                  <Badge className={isProfileActive ? "bg-emerald-500/10 text-emerald-700 border-emerald-500/30" : "bg-muted text-muted-foreground"}>
                    {isProfileActive ? "Actif" : "Inactif"}
                  </Badge>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Titre</Label>
                  <Input value={profile.title} onChange={e => setProfile(p => ({ ...p, title: e.target.value }))} />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Localisation</Label>
                  <Input value={profile.location} onChange={e => setProfile(p => ({ ...p, location: e.target.value }))} placeholder="Ville, Pays" />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Téléphone</Label>
                  <Input value={profile.phone || ""} onChange={e => setProfile(p => ({ ...p, phone: e.target.value }))} />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Site web</Label>
                  <Input value={profile.website || ""} onChange={e => setProfile(p => ({ ...p, website: e.target.value }))} />
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Biographie</Label>
                <Textarea value={profile.bio} onChange={e => setProfile(p => ({ ...p, bio: e.target.value }))} rows={4} />
              </div>
              <Button onClick={() => handleProfileUpdate(profile)} disabled={isSaving} className="bg-[#2ECC71] hover:bg-[#27c066] text-white gap-2">
                <Save className="h-4 w-4" />
                {isSaving ? "Enregistrement..." : "Enregistrer"}
              </Button>
            </CardContent>
          </Card>

          <div className="space-y-4">
            <Card className="border-border/80">
              <CardHeader className="pb-2"><CardTitle className="text-sm">Spécialités</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                <div className="flex flex-wrap gap-2">
                  {profile.specialties.map(s => (
                    <Badge key={s} variant="secondary" className="gap-1">
                      {s}
                      <button onClick={() => handleProfileUpdate({ specialties: profile.specialties.filter(x => x !== s) })}>
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
                <Dialog open={showAddSpecialtyDialog} onOpenChange={setShowAddSpecialtyDialog}>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm" className="gap-1 w-full"><Plus className="h-3 w-3" />Ajouter</Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader><DialogTitle>Ajouter des spécialités</DialogTitle></DialogHeader>
                    <div className="flex flex-wrap gap-2 py-2">
                      {availableSpecialties.map(s => (
                        <button
                          key={s}
                          onClick={() => setSelectedSpecialties(p => p.includes(s) ? p.filter(x => x !== s) : [...p, s])}
                          className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${selectedSpecialties.includes(s) ? "border-[#2ECC71] bg-[#2ECC71]/10 text-[#2ECC71]" : "border-border bg-muted/40"}`}
                        >{s}</button>
                      ))}
                    </div>
                    <Button onClick={() => { handleProfileUpdate({ specialties: [...new Set([...profile.specialties, ...selectedSpecialties])] }); setSelectedSpecialties([]); setShowAddSpecialtyDialog(false) }} className="bg-[#2ECC71] hover:bg-[#27c066] text-white">
                      Confirmer
                    </Button>
                  </DialogContent>
                </Dialog>
              </CardContent>
            </Card>

            <Card className="border-border/80">
              <CardHeader className="pb-2"><CardTitle className="text-sm">Statistiques</CardTitle></CardHeader>
              <CardContent className="space-y-3 text-sm">
                {[
                  { icon: Star, label: "Note", value: `${profile.rating}/5` },
                  { icon: Users, label: "Étudiants", value: profile.totalStudents },
                  { icon: Award, label: "Expérience", value: `${profile.experience} ans` },
                ].map(item => (
                  <div key={item.label} className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-muted-foreground"><item.icon className="h-4 w-4" />{item.label}</span>
                    <span className="font-semibold tabular-nums text-foreground">{item.value}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {(activeTab === "requests" || activeTab === "sessionRequests") && (
        <div className="space-y-3">
          {(activeTab === "requests" ? studentRequests : sessionRequests).length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/20 py-16 text-center">
              <MessageCircle className="mb-3 h-10 w-10 text-muted-foreground" />
              <p className="font-medium text-foreground">Aucune demande</p>
              <p className="text-sm text-muted-foreground">Les demandes apparaîtront ici</p>
            </div>
          ) : (
            (activeTab === "requests" ? studentRequests : sessionRequests).map(req => (
              <div key={req.id} className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={req.studentAvatar} />
                    <AvatarFallback>{req.studentName.slice(0, 2).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium text-foreground">{req.studentName}</p>
                    <p className="text-xs text-muted-foreground">{req.subject} · {req.studentLevel}</p>
                    <p className="text-xs text-muted-foreground">{req.description}</p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Badge variant={req.urgency === "high" ? "destructive" : "secondary"}>{req.urgency}</Badge>
                  {req.status === "pending" && (
                    <>
                      <Button size="sm" onClick={() => handleRequestAction(req.id, "accept")} className="bg-[#2ECC71] hover:bg-[#27c066] text-white gap-1"><Check className="h-3 w-3" />Accepter</Button>
                      <Button size="sm" variant="outline" onClick={() => handleRequestAction(req.id, "decline")} className="gap-1 border-red-200 text-red-600 hover:bg-red-50"><X className="h-3 w-3" />Refuser</Button>
                    </>
                  )}
                  {req.status !== "pending" && (
                    <Badge className={req.status === "accepted" ? "bg-emerald-500/10 text-emerald-700 border-emerald-500/30" : "bg-red-500/10 text-red-700 border-red-500/30"}>
                      {req.status === "accepted" ? "Accepté" : req.status === "declined" ? "Refusé" : "Terminé"}
                    </Badge>
                  )}
                  <button onClick={() => handleDeleteRequest(req.id)} className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-red-600">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}

