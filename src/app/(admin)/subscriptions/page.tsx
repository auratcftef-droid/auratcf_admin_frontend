"use client"
import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { useLanguage } from "@/components/shared/providers/language-provider"
import { useAuth } from "@/contexts/AuthContext"
import apiClient from "@/lib/api-client"
import useSWR from 'swr'
import UnifiedLoading from "@/components/shared/loading/UnifiedLoading"

const fetcher = (url: string) => apiClient.get(url).then(res => res)
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import {
  Search,
  Plus,
  MoreHorizontal,
  CreditCard,
  DollarSign,
  TrendingUp,
  Users,
  AlertCircle,
  CheckCircle,
  Edit,
  Eye,
  RefreshCw,
  Settings,
  Star,
  BookOpen,
  MessageSquare,
  Award,
  Zap,
  Loader2,
  X
} from "lucide-react"

export default function SubscriptionBilling() {
  const { t } = useLanguage()
  const { user, isAuthenticated, isAdmin } = useAuth()
  const [searchTerm, setSearchTerm] = useState("")
  const [filterPlan, setFilterPlan] = useState("all")
  const [filterStatus, setFilterStatus] = useState("all")
  const [isCreatePlanOpen, setIsCreatePlanOpen] = useState(false)
  const [isEditPlanOpen, setIsEditPlanOpen] = useState(false)
  const [isViewPlanOpen, setIsViewPlanOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [subscriptions, setSubscriptions] = useState<any[]>([])
  const [plans, setPlans] = useState<any[]>([])
  const [stats, setStats] = useState({
    totalRevenue: 0,
    activeSubscriptions: 0,
    monthlyGrowth: 0,
    churnRate: 0
  })
  
  // Pagination & Filter State for Payments
  const [paymentsPage, setPaymentsPage] = useState(1)
  const [paymentsLimit, setPaymentsLimit] = useState(10)
  const [paymentsSearch, setPaymentsSearch] = useState("")
  const [paymentsStatus, setPaymentsStatus] = useState("all")
  const [paymentsType, setPaymentsType] = useState("all")

  const [isCreateBannerOpen, setIsCreateBannerOpen] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState<any>(null)
  const [activeTab, setActiveTab] = useState("overview")
  const [banners, setBanners] = useState<any[]>([])
  const [editPlanFormData, setEditPlanFormData] = useState<any>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [createPlanFormData, setCreatePlanFormData] = useState<any>({
    name: '',
    nameEn: '',
    price: '',
    description: '',
    descriptionEn: '',
    tier: 'ESSENTIAL',
    billingCycle: 'monthly',
    features: [],
    featuresEn: [],
    maxSimulations: '',
    maxVoiceSims: '',
    maxImmSims: '',
    maxTcfTefSims: '',
    maxTests: '',
    maxLiveSessions: '',
    maxCourses: '',
    isActive: true,
    isPopular: false,
    color: 'blue'
  })

  // Load subscription data from backend via SWR
  const { data: plansResponse, isLoading: plansLoading } = useSWR(
    isAuthenticated && isAdmin ? '/admin/subscription-plans' : null,
    fetcher
  )

  const { data: subscriptionsResponse, isLoading: subscriptionsLoading } = useSWR(
    isAuthenticated && isAdmin ? '/subscriptions?limit=50' : null,
    fetcher
  )

  const { data: analyticsResponse, isLoading: analyticsLoading } = useSWR(
    isAuthenticated && isAdmin ? '/admin/subscription-analytics' : null,
    fetcher
  )

  // New Paginated Payments Fetching
  const paymentsQuery = new URLSearchParams({
    page: paymentsPage.toString(),
    limit: paymentsLimit.toString(),
    ...(paymentsSearch && { search: paymentsSearch }),
    ...(paymentsStatus !== 'all' && { status: paymentsStatus }),
    ...(paymentsType !== 'all' && { type: paymentsType })
  }).toString()

  const { data: paymentsResponse, isLoading: paymentsLoading } = useSWR(
    isAuthenticated && isAdmin ? `/admin/payments?${paymentsQuery}` : null,
    fetcher
  )

  useEffect(() => {
    if (plansResponse?.success && plansResponse?.data) {
      const plansData = (plansResponse.data as any).plans || plansResponse.data
      setPlans(Array.isArray(plansData) ? plansData : [])
    }
  }, [plansResponse])

  useEffect(() => {
    if (subscriptionsResponse?.success && subscriptionsResponse?.data) {
      setSubscriptions(Array.isArray(subscriptionsResponse.data) ? subscriptionsResponse.data : [])
    }
  }, [subscriptionsResponse])

  useEffect(() => {
    if (analyticsResponse?.success && analyticsResponse?.data) {
      setStats({
        totalRevenue: (analyticsResponse.data as any)?.totalRevenue || 0,
        activeSubscriptions: (analyticsResponse.data as any)?.activeSubscriptions || 0,
        monthlyGrowth: (analyticsResponse.data as any)?.monthlyGrowth || 0,
        churnRate: (analyticsResponse.data as any)?.churnRate || 0
      })
    }
  }, [analyticsResponse])

  // Create new subscription plan
  const handleSaveCreatePlan = async () => {
    try {
      setIsSaving(true)
      setError(null)
      setSuccess(null)

      // Collect form data
      const formData: any = {
        name: createPlanFormData.name,
        price: parseFloat(createPlanFormData.price) || 0,
        description: createPlanFormData.description,
        tier: createPlanFormData.tier,
        nameEn: createPlanFormData.nameEn,
        descriptionEn: createPlanFormData.descriptionEn,
        features: createPlanFormData.features,
        featuresEn: createPlanFormData.featuresEn,
        billingCycle: createPlanFormData.billingCycle,
        isActive: createPlanFormData.isActive,
        isPopular: createPlanFormData.isPopular,
        color: createPlanFormData.color,
        eligibleLevels: createPlanFormData.eligibleLevels,
      }

      // Handle numeric limits
      const handleLimitField = (value: any) => {
        if (value === null || value === '' || value === undefined) return null;
        const numValue = typeof value === 'string' ? parseInt(value) : value;
        return isNaN(numValue) ? null : numValue;
      };

      formData.maxSimulations = handleLimitField(createPlanFormData.maxSimulations);
      formData.maxVoiceSims = handleLimitField(createPlanFormData.maxVoiceSims);
      formData.maxImmSims = handleLimitField(createPlanFormData.maxImmSims);
      formData.maxTcfTefSims = handleLimitField(createPlanFormData.maxTcfTefSims);
      formData.maxLiveSessions = handleLimitField(createPlanFormData.maxLiveSessions);
      formData.maxTests = handleLimitField(createPlanFormData.maxTests);
      formData.maxCourses = handleLimitField(createPlanFormData.maxCourses);

      const response = await apiClient.post('/admin/subscription-plans', formData)
      if (response.success) {
        setPlans(prev => [...prev, response.data])
        setSuccess(t("Plan créé avec succès", "Plan created successfully"))
        setIsCreatePlanOpen(false)
        // Reset form
        setCreatePlanFormData({
          name: '',
          nameEn: '',
          price: '',
          description: '',
          descriptionEn: '',
          tier: 'ESSENTIAL',
          billingCycle: 'monthly',
          features: [],
          featuresEn: [],
          maxSimulations: '',
          maxVoiceSims: '',
          maxImmSims: '',
          maxTcfTefSims: '',
          maxTests: '',
          maxLiveSessions: '',
          maxCourses: '',
          isActive: true,
          isPopular: false,
          color: 'blue'
        })
      } else {
        setError(t("Erreur lors de la création du plan", "Error creating plan"))
      }
    } catch (error) {
      console.error('Error creating plan:', error)
      setError(t("Erreur lors de la création du plan", "Error creating plan"))
    } finally {
      setIsSaving(false)
    }
  }

  // Update subscription plan (legacy - keeping for backward compatibility)
  const handleUpdatePlan = async (planId: string, planData: any) => {
    try {
      setError(null)
      setSuccess(null)

      const response = await apiClient.put(`/admin/subscription-plans/${planId}`, planData)
      if (response.success) {
        setPlans(prev => prev.map(p => p.id === planId ? response.data : p))
        setSuccess(t("Plan mis à jour avec succès", "Plan updated successfully"))
        setIsEditPlanOpen(false)
      } else {
        setError(t("Erreur lors de la mise à jour du plan", "Error updating plan"))
      }
    } catch (error) {
      console.error('Error updating plan:', error)
      setError(t("Erreur lors de la mise à jour du plan", "Error updating plan"))
    }
  }

  const subscriptionPlans: any[] = plans

  const recentTransactions: any[] = paymentsResponse?.success && Array.isArray(paymentsResponse.data) 
    ? paymentsResponse.data 
    : []

  const paymentsPagination = (paymentsResponse?.success ? (paymentsResponse as any).pagination : null) || {
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0
  }

  const subscriptionAnalytics = {
    totalRevenue: stats.totalRevenue || 0,
    totalSubscribers: stats.activeSubscriptions || 0,
    monthlyGrowth: stats.monthlyGrowth || 0,
    churnRate: stats.churnRate || 0,
    averageRevenuePerUser: stats.totalRevenue && stats.activeSubscriptions ?
      Math.round(stats.totalRevenue / stats.activeSubscriptions) : 0,
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-500/10 text-green-400 border-green-500/20"
      case "pending":
        return "bg-yellow-500/10 text-yellow-400 border-yellow-500/20"
      case "failed":
        return "bg-red-500/10 text-red-400 border-red-500/20"
      default:
        return "bg-gray-500/10 text-gray-400 border-gray-500/20"
    }
  }

  const getPlanColor = (color: string) => {
    switch (color) {
      case "green":
        return "bg-green-500/10 text-green-400 border-green-500/20"
      case "blue":
        return "bg-blue-500/10 text-blue-400 border-blue-500/20"
      case "orange":
        return "bg-orange-500/10 text-orange-400 border-orange-500/20"
      case "purple":
        return "bg-purple-500/10 text-purple-400 border-purple-500/20"
      default:
        return "bg-gray-500/10 text-gray-400 border-gray-500/20"
    }
  }

  const handleEditPlan = (plan: any) => {
    setSelectedPlan(plan)
    setEditPlanFormData({
      name: plan.name,
      nameEn: plan.nameEn || '',
      price: plan.price,
      description: plan.description || '',
      descriptionEn: plan.descriptionEn || '',
      eligibleLevels: plan.eligibleLevels || [],
      tier: plan.tier || 'ESSENTIAL',
      billingCycle: plan.billingCycle || 'monthly',
      features: plan.features || [],
      featuresEn: plan.featuresEn || [],
      maxSimulations: plan.maxSimulations,
      maxVoiceSims: plan.maxVoiceSims,
      maxImmSims: plan.maxImmSims,
      maxTcfTefSims: plan.maxTcfTefSims,
      maxTests: plan.maxTests,
      maxLiveSessions: plan.maxLiveSessions,
      isActive: plan.isActive ?? true,
      isPopular: plan.isPopular ?? false,
      color: plan.color || 'blue'
    })
    setIsEditPlanOpen(true)
  }

  const handleSaveEditPlan = async () => {
    if (!selectedPlan || !editPlanFormData) return

    try {
      setIsSaving(true)
      setError(null)
      setSuccess(null)

      // Collect form data - include all limits and properties
      const formData: any = {
        name: editPlanFormData.name,
        nameEn: editPlanFormData.nameEn,
        price: parseFloat(editPlanFormData.price),
        description: editPlanFormData.description,
        descriptionEn: editPlanFormData.descriptionEn,
        tier: editPlanFormData.tier,
        billingCycle: editPlanFormData.billingCycle,
        features: editPlanFormData.features,
        featuresEn: editPlanFormData.featuresEn,
        isActive: editPlanFormData.isActive,
        isPopular: editPlanFormData.isPopular,
        color: editPlanFormData.color,
        eligibleLevels: editPlanFormData.eligibleLevels,
      }

      // Handle numeric limits - convert null/empty to number or null
      const handleLimitField = (value: any) => {
        if (value === null || value === '' || value === undefined) return null;
        const numValue = typeof value === 'string' ? parseInt(value) : value;
        return isNaN(numValue) ? null : numValue;
      };

      formData.maxSimulations = handleLimitField(editPlanFormData.maxSimulations);
      formData.maxVoiceSims = handleLimitField(editPlanFormData.maxVoiceSims);
      formData.maxImmSims = handleLimitField(editPlanFormData.maxImmSims);
      formData.maxTcfTefSims = handleLimitField(editPlanFormData.maxTcfTefSims);
      formData.maxLiveSessions = handleLimitField(editPlanFormData.maxLiveSessions);
      formData.maxTests = handleLimitField(editPlanFormData.maxTests);
      formData.maxCourses = handleLimitField(editPlanFormData.maxCourses);

      console.log('📤 Sending update request:', {
        id: selectedPlan.id,
        planName: selectedPlan.name,
        tier: selectedPlan.tier,
        plan: selectedPlan,
        formData
      });

      // Verify plan ID is valid (can be string like "pro" or CUID)
      if (!selectedPlan.id || (typeof selectedPlan.id !== 'string' && typeof selectedPlan.id !== 'number')) {
        setError(t("ID du plan invalide", "Invalid plan ID"))
        setIsSaving(false)
        return
      }

      // Send update
      const response = await apiClient.put(`/admin/subscription-plans/${selectedPlan.id}`, formData)
      if (response.success) {
        const updatedData = response.data as any
        setPlans(prev => prev.map(p => p.id === selectedPlan.id ? { ...p, ...updatedData } : p))
        setSuccess(t("Plan mis à jour avec succès", "Plan updated successfully"))
        setIsEditPlanOpen(false)
        setEditPlanFormData(null)
        setSelectedPlan(null)

        // Reload plans to show updated data
        const plansResponse = await apiClient.get('/admin/subscription-plans')
        if (plansResponse.success && plansResponse.data) {
          const plansData = (plansResponse.data as any).plans || plansResponse.data
          setPlans(Array.isArray(plansData) ? plansData : [])
        }
      } else {
        setError(t("Erreur lors de la mise à jour du plan", "Error updating plan"))
      }
    } catch (error: any) {
      console.error('❌ Error updating plan:', error)
      console.error('❌ Error details:', {
        message: error?.message,
        response: error?.response?.data,
        status: error?.response?.status
      })
      const errorMessage = error?.response?.data?.error?.message
        || error?.message
        || t("Erreur lors de la mise à jour du plan", "Error updating plan")
      setError(errorMessage)
    } finally {
      setIsSaving(false)
    }
  }

  const handleViewPlanDetails = (plan: any) => {
    setSelectedPlan(plan)
    setIsViewPlanOpen(true)
  }

  if (plansLoading || subscriptionsLoading || analyticsLoading) {
    return <UnifiedLoading message={t("Chargement des abonnements...", "Loading subscriptions...")} />
  }

  return (
    <div className="p-6 space-y-6 bg-[hsl(var(--background))] min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[hsl(var(--foreground))]">
            {t("Gestion des Abonnements", "Subscription Management")}
          </h1>
          <p className="text-[hsl(var(--muted-foreground))] mt-1">
            {t("Gérez les plans d'abonnement et la facturation", "Manage subscription plans and billing")}
          </p>
        </div>
        <Dialog open={isCreatePlanOpen} onOpenChange={setIsCreatePlanOpen}>
          <DialogTrigger asChild>
            <Button className="bg-[hsl(var(--primary))] hover:bg-blue-700 text-white">
              <Plus className="w-4 h-4 mr-2" />
              {t("Nouveau plan", "New Plan")}
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] text-[hsl(var(--foreground))] max-w-4xl">
            <DialogHeader>
              <DialogTitle>{t("Créer un nouveau plan d'abonnement", "Create New Subscription Plan")}</DialogTitle>
              <DialogDescription className="text-[hsl(var(--muted-foreground))]">
                {t("Définissez les caractéristiques du nouveau plan", "Define the characteristics of the new plan")}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-6 py-4 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[hsl(var(--foreground))]">{t("Nom du plan", "Plan Name")}</Label>
                  <Input
                    value={createPlanFormData.name}
                    onChange={(e) => setCreatePlanFormData({ ...createPlanFormData, name: e.target.value })}
                    placeholder={t("Ex: Premium Plus", "Ex: Premium Plus")}
                    className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] text-[hsl(var(--foreground))]"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[hsl(var(--foreground))]">{t("Nom (EN)", "Name (EN)")}</Label>
                  <Input
                    value={createPlanFormData.nameEn}
                    onChange={(e) => setCreatePlanFormData({ ...createPlanFormData, nameEn: e.target.value })}
                    placeholder={t("Ex: Premium Plus", "Ex: Premium Plus")}
                    className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] text-[hsl(var(--foreground))]"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[hsl(var(--foreground))]">{t("Prix (CFA)", "Price (CFA)")}</Label>
                  <Input
                    type="number"
                    value={createPlanFormData.price}
                    onChange={(e) => setCreatePlanFormData({ ...createPlanFormData, price: e.target.value })}
                    placeholder="9500"
                    className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] text-[hsl(var(--foreground))]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[hsl(var(--foreground))]">{t("Description", "Description")}</Label>
                  <Textarea
                    value={createPlanFormData.description}
                    onChange={(e) => setCreatePlanFormData({ ...createPlanFormData, description: e.target.value })}
                    placeholder={t("Décrivez les avantages de ce plan...", "Describe the benefits of this plan...")}
                    className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] text-[hsl(var(--foreground))]"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[hsl(var(--foreground))]">{t("Description (EN)", "Description (EN)")}</Label>
                  <Textarea
                    value={createPlanFormData.descriptionEn}
                    onChange={(e) => setCreatePlanFormData({ ...createPlanFormData, descriptionEn: e.target.value })}
                    placeholder={t("Describe the benefits...", "Describe the benefits...")}
                    className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] text-[hsl(var(--foreground))]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Select
                    value={createPlanFormData.billingCycle}
                    onValueChange={(val) => setCreatePlanFormData({ ...createPlanFormData, billingCycle: val })}
                  >
                    <SelectTrigger className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] text-[hsl(var(--foreground))]">
                      <SelectValue placeholder={t("Sélectionner la durée", "Select duration")} />
                    </SelectTrigger>
                    <SelectContent className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))]">
                      <SelectItem value="monthly">{t("Mensuel", "Monthly")}</SelectItem>
                      <SelectItem value="quarterly">{t("Trimestriel", "Quarterly")}</SelectItem>
                      <SelectItem value="yearly">{t("Annuel", "Yearly")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-[hsl(var(--foreground))]">{t("Niveau (Tier)", "Tier Level")}</Label>
                  <Select
                    value={createPlanFormData.tier}
                    onValueChange={(val) => setCreatePlanFormData({ ...createPlanFormData, tier: val })}
                  >
                    <SelectTrigger className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] text-[hsl(var(--foreground))]">
                      <SelectValue placeholder={t("Sélectionner le tier", "Select tier")} />
                    </SelectTrigger>
                    <SelectContent className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))]">
                      <SelectItem value="FREE">FREE</SelectItem>
                      <SelectItem value="ESSENTIAL">ESSENTIAL</SelectItem>
                      <SelectItem value="PREMIUM">PREMIUM</SelectItem>
                      <SelectItem value="PRO">PRO</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-3">
                <Label className="text-[hsl(var(--foreground))] flex items-center">
                  <BookOpen className="w-4 h-4 mr-2" />
                  {t("Niveaux de langue éligibles", "Eligible Language Levels")}
                </Label>
                <div className="grid grid-cols-3 gap-3">
                  {["A1", "A2", "B1", "B2", "C1", "C2"].map((level) => (
                    <div key={level} className="flex items-center space-x-2">
                      <Checkbox
                        id={`level-${level}`}
                        checked={(createPlanFormData.eligibleLevels || []).includes(level)}
                        onCheckedChange={(checked) => {
                          const current = createPlanFormData.eligibleLevels || [];
                          const next = checked
                            ? [...current, level]
                            : current.filter((l: string) => l !== level);
                          setCreatePlanFormData({ ...createPlanFormData, eligibleLevels: next });
                        }}
                        className="border-[hsl(var(--border))] dark:border-[hsl(var(--border))]"
                      />
                      <Label htmlFor={`level-${level}`} className="text-[hsl(var(--foreground))]">
                        {level} -{" "}
                        {level === "A1"
                          ? t("Débutant", "Beginner")
                          : level === "A2"
                            ? t("Élémentaire", "Elementary")
                            : level === "B1"
                              ? t("Intermédiaire", "Intermediate")
                              : level === "B2"
                                ? t("Inter. Supérieur", "Upper Inter.")
                                : level === "C1"
                                  ? t("Avancé", "Advanced")
                                  : t("Maîtrise", "Mastery")}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 border-t pt-4">
                <div className="space-y-2">
                  <Label className="text-[hsl(var(--foreground))]">{t("Simulations Totales max", "Max Total Simulations")}</Label>
                  <Input
                    type="number"
                    value={createPlanFormData.maxSimulations}
                    onChange={(e) => setCreatePlanFormData({ ...createPlanFormData, maxSimulations: e.target.value })}
                    placeholder={t("Ex: 100 (ou -1 pour illimité)", "Ex: 100 (or -1 for unlimited)")}
                    className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] text-[hsl(var(--foreground))]"
                  />
                  <p className="text-xs text-[hsl(var(--muted-foreground))]">{t("Cible l'ancienne version", "Backwards compatibility")}</p>
                </div>
                <div className="space-y-2">
                  <Label className="text-[hsl(var(--foreground))]">{t("Tests max", "Max Tests")}</Label>
                  <Input
                    type="number"
                    value={createPlanFormData.maxTests}
                    onChange={(e) => setCreatePlanFormData({ ...createPlanFormData, maxTests: e.target.value })}
                    placeholder={t("10 (ou -1 pour illimité)", "10 (or -1 for unlimited)")}
                    className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] text-[hsl(var(--foreground))]"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[hsl(var(--foreground))]">{t("Simulations Vocales", "Voice Simulations")}</Label>
                  <Input
                    type="number"
                    value={createPlanFormData.maxVoiceSims}
                    onChange={(e) => setCreatePlanFormData({ ...createPlanFormData, maxVoiceSims: e.target.value })}
                    placeholder={t("Illimité si vide", "Unlimited if empty")}
                    className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] text-[hsl(var(--foreground))]"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[hsl(var(--foreground))]">{t("Simulations Immigration", "Immigration Simulations")}</Label>
                  <Input
                    type="number"
                    value={createPlanFormData.maxImmSims}
                    onChange={(e) => setCreatePlanFormData({ ...createPlanFormData, maxImmSims: e.target.value })}
                    placeholder={t("Illimité si vide", "Unlimited if empty")}
                    className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] text-[hsl(var(--foreground))]"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[hsl(var(--foreground))]">{t("Simulations TCF/TEF", "TCF/TEF Simulations")}</Label>
                  <Input
                    type="number"
                    value={createPlanFormData.maxTcfTefSims}
                    onChange={(e) => setCreatePlanFormData({ ...createPlanFormData, maxTcfTefSims: e.target.value })}
                    placeholder={t("Illimité si vide", "Unlimited if empty")}
                    className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] text-[hsl(var(--foreground))]"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[hsl(var(--foreground))]">{t("Sessions live par mois", "Live Sessions per Month")}</Label>
                  <Input
                    type="number"
                    value={createPlanFormData.maxLiveSessions}
                    onChange={(e) => setCreatePlanFormData({ ...createPlanFormData, maxLiveSessions: e.target.value })}
                    placeholder={t("8 (ou -1 pour illimité)", "8 (or -1 for unlimited)")}
                    className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] text-[hsl(var(--foreground))]"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-[hsl(var(--foreground))]">{t("Niveau de support", "Support Level")}</Label>
                <Select>
                  <SelectTrigger className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] text-[hsl(var(--foreground))]">
                    <SelectValue placeholder={t("Sélectionner le niveau", "Select level")} />
                  </SelectTrigger>
                  <SelectContent className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))]">
                    <SelectItem value="community">
                      <div className="flex items-center">
                        <MessageSquare className="w-4 h-4 mr-2" />
                        {t("Communautaire", "Community")}
                      </div>
                    </SelectItem>
                    <SelectItem value="priority">
                      <div className="flex items-center">
                        <Star className="w-4 h-4 mr-2" />
                        {t("Prioritaire", "Priority")}
                      </div>
                    </SelectItem>
                    <SelectItem value="premium">
                      <div className="flex items-center">
                        <Award className="w-4 h-4 mr-2" />
                        {t("Premium", "Premium")}
                      </div>
                    </SelectItem>
                    <SelectItem value="vip">
                      <div className="flex items-center">
                        <Zap className="w-4 h-4 mr-2" />
                        {t("VIP", "VIP")}
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="isActive"
                    checked={createPlanFormData.isActive}
                    onCheckedChange={(checked) => setCreatePlanFormData({ ...createPlanFormData, isActive: !!checked })}
                  />
                  <Label htmlFor="isActive" className="text-[hsl(var(--foreground))]">{t("Plan Actif", "Plan Active")}</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="isPopular"
                    checked={createPlanFormData.isPopular}
                    onCheckedChange={(checked) => setCreatePlanFormData({ ...createPlanFormData, isPopular: !!checked })}
                  />
                  <Label htmlFor="isPopular" className="text-[hsl(var(--foreground))]">{t("Populaire (Badge)", "Popular (Badge)")}</Label>
                </div>
              </div>

              <div className="space-y-4 border-t pt-4">
                <Label className="text-[hsl(var(--foreground))] flex items-center">
                  <Settings className="w-4 h-4 mr-2" />
                  {t("Fonctionnalités incluses", "Included Features")}
                </Label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-xs">{t("Français", "French")}</Label>
                    <div className="flex space-x-2">
                      <Input
                        id="new-feature-fr"
                        placeholder={t("Ajouter...", "Add...")}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            const val = (e.target as HTMLInputElement).value;
                            if (val) {
                              setCreatePlanFormData({
                                ...createPlanFormData,
                                features: [...createPlanFormData.features, val]
                              });
                              (e.target as HTMLInputElement).value = '';
                            }
                          }
                        }}
                      />
                    </div>
                    <ul className="space-y-1 mt-2">
                      {createPlanFormData.features.map((f: string, i: number) => (
                        <li key={i} className="flex items-center justify-between text-sm bg-[hsl(var(--muted))] p-1 rounded px-2">
                          <span>{f}</span>
                          <button onClick={() => setCreatePlanFormData({
                            ...createPlanFormData,
                            features: createPlanFormData.features.filter((_: any, idx: number) => idx !== i)
                          })}>×</button>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs">{t("Anglais", "English")}</Label>
                    <div className="flex space-x-2">
                      <Input
                        id="new-feature-en"
                        placeholder={t("Add...", "Add...")}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            const val = (e.target as HTMLInputElement).value;
                            if (val) {
                              setCreatePlanFormData({
                                ...createPlanFormData,
                                featuresEn: [...createPlanFormData.featuresEn, val]
                              });
                              (e.target as HTMLInputElement).value = '';
                            }
                          }
                        }}
                      />
                    </div>
                    <ul className="space-y-1 mt-2">
                      {createPlanFormData.featuresEn.map((f: string, i: number) => (
                        <li key={i} className="flex items-center justify-between text-sm bg-[hsl(var(--muted))] p-1 rounded px-2">
                          <span>{f}</span>
                          <button onClick={() => setCreatePlanFormData({
                            ...createPlanFormData,
                            featuresEn: createPlanFormData.featuresEn.filter((_: any, idx: number) => idx !== i)
                          })}>×</button>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-4">
                <Button variant="outline" onClick={() => setIsCreatePlanOpen(false)} className="border-[hsl(var(--border))] dark:border-[hsl(var(--border))]">
                  {t("Annuler", "Cancel")}
                </Button>
                <Button
                  onClick={handleSaveCreatePlan}
                  disabled={isSaving}
                  className="bg-[hsl(var(--primary))] hover:bg-blue-700 text-white"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      {t("Création...", "Creating...")}
                    </>
                  ) : (
                    t("Créer le plan", "Create Plan")
                  )}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        <Dialog open={isEditPlanOpen} onOpenChange={setIsEditPlanOpen}>
          <DialogContent className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] text-[hsl(var(--foreground))] max-w-4xl">
            <DialogHeader>
              <DialogTitle>
                {t("Modifier le plan", "Edit Plan")}: {selectedPlan?.name}
              </DialogTitle>
              <DialogDescription className="text-[hsl(var(--muted-foreground))]">
                {t("Modifiez les paramètres du plan d'abonnement", "Modify subscription plan settings")}
              </DialogDescription>
            </DialogHeader>
            {selectedPlan && editPlanFormData && (
              <div className="space-y-6 py-4 max-h-[70vh] overflow-y-auto">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-[hsl(var(--foreground))]">{t("Nom du plan", "Plan Name")}</Label>
                    <Input
                      value={editPlanFormData.name}
                      onChange={(e) => setEditPlanFormData({ ...editPlanFormData, name: e.target.value })}
                      className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] text-[hsl(var(--foreground))]"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[hsl(var(--foreground))]">{t("Nom (EN)", "Name (EN)")}</Label>
                    <Input
                      value={editPlanFormData.nameEn}
                      onChange={(e) => setEditPlanFormData({ ...editPlanFormData, nameEn: e.target.value })}
                      className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] text-[hsl(var(--foreground))]"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[hsl(var(--foreground))]">{t("Prix (CFA)", "Price (CFA)")}</Label>
                    <Input
                      type="number"
                      value={editPlanFormData.price}
                      onChange={(e) => setEditPlanFormData({ ...editPlanFormData, price: e.target.value })}
                      className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] text-[hsl(var(--foreground))]"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[hsl(var(--foreground))]">{t("Couleur", "Color")}</Label>
                    <Select
                      value={editPlanFormData.color}
                      onValueChange={(val) => setEditPlanFormData({ ...editPlanFormData, color: val })}
                    >
                      <SelectTrigger className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] text-[hsl(var(--foreground))]">
                        <SelectValue placeholder={t("Choisir une couleur", "Choose color")} />
                      </SelectTrigger>
                      <SelectContent className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))]">
                        <SelectItem value="green">🟢 {t("Vert", "Green")}</SelectItem>
                        <SelectItem value="blue">🔵 {t("Bleu", "Blue")}</SelectItem>
                        <SelectItem value="orange">🟠 {t("Orange", "Orange")}</SelectItem>
                        <SelectItem value="purple">🟣 {t("Violet", "Purple")}</SelectItem>
                        <SelectItem value="red">🔴 {t("Rouge", "Red")}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-[hsl(var(--foreground))]">{t("Description", "Description")}</Label>
                    <Textarea
                      value={editPlanFormData.description}
                      onChange={(e) => setEditPlanFormData({ ...editPlanFormData, description: e.target.value })}
                      className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] text-[hsl(var(--foreground))]"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[hsl(var(--foreground))]">{t("Description (EN)", "Description (EN)")}</Label>
                    <Textarea
                      value={editPlanFormData.descriptionEn}
                      onChange={(e) => setEditPlanFormData({ ...editPlanFormData, descriptionEn: e.target.value })}
                      className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] text-[hsl(var(--foreground))]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-[hsl(var(--foreground))]">{t("Tier", "Tier")}</Label>
                    <Select
                      value={editPlanFormData.tier}
                      onValueChange={(val) => setEditPlanFormData({ ...editPlanFormData, tier: val })}
                    >
                      <SelectTrigger className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] text-[hsl(var(--foreground))]">
                        <SelectValue placeholder={t("Tier", "Tier")} />
                      </SelectTrigger>
                      <SelectContent className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))]">
                        <SelectItem value="FREE">FREE</SelectItem>
                        <SelectItem value="ESSENTIAL">ESSENTIAL</SelectItem>
                        <SelectItem value="PREMIUM">PREMIUM</SelectItem>
                        <SelectItem value="PRO">PRO</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[hsl(var(--foreground))]">{t("Cycle", "Cycle")}</Label>
                    <Select
                      value={editPlanFormData.billingCycle}
                      onValueChange={(val) => setEditPlanFormData({ ...editPlanFormData, billingCycle: val })}
                    >
                      <SelectTrigger className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] text-[hsl(var(--foreground))]">
                        <SelectValue placeholder={t("Cycle", "Cycle")} />
                      </SelectTrigger>
                      <SelectContent className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))]">
                        <SelectItem value="monthly">{t("Mensuel", "Monthly")}</SelectItem>
                        <SelectItem value="quarterly">{t("Trimestriel", "Quarterly")}</SelectItem>
                        <SelectItem value="yearly">{t("Annuel", "Yearly")}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-3">
                  <Label className="text-[hsl(var(--foreground))] flex items-center">
                    <BookOpen className="w-4 h-4 mr-2" />
                    {t("Niveaux éligibles", "Eligible Levels")}
                  </Label>
                  <div className="grid grid-cols-3 gap-3">
                    {["A1", "A2", "B1", "B2", "C1", "C2"].map((level) => (
                      <div key={level} className="flex items-center space-x-2">
                        <Checkbox
                          id={`edit-level-${level}`}
                          checked={editPlanFormData.eligibleLevels?.includes(level)}
                          onCheckedChange={(checked) => {
                            const newLevels = checked
                              ? [...editPlanFormData.eligibleLevels, level]
                              : editPlanFormData.eligibleLevels.filter((l: string) => l !== level);
                            setEditPlanFormData({ ...editPlanFormData, eligibleLevels: newLevels });
                          }}
                          className="border-[hsl(var(--border))] dark:border-[hsl(var(--border))]"
                        />
                        <Label htmlFor={`edit-level-${level}`} className="text-[hsl(var(--foreground))]">
                          {level}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-[hsl(var(--foreground))]">{t("Simulations Totales max", "Max Total Simulations")}</Label>
                    <Input
                      type="number"
                      value={editPlanFormData.maxSimulations !== undefined && editPlanFormData.maxSimulations !== null
                        ? String(editPlanFormData.maxSimulations === -1 ? "" : editPlanFormData.maxSimulations)
                        : (selectedPlan.maxSimulations === -1 || selectedPlan.maxSimulations === null
                          ? ""
                          : String(selectedPlan.maxSimulations))}
                      onChange={(e) => {
                        const val = e.target.value;
                        setEditPlanFormData({
                          ...editPlanFormData,
                          maxSimulations: val === "" ? null : (isNaN(parseInt(val)) ? null : parseInt(val))
                        });
                      }}
                      placeholder={t("Ex: 25 (ou -1 pour illimité)", "Ex: 25 (or -1 for unlimited)")}
                      className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] text-[hsl(var(--foreground))]"
                    />
                    <p className="text-xs text-[hsl(var(--muted-foreground))]">{t("Compatible ancienne version", "Backwards compatibility")}</p>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[hsl(var(--foreground))]">{t("Simulations Vocales", "Voice Simulations")}</Label>
                    <Input
                      type="number"
                      value={editPlanFormData.maxVoiceSims !== undefined && editPlanFormData.maxVoiceSims !== null
                        ? String(editPlanFormData.maxVoiceSims === -1 ? "" : editPlanFormData.maxVoiceSims)
                        : (selectedPlan.maxVoiceSims === -1 || selectedPlan.maxVoiceSims === null
                          ? ""
                          : String(selectedPlan.maxVoiceSims))}
                      onChange={(e) => {
                        const val = e.target.value;
                        setEditPlanFormData({
                          ...editPlanFormData,
                          maxVoiceSims: val === "" ? null : (isNaN(parseInt(val)) ? null : parseInt(val))
                        });
                      }}
                      placeholder={t("Illimité si vide", "Unlimited if empty")}
                      className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] text-[hsl(var(--foreground))]"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[hsl(var(--foreground))]">{t("Simulations Immigration", "Immigration Simulations")}</Label>
                    <Input
                      type="number"
                      value={editPlanFormData.maxImmSims !== undefined && editPlanFormData.maxImmSims !== null
                        ? String(editPlanFormData.maxImmSims === -1 ? "" : editPlanFormData.maxImmSims)
                        : (selectedPlan.maxImmSims === -1 || selectedPlan.maxImmSims === null
                          ? ""
                          : String(selectedPlan.maxImmSims))}
                      onChange={(e) => {
                        const val = e.target.value;
                        setEditPlanFormData({
                          ...editPlanFormData,
                          maxImmSims: val === "" ? null : (isNaN(parseInt(val)) ? null : parseInt(val))
                        });
                      }}
                      placeholder={t("Illimité si vide", "Unlimited if empty")}
                      className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] text-[hsl(var(--foreground))]"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[hsl(var(--foreground))]">{t("Simulations TCF/TEF", "TCF/TEF Simulations")}</Label>
                    <Input
                      type="number"
                      value={editPlanFormData.maxTcfTefSims !== undefined && editPlanFormData.maxTcfTefSims !== null
                        ? String(editPlanFormData.maxTcfTefSims === -1 ? "" : editPlanFormData.maxTcfTefSims)
                        : (selectedPlan.maxTcfTefSims === -1 || selectedPlan.maxTcfTefSims === null
                          ? ""
                          : String(selectedPlan.maxTcfTefSims))}
                      onChange={(e) => {
                        const val = e.target.value;
                        setEditPlanFormData({
                          ...editPlanFormData,
                          maxTcfTefSims: val === "" ? null : (isNaN(parseInt(val)) ? null : parseInt(val))
                        });
                      }}
                      placeholder={t("Illimité si vide", "Unlimited if empty")}
                      className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] text-[hsl(var(--foreground))]"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[hsl(var(--foreground))]">{t("Sessions live", "Live Sessions")}</Label>
                    <Input
                      type="number"
                      value={editPlanFormData.maxLiveSessions !== undefined && editPlanFormData.maxLiveSessions !== null
                        ? String(editPlanFormData.maxLiveSessions === -1 ? "" : editPlanFormData.maxLiveSessions)
                        : (selectedPlan.maxLiveSessions === -1 || selectedPlan.maxLiveSessions === null
                          ? ""
                          : String(selectedPlan.maxLiveSessions))}
                      onChange={(e) => {
                        const val = e.target.value;
                        setEditPlanFormData({
                          ...editPlanFormData,
                          maxLiveSessions: val === "" ? null : (isNaN(parseInt(val)) ? null : parseInt(val))
                        });
                      }}
                      placeholder={t("Illimité si vide", "Unlimited if empty")}
                      className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] text-[hsl(var(--foreground))]"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[hsl(var(--foreground))]">{t("Tests max", "Max Tests")}</Label>
                    <Input
                      type="number"
                      value={editPlanFormData.maxTests !== undefined && editPlanFormData.maxTests !== null
                        ? String(editPlanFormData.maxTests === -1 ? "" : editPlanFormData.maxTests)
                        : (selectedPlan.maxTests === -1 || selectedPlan.maxTests === null
                          ? ""
                          : String(selectedPlan.maxTests))}
                      onChange={(e) => {
                        const val = e.target.value;
                        setEditPlanFormData({
                          ...editPlanFormData,
                          maxTests: val === "" ? null : (isNaN(parseInt(val)) ? null : parseInt(val))
                        });
                      }}
                      placeholder={t("Illimité si vide", "Unlimited if empty")}
                      className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] text-[hsl(var(--foreground))]"
                    />
                  </div>
                </div>

                <div className="flex justify-end space-x-2 pt-4">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsEditPlanOpen(false)
                      setEditPlanFormData(null)
                      setSelectedPlan(null)
                    }}
                    disabled={isSaving}
                    className="border-[hsl(var(--border))] dark:border-[hsl(var(--border))]"
                  >
                    {t("Annuler", "Cancel")}
                  </Button>
                  <Button
                    onClick={handleSaveEditPlan}
                    disabled={isSaving}
                    className="bg-[hsl(var(--primary))] hover:bg-blue-700 text-white"
                  >
                    {isSaving ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        {t("Enregistrement...", "Saving...")}
                      </>
                    ) : (
                      t("Sauvegarder", "Save Changes")
                    )}
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* View Plan Details Dialog */}
        <Dialog open={isViewPlanOpen} onOpenChange={setIsViewPlanOpen}>
          <DialogContent className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] text-[hsl(var(--foreground))] max-w-4xl">
            <DialogHeader>
              <DialogTitle>
                {t("Détails du plan", "Plan Details")}: {selectedPlan?.name}
              </DialogTitle>
              <DialogDescription className="text-[hsl(var(--muted-foreground))]">
                {t("Informations complètes sur le plan d'abonnement", "Complete information about the subscription plan")}
              </DialogDescription>
            </DialogHeader>
            {selectedPlan && (
              <div className="space-y-6 py-4 max-h-[70vh] overflow-y-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Basic Information */}
                  <Card className="bg-[hsl(var(--muted))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))]">
                    <CardHeader>
                      <CardTitle className="text-[hsl(var(--foreground))]">{t("Informations de base", "Basic Information")}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <Label className="text-sm font-medium text-[hsl(var(--muted-foreground))]">{t("Nom", "Name")}</Label>
                        <p className="text-[hsl(var(--foreground))] font-medium">{selectedPlan.name}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium text-[hsl(var(--muted-foreground))]">{t("Nom (EN)", "Name (EN)")}</Label>
                        <p className="text-[hsl(var(--foreground))]">{selectedPlan.nameEn || t("Non défini", "Not defined")}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium text-[hsl(var(--muted-foreground))]">{t("Niveau", "Tier")}</Label>
                        <Badge variant="outline" className={getPlanColor(selectedPlan.tier)}>
                          {selectedPlan.tier}
                        </Badge>
                      </div>
                      <div>
                        <Label className="text-sm font-medium text-[hsl(var(--muted-foreground))]">{t("Prix", "Price")}</Label>
                        <p className="text-[hsl(var(--foreground))] font-bold text-lg">
                          {selectedPlan.price === 0 ? t("Gratuit", "Free") : `${selectedPlan.price.toLocaleString()} ${selectedPlan.currency}`}
                        </p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium text-[hsl(var(--muted-foreground))]">{t("Cycle de facturation", "Billing Cycle")}</Label>
                        <p className="text-[hsl(var(--foreground))]">{selectedPlan.billingCycle}</p>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Features and Limitations */}
                  <Card className="bg-[hsl(var(--muted))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))]">
                    <CardHeader>
                      <CardTitle className="text-[hsl(var(--foreground))]">{t("Fonctionnalités", "Features")}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <Label className="text-sm font-medium text-[hsl(var(--muted-foreground))]">{t("Fonctionnalités", "Features")}</Label>
                        <ul className="list-disc list-inside space-y-1 mt-2">
                          {selectedPlan.features?.map((feature: string, index: number) => (
                            <li key={index} className="text-[hsl(var(--foreground))] text-sm">{feature}</li>
                          ))}
                        </ul>
                      </div>
                      {selectedPlan.featuresEn && selectedPlan.featuresEn.length > 0 && (
                        <div>
                          <Label className="text-sm font-medium text-[hsl(var(--muted-foreground))]">{t("Fonctionnalités (EN)", "Features (EN)")}</Label>
                          <ul className="list-disc list-inside space-y-1 mt-2">
                            {selectedPlan.featuresEn.map((feature: string, index: number) => (
                              <li key={index} className="text-[hsl(var(--foreground))] text-sm">{feature}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>

                {/* Limits and Statistics */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card className="bg-[hsl(var(--muted))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))]">
                    <CardHeader>
                      <CardTitle className="text-[hsl(var(--foreground))]">{t("Limites", "Limits")}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label className="text-sm font-medium text-[hsl(var(--muted-foreground))]">{t("Simulations max", "Max Simulations")}</Label>
                          <p className="text-[hsl(var(--foreground))] font-medium">
                            {selectedPlan.maxSimulations === -1 ? t("Illimité", "Unlimited") : selectedPlan.maxSimulations}
                          </p>
                        </div>
                        <div>
                          <Label className="text-sm font-medium text-[hsl(var(--muted-foreground))]">{t("Sessions live max", "Max Live Sessions")}</Label>
                          <p className="text-[hsl(var(--foreground))] font-medium">
                            {selectedPlan.maxLiveSessions === -1 ? t("Illimité", "Unlimited") : selectedPlan.maxLiveSessions}
                          </p>
                        </div>
                        <div>
                          <Label className="text-sm font-medium text-[hsl(var(--muted-foreground))]">{t("Cours max", "Max Courses")}</Label>
                          <p className="text-[hsl(var(--foreground))] font-medium">
                            {selectedPlan.maxCourses === -1 ? t("Illimité", "Unlimited") : selectedPlan.maxCourses}
                          </p>
                        </div>
                        <div>
                          <Label className="text-sm font-medium text-[hsl(var(--muted-foreground))]">{t("Tests max", "Max Tests")}</Label>
                          <p className="text-[hsl(var(--foreground))] font-medium">
                            {selectedPlan.maxTests === -1 ? t("Illimité", "Unlimited") : selectedPlan.maxTests}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-[hsl(var(--muted))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))]">
                    <CardHeader>
                      <CardTitle className="text-[hsl(var(--foreground))]">{t("Statistiques", "Statistics")}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <Label className="text-sm font-medium text-[hsl(var(--muted-foreground))]">{t("Abonnés actifs", "Active Subscribers")}</Label>
                        <p className="text-[hsl(var(--foreground))] font-bold text-2xl">{(selectedPlan.subscribers || 0).toLocaleString()}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium text-[hsl(var(--muted-foreground))]">{t("Revenus mensuels", "Monthly Revenue")}</Label>
                        <p className="text-[hsl(var(--foreground))] font-bold text-lg">
                          {selectedPlan.revenue === 0 ? "0" : `${(selectedPlan.revenue / 1000000).toFixed(1)}M`} {selectedPlan.currency}
                        </p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Label className="text-sm font-medium text-[hsl(var(--muted-foreground))]">{t("Statut", "Status")}</Label>
                        <Badge variant={selectedPlan.isActive ? "default" : "secondary"}>
                          {selectedPlan.isActive ? t("Actif", "Active") : t("Inactif", "Inactive")}
                        </Badge>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Label className="text-sm font-medium text-[hsl(var(--muted-foreground))]">{t("Populaire", "Popular")}</Label>
                        <Badge variant={selectedPlan.isPopular ? "default" : "outline"}>
                          {selectedPlan.isPopular ? t("Oui", "Yes") : t("Non", "No")}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Description */}
                <Card className="bg-[hsl(var(--muted))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))]">
                  <CardHeader>
                    <CardTitle className="text-[hsl(var(--foreground))]">{t("Description", "Description")}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-[hsl(var(--foreground))]">{selectedPlan.description}</p>
                    {selectedPlan.descriptionEn && (
                      <div className="mt-4">
                        <Label className="text-sm font-medium text-[hsl(var(--muted-foreground))]">{t("Description (EN)", "Description (EN)")}</Label>
                        <p className="text-[hsl(var(--foreground))] mt-2">{selectedPlan.descriptionEn}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <div className="flex justify-end space-x-2 pt-4">
                  <Button variant="outline" onClick={() => setIsViewPlanOpen(false)} className="border-[hsl(var(--border))] dark:border-[hsl(var(--border))]">
                    {t("Fermer", "Close")}
                  </Button>
                  <Button
                    className="bg-[hsl(var(--primary))] hover:bg-blue-700 text-white"
                    onClick={() => {
                      setIsViewPlanOpen(false)
                      handleEditPlan(selectedPlan)
                    }}
                  >
                    {t("Modifier", "Edit")}
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Create Banner Dialog */}
        <Dialog open={isCreateBannerOpen} onOpenChange={setIsCreateBannerOpen}>
          <DialogTrigger asChild>
            <Button className="bg-[hsl(var(--success))] hover:bg-green-700 text-white ml-2">
              <Plus className="w-4 h-4 mr-2" />
              {t("Nouvelle bannière", "New Banner")}
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] text-[hsl(var(--foreground))] max-w-2xl">
            <DialogHeader>
              <DialogTitle>{t("Créer une bannière promotionnelle", "Create Promotion Banner")}</DialogTitle>
              <DialogDescription className="text-[hsl(var(--muted-foreground))]">
                {t("Créez des bannières pour promouvoir des offres et des réductions", "Create banners to promote offers and discounts")}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-6 py-4">
              <div className="space-y-2">
                <Label className="text-[hsl(var(--foreground))]">{t("Titre de la bannière", "Banner Title")}</Label>
                <Input
                  placeholder={t("Ex: Réduction de 50% sur Premium", "Ex: 50% off Premium")}
                  className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] text-[hsl(var(--foreground))]"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-[hsl(var(--foreground))]">{t("Description", "Description")}</Label>
                <Textarea
                  placeholder={t("Décrivez l'offre promotionnelle...", "Describe the promotional offer...")}
                  className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] text-[hsl(var(--foreground))]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[hsl(var(--foreground))]">{t("Type de réduction", "Discount Type")}</Label>
                  <Select>
                    <SelectTrigger className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] text-[hsl(var(--foreground))]">
                      <SelectValue placeholder={t("Sélectionner le type", "Select type")} />
                    </SelectTrigger>
                    <SelectContent className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))]">
                      <SelectItem value="percentage">{t("Pourcentage", "Percentage")}</SelectItem>
                      <SelectItem value="fixed">{t("Montant fixe", "Fixed Amount")}</SelectItem>
                      <SelectItem value="free">{t("Gratuit", "Free")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-[hsl(var(--foreground))]">{t("Valeur de la réduction", "Discount Value")}</Label>
                  <Input
                    type="number"
                    placeholder="50"
                    className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] text-[hsl(var(--foreground))]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[hsl(var(--foreground))]">{t("Date de début", "Start Date")}</Label>
                  <Input
                    type="date"
                    className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] text-[hsl(var(--foreground))]"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[hsl(var(--foreground))]">{t("Date de fin", "End Date")}</Label>
                  <Input
                    type="date"
                    className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] text-[hsl(var(--foreground))]"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-[hsl(var(--foreground))]">{t("Couleur de la bannière", "Banner Color")}</Label>
                <Select>
                  <SelectTrigger className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] text-[hsl(var(--foreground))]">
                    <SelectValue placeholder={t("Choisir une couleur", "Choose color")} />
                  </SelectTrigger>
                  <SelectContent className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))]">
                    <SelectItem value="red">🔴 {t("Rouge", "Red")}</SelectItem>
                    <SelectItem value="blue">🔵 {t("Bleu", "Blue")}</SelectItem>
                    <SelectItem value="green">🟢 {t("Vert", "Green")}</SelectItem>
                    <SelectItem value="purple">🟣 {t("Violet", "Purple")}</SelectItem>
                    <SelectItem value="orange">🟠 {t("Orange", "Orange")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox id="isActive" className="border-[hsl(var(--border))] dark:border-[hsl(var(--border))]" />
                <Label htmlFor="isActive" className="text-[hsl(var(--foreground))]">
                  {t("Bannière active", "Banner Active")}
                </Label>
              </div>

              <div className="flex justify-end space-x-2 pt-4">
                <Button variant="outline" onClick={() => setIsCreateBannerOpen(false)} className="border-[hsl(var(--border))] dark:border-[hsl(var(--border))]">
                  {t("Annuler", "Cancel")}
                </Button>
                <Button className="bg-[hsl(var(--success))] hover:bg-green-700 text-white">
                  {t("Créer la bannière", "Create Banner")}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Revenue Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-[hsl(var(--muted-foreground))]">
              {t("Revenus Totaux", "Total Revenue")}
            </CardTitle>
            <DollarSign className="h-4 w-4 text-[hsl(var(--success))]" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-[hsl(var(--foreground))]">
              {(subscriptionAnalytics.totalRevenue / 1000000).toFixed(1)}M CFA
            </div>
            <p className="text-xs text-[hsl(var(--success))] flex items-center mt-1">
              <TrendingUp className="w-3 h-3 mr-1" />+{subscriptionAnalytics.monthlyGrowth}%{" "}
              {t("ce mois", "this month")}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-[hsl(var(--muted-foreground))]">
              {t("Abonnés Actifs", "Active Subscribers")}
            </CardTitle>
            <Users className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-[hsl(var(--foreground))]">
              {(subscriptionAnalytics.totalSubscribers || 0).toLocaleString()}
            </div>
            <p className="text-xs text-blue-500 flex items-center mt-1">
              <TrendingUp className="w-3 h-3 mr-1" />
              +12% {t("ce mois", "this month")}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-[hsl(var(--muted-foreground))]">
              {t("ARPU Moyen", "Average ARPU")}
            </CardTitle>
            <CreditCard className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-[hsl(var(--foreground))]">
              {(subscriptionAnalytics.averageRevenuePerUser || 0).toLocaleString()} CFA
            </div>
            <p className="text-xs text-purple-500 flex items-center mt-1">
              <TrendingUp className="w-3 h-3 mr-1" />
              +5% {t("ce mois", "this month")}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-[hsl(var(--muted-foreground))]">
              {t("Taux de Désabonnement", "Churn Rate")}
            </CardTitle>
            <AlertCircle className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-[hsl(var(--foreground))]">{subscriptionAnalytics.churnRate}%</div>
            <p className="text-xs text-yellow-500 flex items-center mt-1">
              <TrendingUp className="w-3 h-3 mr-1" />
              -0.8% {t("ce mois", "this month")}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Subscription Management Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] dark:border-[hsl(var(--border))]">
          <TabsTrigger
            value="overview"
            className="data-[state=active]:bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] data-[state=active]:text-[hsl(var(--foreground))]"
          >
            <CreditCard className="w-4 h-4 mr-2" />
            {t("Vue d'ensemble", "Overview")}
          </TabsTrigger>
          <TabsTrigger
            value="plans"
            className="data-[state=active]:bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] data-[state=active]:text-[hsl(var(--foreground))]"
          >
            <Users className="w-4 h-4 mr-2" />
            {t("Plans d'abonnement", "Subscription Plans")}
          </TabsTrigger>
          <TabsTrigger
            value="banners"
            className="data-[state=active]:bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] data-[state=active]:text-[hsl(var(--foreground))]"
          >
            <Zap className="w-4 h-4 mr-2" />
            {t("Bannières", "Banners")}
          </TabsTrigger>
          <TabsTrigger
            value="transactions"
            className="data-[state=active]:bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] data-[state=active]:text-[hsl(var(--foreground))]"
          >
            <DollarSign className="w-4 h-4 mr-2" />
            {t("Transactions", "Transactions")}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Subscription Plans Overview */}
            <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] shadow-sm">
              <CardHeader>
                <CardTitle className="text-[hsl(var(--foreground))]">
                  {t("Répartition des Abonnements", "Subscription Distribution")}
                </CardTitle>
                <CardDescription className="text-[hsl(var(--muted-foreground))]">
                  {t("Distribution des utilisateurs par plan", "User distribution by plan")}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {subscriptionPlans.length > 0 ? (
                  <div className="space-y-4">
                    {subscriptionPlans.map((plan) => (
                      <div
                        key={plan.id}
                        className="flex items-center justify-between p-4 bg-[hsl(var(--muted))] rounded-lg border border-[hsl(var(--border))] dark:border-[hsl(var(--border))]"
                      >
                        <div className="flex items-center space-x-3">
                          <Badge variant="outline" className={getPlanColor(plan.color)}>
                            {plan.name}
                          </Badge>
                          <div>
                            <p className="font-medium text-[hsl(var(--foreground))]">
                              {(plan.subscribers || 0).toLocaleString()} {t("abonnés", "subscribers")}
                            </p>
                            <p className="text-sm text-[hsl(var(--muted-foreground))]">
                              {plan.price === 0 ? t("Gratuit", "Free") : `${plan.price.toLocaleString()} CFA/mois`}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-[hsl(var(--foreground))]">
                            {plan.revenue === 0 ? "0" : `${(plan.revenue / 1000000).toFixed(1)}M`} CFA
                          </p>
                          <p className="text-sm text-[hsl(var(--muted-foreground))]">{t("Revenus", "Revenue")}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="text-[hsl(var(--muted-foreground))]">
                      <CreditCard className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p className="text-lg font-medium">Aucun plan d'abonnement</p>
                      <p className="text-sm">Les plans d'abonnement apparaîtront ici une fois créés</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] shadow-sm">
              <CardHeader>
                <CardTitle className="text-[hsl(var(--foreground))]">{t("Activité Récente", "Recent Activity")}</CardTitle>
                <CardDescription className="text-[hsl(var(--muted-foreground))]">
                  {t("Dernières transactions et abonnements", "Latest transactions and subscriptions")}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {recentTransactions.length > 0 ? (
                  <div className="space-y-4">
                    {recentTransactions.slice(0, 5).map((transaction) => (
                      <div
                        key={transaction.id}
                        className="flex items-center justify-between p-3 bg-[hsl(var(--muted))]/50 rounded-lg border border-[hsl(var(--border))] dark:border-[hsl(var(--border))]/50"
                      >
                        <div className="flex items-center space-x-3">
                          <div
                            className={`w-2 h-2 rounded-full ${transaction.status === "completed"
                              ? "bg-green-500"
                              : transaction.status === "pending"
                                ? "bg-yellow-500"
                                : "bg-red-500"
                              }`}
                          />
                          <div>
                            <p className="font-medium text-[hsl(var(--foreground))]">{transaction.user}</p>
                            <p className="text-sm text-[hsl(var(--muted-foreground))]">
                              {transaction.plan} • {transaction.method}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-[hsl(var(--foreground))]">{(transaction.amount || 0).toLocaleString()} CFA</p>
                          <Badge variant="outline" className={getStatusColor(transaction.status)}>
                            {transaction.status === "completed"
                              ? t("Complété", "Completed")
                              : transaction.status === "pending"
                                ? t("En attente", "Pending")
                                : t("Échoué", "Failed")}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="text-[hsl(var(--muted-foreground))]">
                      <DollarSign className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p className="text-lg font-medium">Aucune transaction récente</p>
                      <p className="text-sm">Les transactions apparaîtront ici</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="plans">
          <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] shadow-sm">
            <CardHeader>
              <CardTitle className="text-[hsl(var(--foreground))]">{t("Plans d'Abonnement", "Subscription Plans")}</CardTitle>
              <CardDescription className="text-[hsl(var(--muted-foreground))]">
                {t("Gérez tous les plans disponibles", "Manage all available plans")}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {subscriptionPlans.map((plan) => (
                  <Card key={plan.id} className="bg-[hsl(var(--muted))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] shadow-sm">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <Badge variant="outline" className={getPlanColor(plan.color)}>
                          {plan.name}
                        </Badge>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" className="text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]">
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))]">
                            <DropdownMenuItem
                              className="text-[hsl(var(--foreground))] hover:bg-[hsl(var(--muted))]"
                              onClick={() => handleEditPlan(plan)}
                            >
                              <Edit className="w-4 h-4 mr-2" />
                              {t("Modifier", "Edit")}
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="text-[hsl(var(--foreground))] hover:bg-[hsl(var(--muted))]"
                              onClick={() => handleViewPlanDetails(plan)}
                            >
                              <Eye className="w-4 h-4 mr-2" />
                              {t("Voir détails", "View Details")}
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                      <div>
                        <div className="text-3xl font-bold text-[hsl(var(--foreground))]">
                          {plan.price === 0 ? t("Gratuit", "Free") : `${plan.price.toLocaleString()}`}
                        </div>
                        {plan.price > 0 && <div className="text-sm text-[hsl(var(--muted-foreground))]">CFA/mois</div>}
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div>
                          <div className="text-2xl font-bold text-[hsl(var(--foreground))]">{(plan.subscribers || 0).toLocaleString()}</div>
                          <div className="text-sm text-[hsl(var(--muted-foreground))]">
                            {t("Abonnés actifs", "Active subscribers")}
                          </div>
                        </div>
                        <div>
                          <div className="text-lg font-semibold text-[hsl(var(--foreground))]">
                            {plan.revenue === 0 ? "0" : `${(plan.revenue / 1000000).toFixed(1)}M`} CFA
                          </div>
                          <div className="text-sm text-[hsl(var(--muted-foreground))]">
                            {t("Revenus mensuels", "Monthly revenue")}
                          </div>
                        </div>

                        <div className="space-y-2">
                          <div className="text-sm font-medium text-[hsl(var(--foreground))]">
                            {t("Niveaux éligibles", "Eligible Levels")}:
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {plan.eligibleLevels?.map((level: string) => (
                              <Badge key={level} variant="outline" className="text-xs bg-[hsl(var(--muted))] text-[hsl(var(--foreground))]">
                                {level}
                              </Badge>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-2">
                          <div className="text-sm font-medium text-[hsl(var(--foreground))]">{t("Fonctionnalités", "Features")}:</div>
                          <ul className="text-xs text-[hsl(var(--muted-foreground))] space-y-1">
                            {plan.features.map((feature: string, index: number) => (
                              <li key={index} className="flex items-center">
                                <CheckCircle className="w-3 h-3 mr-2 text-[hsl(var(--success))]" />
                                {feature}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="banners">
          <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] shadow-sm">
            <CardHeader>
              <CardTitle className="text-[hsl(var(--foreground))]">{t("Bannières Promotionnelles", "Promotional Banners")}</CardTitle>
              <CardDescription className="text-[hsl(var(--muted-foreground))]">
                {t("Gérez les bannières de promotion et de réduction", "Manage promotional and discount banners")}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {banners.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {banners.map((banner) => (
                    <Card key={banner.id} className="bg-[hsl(var(--muted))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] shadow-sm">
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <Badge variant="outline" className={banner.isActive ? "bg-green-500/10 text-green-400 border-green-500/20" : "bg-gray-500/10 text-gray-400 border-gray-500/20"}>
                            {banner.isActive ? t("Actif", "Active") : t("Inactif", "Inactive")}
                          </Badge>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm" className="text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]">
                                <MoreHorizontal className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))]">
                              <DropdownMenuItem className="text-[hsl(var(--foreground))] hover:bg-[hsl(var(--muted))]">
                                <Edit className="w-4 h-4 mr-2" />
                                {t("Modifier", "Edit")}
                              </DropdownMenuItem>
                              <DropdownMenuItem className="text-[hsl(var(--foreground))] hover:bg-[hsl(var(--muted))]">
                                <Eye className="w-4 h-4 mr-2" />
                                {t("Aperçu", "Preview")}
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                        <div className={`p-4 rounded-lg bg-gradient-to-r ${banner.color === 'red' ? 'from-red-500 to-pink-600' :
                          banner.color === 'blue' ? 'from-blue-500 to-cyan-600' :
                            banner.color === 'green' ? 'from-green-500 to-emerald-600' :
                              banner.color === 'purple' ? 'from-purple-500 to-violet-600' :
                                'from-orange-500 to-yellow-600'
                          } text-white`}>
                          <h3 className="font-bold text-lg">{banner.title}</h3>
                          <p className="text-sm opacity-90">{banner.description}</p>
                          <div className="mt-2">
                            <span className="text-xs bg-[hsl(var(--background))]/20 px-2 py-1 rounded">
                              {banner.discountType === 'percentage' ? `${banner.discountValue}%` :
                                banner.discountType === 'fixed' ? `${banner.discountValue} CFA` :
                                  t("Gratuit", "Free")}
                            </span>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          <div className="text-sm text-[hsl(var(--muted-foreground))]">
                            <strong>{t("Période", "Period")}:</strong> {banner.startDate} - {banner.endDate}
                          </div>
                          <div className="text-sm text-[hsl(var(--muted-foreground))]">
                            <strong>{t("Créé le", "Created on")}:</strong> {banner.createdAt}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="text-[hsl(var(--muted-foreground))]">
                    <Zap className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p className="text-lg font-medium">Aucune bannière créée</p>
                    <p className="text-sm">Créez votre première bannière promotionnelle</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="transactions">
          <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] shadow-sm">
            <CardHeader>
              <CardTitle className="text-[hsl(var(--foreground))]">
                {t("Historique des Transactions", "Transaction History")}
              </CardTitle>
              <CardDescription className="text-[hsl(var(--muted-foreground))]">
                {t("Toutes les transactions de paiement", "All payment transactions")}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {/* Filters */}
              <div className="flex flex-col md:flex-row gap-4 mb-6">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[hsl(var(--muted-foreground))] w-4 h-4" />
                    <Input
                      placeholder={t("Rechercher une transaction...", "Search transaction...")}
                      value={paymentsSearch}
                      onChange={(e) => {
                        setPaymentsSearch(e.target.value)
                        setPaymentsPage(1)
                      }}
                      className="pl-10 bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] text-[hsl(var(--foreground))]"
                    />
                  </div>
                </div>
                <Select value={paymentsType} onValueChange={(val) => {
                  setPaymentsType(val)
                  setPaymentsPage(1)
                }}>
                  <SelectTrigger className="w-full md:w-40 bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] text-[hsl(var(--foreground))]">
                    <SelectValue placeholder={t("Type", "Type")} />
                  </SelectTrigger>
                  <SelectContent className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))]">
                    <SelectItem value="all">{t("Tous les types", "All types")}</SelectItem>
                    <SelectItem value="SUBSCRIPTION">{t("Abonnement", "Subscription")}</SelectItem>
                    <SelectItem value="COURSE">{t("Cours", "Course")}</SelectItem>
                    <SelectItem value="ONE_TIME">{t("Achat unique", "One-time")}</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={paymentsStatus} onValueChange={(val) => {
                  setPaymentsStatus(val)
                  setPaymentsPage(1)
                }}>
                  <SelectTrigger className="w-full md:w-40 bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] text-[hsl(var(--foreground))]">
                    <SelectValue placeholder={t("Statut", "Status")} />
                  </SelectTrigger>
                  <SelectContent className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))]">
                    <SelectItem value="all">{t("Tous les statuts", "All statuses")}</SelectItem>
                    <SelectItem value="completed">{t("Complété", "Completed")}</SelectItem>
                    <SelectItem value="pending">{t("En attente", "Pending")}</SelectItem>
                    <SelectItem value="failed">{t("Échoué", "Failed")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="overflow-x-auto relative min-h-[400px]">
                {paymentsLoading && (
                  <div className="absolute inset-0 bg-[hsl(var(--background))]/50 flex items-center justify-center z-10 transition-opacity">
                    <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
                  </div>
                )}
                <Table>
                  <TableHeader>
                    <TableRow className="border-[hsl(var(--border))] dark:border-[hsl(var(--border))]">
                      <TableHead className="text-[hsl(var(--foreground))]">{t("Transaction", "Transaction")}</TableHead>
                      <TableHead className="text-[hsl(var(--foreground))]">{t("Utilisateur", "User")}</TableHead>
                      <TableHead className="text-[hsl(var(--foreground))]">{t("Type", "Type")}</TableHead>
                      <TableHead className="text-[hsl(var(--foreground))]">{t("Montant", "Amount")}</TableHead>
                      <TableHead className="text-[hsl(var(--foreground))]">{t("Méthode", "Method")}</TableHead>
                      <TableHead className="text-[hsl(var(--foreground))]">{t("Statut", "Status")}</TableHead>
                      <TableHead className="text-[hsl(var(--foreground))]">{t("Date", "Date")}</TableHead>
                      <TableHead className="text-[hsl(var(--foreground))] text-right">{t("Actions", "Actions")}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recentTransactions.length > 0 ? (
                      recentTransactions.map((transaction) => (
                        <TableRow key={transaction.id} className="border-[hsl(var(--border))] dark:border-[hsl(var(--border))] hover:bg-[hsl(var(--muted))]/50 transition-colors">
                          <TableCell className="font-mono text-xs text-[hsl(var(--foreground))] max-w-[120px] truncate" title={transaction.transactionId || transaction.id}>
                            {transaction.transactionId || transaction.id}
                          </TableCell>
                          <TableCell className="text-[hsl(var(--foreground))]">
                            <div className="flex flex-col">
                              <span className="font-medium">{transaction.user?.name || transaction.userName || t("Utilisateur", "User")}</span>
                              <span className="text-xs text-[hsl(var(--muted-foreground))]">{transaction.user?.email || transaction.userEmail}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant="outline"
                              className={transaction.type === "SUBSCRIPTION" ? "bg-blue-500/10 text-blue-400" : "bg-purple-500/10 text-purple-400"}
                            >
                              {transaction.type === "SUBSCRIPTION" ? t("Abonnement", "Subscription") : transaction.type}
                            </Badge>
                          </TableCell>
                          <TableCell className="font-semibold text-[hsl(var(--foreground))]">
                            {(transaction.amount || 0).toLocaleString()} CFA
                          </TableCell>
                          <TableCell className="text-[hsl(var(--foreground))]">
                            {transaction.paymentMethod || transaction.method || t("Inconnu", "Unknown")}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className={getStatusColor(transaction.status)}>
                              {transaction.status === "completed"
                                ? t("Complété", "Completed")
                                : transaction.status === "pending"
                                  ? t("En attente", "Pending")
                                  : t("Échoué", "Failed")}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-[hsl(var(--foreground))] whitespace-nowrap">
                            {transaction.createdAt ? new Date(transaction.createdAt).toLocaleDateString() : transaction.date}
                          </TableCell>
                          <TableCell className="text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm" className="text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]">
                                  <MoreHorizontal className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))]">
                                <DropdownMenuItem className="text-[hsl(var(--foreground))] hover:bg-[hsl(var(--muted))]">
                                  <Eye className="w-4 h-4 mr-2" />
                                  {t("Voir détails", "View Details")}
                                </DropdownMenuItem>
                                {transaction.status === "failed" && (
                                  <DropdownMenuItem className="text-blue-400 hover:bg-[hsl(var(--muted))]">
                                    <RefreshCw className="w-4 h-4 mr-2" />
                                    {t("Relancer", "Retry")}
                                  </DropdownMenuItem>
                                )}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={8} className="h-24 text-center text-[hsl(var(--muted-foreground))]">
                          {t("Aucune transaction trouvée", "No transactions found")}
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              {paymentsPagination.totalPages > 1 && (
                <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <p className="text-sm text-[hsl(var(--muted-foreground))]">
                    {t("Affichage de", "Showing")} <span className="font-medium text-[hsl(var(--foreground))]">{(paymentsPage - 1) * paymentsLimit + 1}</span> {t("à", "to")} <span className="font-medium text-[hsl(var(--foreground))]">{Math.min(paymentsPage * paymentsLimit, paymentsPagination.total)}</span> {t("sur", "of")} <span className="font-medium text-[hsl(var(--foreground))]">{paymentsPagination.total}</span> {t("transactions", "transactions")}
                  </p>
                  <Pagination>
                    <PaginationContent>
                      <PaginationItem>
                        <PaginationPrevious 
                          href="#"
                          onClick={(e) => {
                            e.preventDefault()
                            if (paymentsPage > 1) setPaymentsPage(paymentsPage - 1)
                          }}
                          className={paymentsPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                        />
                      </PaginationItem>
                      
                      {Array.from({ length: Math.min(5, paymentsPagination.totalPages) }, (_, i) => {
                        let pageNum;
                        if (paymentsPagination.totalPages <= 5) {
                          pageNum = i + 1;
                        } else if (paymentsPage <= 3) {
                          pageNum = i + 1;
                        } else if (paymentsPage >= paymentsPagination.totalPages - 2) {
                          pageNum = paymentsPagination.totalPages - 4 + i;
                        } else {
                          pageNum = paymentsPage - 2 + i;
                        }

                        return (
                          <PaginationItem key={pageNum}>
                            <PaginationLink
                              href="#"
                              isActive={paymentsPage === pageNum}
                              onClick={(e) => {
                                e.preventDefault()
                                setPaymentsPage(pageNum)
                              }}
                              className="cursor-pointer"
                            >
                              {pageNum}
                            </PaginationLink>
                          </PaginationItem>
                        );
                      })}

                      {paymentsPagination.totalPages > 5 && paymentsPage < paymentsPagination.totalPages - 2 && (
                        <PaginationItem>
                          <PaginationEllipsis />
                        </PaginationItem>
                      )}

                      <PaginationItem>
                        <PaginationNext 
                          href="#"
                          onClick={(e) => {
                            e.preventDefault()
                            if (paymentsPage < paymentsPagination.totalPages) setPaymentsPage(paymentsPage + 1)
                          }}
                          className={paymentsPage === paymentsPagination.totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                        />
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}