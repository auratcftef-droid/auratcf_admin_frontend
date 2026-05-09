"use client"

import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/components/shared/providers/language-provider"
import { Upload, Zap, ArrowRight, Globe } from "lucide-react"

export default function AdminSimulationPage() {
  const { t } = useLanguage()
  const router = useRouter()

  return (
    <div className="min-h-screen p-6 bg-[hsl(var(--background))]">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-[hsl(var(--foreground))]">{t("Simulation TCF/TEF", "TCF/TEF Simulation")}</h1>
          <p className="text-[hsl(var(--muted-foreground))]">{t("Choisissez votre type de simulation", "Choose your simulation type")}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] hover:border-muted transition-colors">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-[hsl(var(--foreground))]">
                <Upload className="w-5 h-5" /> {t("Uploader épreuve TCF", "Upload TCF paper")}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-[hsl(var(--muted-foreground))]">
                {t("Déposez un PDF/Word/Audio. Les apprenants le consulteront en mode entraînement libre.", "Drop a PDF/Word/Audio. Learners can practice freely without timers.")}
              </p>
              <Button className="w-full bg-[hsl(var(--primary))] hover:bg-blue-700 text-white" onClick={() => router.push("/admin/content/upload?type=simulation-paper")}>
                {t("Commencer", "Start")} <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] hover:border-muted transition-colors">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-[hsl(var(--foreground))]">
                <Zap className="w-5 h-5" /> {t("Simulation avancée", "Advanced simulation")}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-[hsl(var(--muted-foreground))]">
                {t("Uploader multi-fichiers, extraction IA, sections TCF, minuteurs et conditions réelles.", "Multi-file upload, AI extraction, TCF sections, timers and real exam conditions.")}
              </p>
              <Button className="w-full bg-purple-600 hover:bg-purple-700 text-white" onClick={() => router.push("/admin/content/simulation/builder")}>
                {t("Construire la simulation", "Build simulation")} <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>
          <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] hover:border-muted transition-colors">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-[hsl(var(--foreground))]">
                <Globe className="w-5 h-5" /> {t("Gestion Immigration", "Immigration Management")}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-[hsl(var(--muted-foreground))]">
                {t("Gérez les types de visa, les pays et les configurations de simulation d'entretien.", "Manage visa types, countries, and interview simulation settings.")}
              </p>
              <Button className="w-full bg-[hsl(var(--success))] hover:bg-green-700 text-white" onClick={() => router.push("/admin/content/simulation/immigration")}>
                {t("Gérer", "Manage")} <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}