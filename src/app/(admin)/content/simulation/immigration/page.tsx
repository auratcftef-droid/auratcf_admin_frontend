"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { 
  Search, 
  Plus, 
  Map, 
  Globe, 
  User, 
  Clock, 
  Edit, 
  Trash2, 
  ExternalLink,
  ChevronRight,
  TrendingUp,
  FileText
} from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import apiClient from "@/lib/api-client"
import useSWR from 'swr'
import { EmeraldLoader } from "@/components/shared/utils/EmeraldLoader"
import { toast } from "sonner"

const fetcher = (url: string) : Promise<any> => apiClient.get(url).then(res => res.data)

export default function ImmigrationManagementPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [searchTerm, setSearchTerm] = useState("")

  const { data, isLoading, mutate } = useSWR<{ simulations: any[] }>(
    user ? '/admin/simulations/immigration' : null,
    fetcher
  )

  const simulations = data?.simulations || []

  const handleDelete = async (id: string) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer cette simulation ?")) return
    try {
      await apiClient.delete(`/admin/simulations/immigration/${id}`)
      toast.success("Simulation supprimée")
      mutate()
    } catch (err) {
      toast.error("Échec de la suppression")
    }
  }

  if (!user || (user.role !== 'ADMIN' && user.role !== 'SENIOR_MANAGER')) {
    return <EmeraldLoader message="Vérification des accès..." />
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[hsl(var(--foreground))]">Gestion de l'Immigration</h1>
          <p className="text-[hsl(var(--muted-foreground))] mt-1">Configurez et gérez les scénarios d'entretien d'immigration</p>
        </div>
        <Button className="bg-primary hover:bg-primary/90" onClick={() => router.push('/admin/content/simulation/builder')}>
          <Plus className="w-4 h-4 mr-2" />
          Nouveau Scénario
        </Button>
      </div>

      {/* Stats Quick View */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-[hsl(var(--muted-foreground))]">Simulations Totales</CardTitle>
            <Globe className="w-4 h-4 text-[hsl(var(--foreground))]" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-[hsl(var(--foreground))]">{simulations.length}</div>
            <p className="text-xs text-green-400 mt-1 flex items-center">
              <TrendingUp className="w-3 h-3 mr-1" />
              Scénarios actifs
            </p>
          </CardContent>
        </Card>
        
        <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-[hsl(var(--muted-foreground))]">Taux de Complétion</CardTitle>
            <Clock className="w-4 h-4 text-orange-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-[hsl(var(--foreground))]">84%</div>
            <p className="text-xs text-[hsl(var(--muted-foreground))] mt-1">Moyenne des apprenants</p>
          </CardContent>
        </Card>

        <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-[hsl(var(--muted-foreground))]">Niveaux Couverts</CardTitle>
            <Map className="w-4 h-4 text-blue-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-[hsl(var(--foreground))]">A2 - C1</div>
            <p className="text-xs text-[hsl(var(--muted-foreground))] mt-1">Éventail de difficulté</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Table View */}
      <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))]">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl font-bold text-[hsl(var(--foreground))]">Scénarios Actifs</CardTitle>
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[hsl(var(--muted-foreground))]" />
              <Input 
                placeholder="Filtrer par pays..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))]" 
              />
            </div>
          </div>
          <CardDescription>Visualisez et modifiez les types d'immigration disponibles pour les simulations</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="h-48 flex items-center justify-center">
              <EmeraldLoader fullPage={false} message="Chargement des scénarios..." />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-[hsl(var(--border))] dark:border-[hsl(var(--border))]">
                  <TableHead>Pays</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Niveau</TableHead>
                  <TableHead>Durée Est.</TableHead>
                  <TableHead>Dernière Modif.</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {simulations.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-32 text-center text-[hsl(var(--muted-foreground))]">
                      Aucune simulation trouvée.
                    </TableCell>
                  </TableRow>
                ) : (
                  simulations.map((sim: any) => (
                    <TableRow key={sim.id} className="border-[hsl(var(--border))] dark:border-[hsl(var(--border))] hover:bg-[hsl(var(--muted))]/50 group">
                      <TableCell className="font-medium text-[hsl(var(--foreground))]">
                        <div className="flex items-center">
                          <Globe className="w-4 h-4 mr-2 text-[hsl(var(--foreground))]/70" />
                          {sim.country}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="bg-primary/10 text-[hsl(var(--foreground))]-foreground border-primary/20">
                          {sim.immigrationType}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="border-[hsl(var(--border))] dark:border-[hsl(var(--border))]">
                          {sim.level}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-[hsl(var(--muted-foreground))]">
                        {Math.round(sim.duration / 60)} min
                      </TableCell>
                      <TableCell className="text-[hsl(var(--muted-foreground))]">
                        {new Date(sim.updatedAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button variant="ghost" size="icon" onClick={() => router.push(`/admin/content/simulation/builder?id=${sim.id}`)}>
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="text-red-400" onClick={() => handleDelete(sim.id)}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon">
                            <ChevronRight className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
