"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { 
  Mic, 
  Save, 
  RotateCcw, 
  Play, 
  Settings, 
  ShieldCheck, 
  Globe, 
  Info,
  CheckCircle2,
  AlertCircle
} from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import apiClient from "@/lib/api-client"
import useSWR from 'swr'
import { EmeraldLoader } from "@/components/shared/utils/EmeraldLoader"
import { toast } from "sonner"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"

const fetcher = (url: string) : Promise<any> => apiClient.get(url).then(res => res.data)

interface VapiConfig {
  slug: string;
  title: string;
  systemPrompt: string;
  firstMessage?: string;
  isActive: boolean;
  updatedAt?: string;
}

const CONFIG_TEMPLATES = [
  { slug: 'voice-simulation-tcf-tef', label: 'Tuteur Vocal', icon: Mic },
  { slug: 'tcf-simulation', label: 'Examen TCF', icon: ShieldCheck },
  { slug: 'tef-simulation', label: 'Examen TEF', icon: Settings },
  { slug: 'delf-simulation', label: 'Examen DELF', icon: Globe },
  { slug: 'campus-france', label: 'Campus France', icon: Info },
  { slug: 'quebec-mifi', label: 'Québec MIFI', icon: Globe },
  { slug: 'belgique-vls', label: 'Belgique VLS', icon: Globe },
];

export default function VapiControlPanel() {
  const { user } = useAuth()
  const [activeSlug, setActiveSlug] = useState(CONFIG_TEMPLATES[0].slug)
  const [editingConfig, setEditingConfig] = useState<Partial<VapiConfig>>({})
  const [isSaving, setIsSaving] = useState(false)

  // Fetch all configs
  const { 
    data: response, 
    isLoading, 
    mutate 
  } = useSWR<{ data: VapiConfig[] }>(
    user ? `/admin/vapi/configs` : null,
    fetcher
  )

  const configs = response?.data || []
  const currentConfig = configs.find(c => c.slug === activeSlug)

  useEffect(() => {
    if (currentConfig) {
      setEditingConfig({
        ...currentConfig,
        isActive: currentConfig.isActive
      })
    } else {
      // Find template label for Title
      const template = CONFIG_TEMPLATES.find(t => t.slug === activeSlug)
      setEditingConfig({
        slug: activeSlug,
        title: template?.label || '',
        systemPrompt: '',
        firstMessage: '',
        isActive: true
      })
    }
  }, [activeSlug, currentConfig])

  const handleSave = async () => {
    if (!editingConfig.systemPrompt) {
      toast.error("Le prompt système ne peut pas être vide")
      return
    }

    setIsSaving(true)
    try {
      await apiClient.post(`/admin/vapi/configs`, {
        ...editingConfig,
        slug: activeSlug // Ensure correct slug
      })
      toast.success("Configuration sauvegardée avec succès")
      mutate()
    } catch (err) {
      toast.error("Erreur lors de la sauvegarde")
    } finally {
      setIsSaving(false)
    }
  }

  const handleRestore = async () => {
    if (!confirm("Voulez-vous vraiment restaurer cette configuration par défaut ? (Cela supprimera l'entrée en base de données)")) return
    
    try {
      await apiClient.delete(`/admin/vapi/configs/${activeSlug}`)
      toast.success("Configuration restaurée aux paramètres par défaut (Code)")
      mutate()
    } catch (err) {
      toast.error("Erreur lors de la restauration")
    }
  }

  const handleToggle = async (checked: boolean) => {
    try {
      await apiClient.patch(`/admin/vapi/configs/${activeSlug}/toggle`, { isActive: checked })
      toast.success(`Configuration ${checked ? 'activée' : 'désactivée'}`)
      mutate()
    } catch (err) {
      toast.error("Erreur lors du changement de statut")
    }
  }

  if (!user || (user.role !== 'ADMIN' && user.role !== 'SENIOR_MANAGER')) {
    return <EmeraldLoader message="Vérification des accès..." />
  }

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[hsl(var(--foreground))]">Panneau de Contrôle VAPI</h1>
          <p className="text-[hsl(var(--muted-foreground))] mt-1">Gérez en temps réel les prompts système et le comportement de l'IA vocale</p>
        </div>
        <div className="flex items-center space-x-2">
          {currentConfig ? (
            <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 px-3 py-1">
              <CheckCircle2 className="w-3 h-3 mr-1" />
              Personnalisé (DB Override)
            </Badge>
          ) : (
            <Badge variant="outline" className="text-[hsl(var(--muted-foreground))] px-3 py-1">
              <AlertCircle className="w-3 h-3 mr-1" />
              Par défaut (Codebase)
            </Badge>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Slugs Navigation */}
        <Card className="md:col-span-1 h-fit shadow-md border-[hsl(var(--border))] dark:border-[hsl(var(--border))]">
          <CardHeader>
            <CardTitle className="text-lg">Simulations</CardTitle>
            <CardDescription>Sélectionnez un type</CardDescription>
          </CardHeader>
          <CardContent className="p-2 space-y-1">
            {CONFIG_TEMPLATES.map((template) => {
              const Icon = template.icon
              const isActive = activeSlug === template.slug
              const hasOverride = configs.some(c => c.slug === template.slug)
              
              return (
                <button
                  key={template.slug}
                  onClick={() => setActiveSlug(template.slug)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-lg text-sm transition-all duration-200 ${
                    isActive 
                      ? "bg-primary text-primary-foreground shadow-md scale-[1.02]" 
                      : "hover:bg-muted text-muted-foreground hover:translate-x-1"
                  }`}
                >
                  <div className="flex items-center">
                    <Icon className={`w-4 h-4 mr-3 ${isActive ? "text-white" : "text-primary"}`} />
                    <span className="font-medium">{template.label}</span>
                  </div>
                  {hasOverride && !isActive && (
                    <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-sm animate-pulse" />
                  )}
                </button>
              )
            })}
          </CardContent>
        </Card>

        {/* Editor Area */}
        <div className="md:col-span-3 space-y-6">
          <Card className="border-[hsl(var(--border))] dark:border-[hsl(var(--border))] shadow-xl overflow-hidden glass-morphism">
            <CardHeader className="bg-[hsl(var(--muted))]/30 border-b border-[hsl(var(--border))] dark:border-[hsl(var(--border))] pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-xl">Configuration: {CONFIG_TEMPLATES.find(t => t.slug === activeSlug)?.label}</CardTitle>
                  <CardDescription>Slug technique: <code className="bg-[hsl(var(--muted))]/50 px-2 py-0.5 rounded text-[hsl(var(--foreground))] font-mono text-xs">{activeSlug}</code></CardDescription>
                </div>
                <div className="flex items-center space-x-4 pr-2">
                  <div className="flex items-center space-x-3 bg-[hsl(var(--muted))]/20 px-3 py-1.5 rounded-full border border-[hsl(var(--border))] dark:border-[hsl(var(--border))]">
                    <Label htmlFor="active-toggle" className="text-xs font-bold uppercase tracking-wider">Status</Label>
                    <Switch 
                      id="active-toggle" 
                      checked={editingConfig.isActive || false} 
                      onCheckedChange={handleToggle}
                      disabled={!currentConfig}
                    />
                  </div>
                </div>
              </div>
            </CardHeader>
            
            <CardContent className="p-8 space-y-8">
              {isLoading ? (
                <div className="h-96 flex items-center justify-center">
                  <EmeraldLoader fullPage={false} message="Chargement des prompts..." />
                </div>
              ) : (
                <>
                  <div className="space-y-3">
                    <Label className="text-sm font-bold flex items-center text-[hsl(var(--foreground))] uppercase tracking-wide">
                      Premier Message
                      <span className="ml-2 text-[10px] text-[hsl(var(--muted-foreground))] font-normal normal-case italic">(Message d'accueil de l'IA)</span>
                    </Label>
                    <Input 
                      value={editingConfig.firstMessage || ''} 
                      onChange={(e) => setEditingConfig({...editingConfig, firstMessage: e.target.value})}
                      placeholder="Ex: Bonjour ! Je suis Aura, votre examinatrice..."
                      className="bg-[hsl(var(--background))]/50 border-[hsl(var(--border))] dark:border-[hsl(var(--border))] h-12 focus:ring-2 focus:ring-primary/20 transition-all"
                    />
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className="text-sm font-bold flex items-center text-[hsl(var(--foreground))] uppercase tracking-wide">
                        Prompt Système 
                        <span className="ml-2 text-[10px] text-[hsl(var(--muted-foreground))] font-normal normal-case italic">(Instructions comportementales)</span>
                      </Label>
                      <Badge variant="outline" className="text-[10px] font-mono bg-[hsl(var(--muted))]/30 border-[hsl(var(--border))] dark:border-[hsl(var(--border))]">
                        {editingConfig.systemPrompt?.length || 0} chars
                      </Badge>
                    </div>
                    <Textarea 
                      value={editingConfig.systemPrompt || ''} 
                      onChange={(e) => setEditingConfig({...editingConfig, systemPrompt: e.target.value})}
                      placeholder="Entrez les instructions détaillées pour l'IA..."
                      className="min-h-[500px] font-mono text-sm leading-relaxed bg-[hsl(var(--background))]/50 border-[hsl(var(--border))] dark:border-[hsl(var(--border))] resize-y p-5 shadow-inner focus:ring-2 focus:ring-primary/20 transition-all custom-scrollbar"
                    />
                  </div>
                </>
              )}
            </CardContent>

            <CardFooter className="bg-[hsl(var(--muted))]/10 border-t border-[hsl(var(--border))] dark:border-[hsl(var(--border))] p-6 flex justify-between items-center">
              <div className="flex items-center space-x-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={handleRestore}
                  disabled={!currentConfig}
                  className="rounded-full border-red-500/20 text-red-500 hover:text-[hsl(var(--destructive))] hover:bg-red-500/10 dark:hover:bg-red-500/20 transition-all"
                >
                  <RotateCcw className="w-3.5 h-3.5 mr-2" />
                  Restaurer par défaut
                </Button>
              </div>
              <div className="flex items-center space-x-4">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="rounded-full text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-all"
                >
                  <Play className="w-4 h-4 mr-2" />
                  Simuler
                </Button>
                <Button 
                  onClick={handleSave} 
                  disabled={isSaving}
                  className="bg-primary hover:bg-primary/90 text-white rounded-full px-8 shadow-lg shadow-primary/30 transition-all transform active:scale-95"
                >
                  {isSaving ? (
                    <span className="flex items-center italic">
                      Traitement...
                    </span>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Mettre à jour l'IA
                    </>
                  )}
                </Button>
              </div>
            </CardFooter>
          </Card>

          {/* Quick Stats / Info Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-12">
            <div className="group p-6 bg-gradient-to-br from-emerald-500/5 to-transparent border border-emerald-500/20 rounded-2xl shadow-sm hover:shadow-emerald-500/10 transition-all duration-300">
              <div className="flex items-start">
                <div className="p-3 bg-emerald-500/10 rounded-xl mr-4 group-hover:scale-110 transition-transform">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                </div>
                <div>
                  <h4 className="font-bold text-emerald-800 dark:text-emerald-400">Database Overrides</h4>
                  <p className="text-xs text-[hsl(var(--muted-foreground))] mt-2 leading-relaxed">
                    Les modifications enregistrées ici créent une entrée dans la table <code className="bg-emerald-500/10 px-1.5 rounded font-mono text-emerald-600 dark:text-emerald-400">vapi_prompt_configs</code>. L'IA utilisera ce contenu à la place des fichiers TS originaux dès le prochain appel.
                  </p>
                </div>
              </div>
            </div>
            <div className="group p-6 bg-gradient-to-br from-amber-500/5 to-transparent border border-amber-500/20 rounded-2xl shadow-sm hover:shadow-amber-500/10 transition-all duration-300">
              <div className="flex items-start">
                <div className="p-3 bg-amber-500/10 rounded-xl mr-4 group-hover:scale-110 transition-transform">
                  <AlertCircle className="w-5 h-5 text-amber-500" />
                </div>
                <div>
                  <h4 className="font-bold text-amber-800 dark:text-amber-400">Règles de sécurité</h4>
                  <p className="text-xs text-[hsl(var(--muted-foreground))] mt-2 leading-relaxed">
                    Ne modifiez pas les noms des fonctions (<code className="bg-amber-500/10 px-1.5 rounded font-mono text-amber-600 dark:text-amber-400">tools</code>) dans le prompt si vous n'êtes pas sûr du mapping backend, cela pourrait interrompre l'exécution de l'IA.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
