"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { 
  Search, 
  MoreHorizontal, 
  ShieldAlert, 
  ShieldCheck, 
  History, 
  Filter,
  CheckCircle,
  XCircle,
  AlertTriangle,
  ExternalLink,
  User,
  MessageSquare,
  FileText,
  Eye
} from "lucide-react"
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle 
} from "@/components/ui/dialog"
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu"
import { useAuth } from "@/contexts/AuthContext"
import apiClient from "@/lib/api-client"
import useSWR from 'swr'
import { EmeraldLoader } from "@/components/shared/utils/EmeraldLoader"
import { toast } from "sonner"

const fetcher = (url: string) : Promise<any> => apiClient.get(url).then(res => res.data)

export default function ModerationDashboard() {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState("pending")
  const [searchTerm, setSearchTerm] = useState("")

  // Fetch reports
  const { 
    data: reportsData, 
    error: reportsError, 
    isLoading: reportsLoading, 
    mutate: mutateReports 
  } = useSWR<{ reports: any[] }>(
    user ? `/admin/moderation/reports?status=${activeTab === 'pending' ? 'PENDING' : activeTab === 'resolved' ? 'RESOLVED' : 'all'}` : null,
    fetcher
  )

  const reports = reportsData?.reports || []

  // Fetch moderation history
  const { 
    data: historyData, 
    isLoading: historyLoading 
  } = useSWR<{ history: any[] }>(
    user && activeTab === "history" ? `/admin/moderation/history` : null,
    fetcher
  )

  const history = historyData?.history || []

  const [selectedReport, setSelectedReport] = useState<any>(null)
  const [isDetailOpen, setIsDetailOpen] = useState(false)

  const handleAction = async (reportId: string, action: string) => {
    try {
      await apiClient.post(`/admin/moderation/reports/${reportId}/action`, {
        action,
        notes: `Action taken: ${action}`
      })
      toast.success(`Report ${action.toLowerCase()} successfully`)
      mutateReports()
      if (selectedReport?.id === reportId) setIsDetailOpen(false)
    } catch (err) {
      toast.error("Failed to process report")
    }
  }

  const openDetail = (report: any) => {
    setSelectedReport(report)
    setIsDetailOpen(true)
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "PENDING":
        return <Badge variant="outline" className="bg-yellow-500/10 text-yellow-400 border-yellow-500/20">En attente</Badge>
      case "RESOLVED":
        return <Badge variant="outline" className="bg-green-500/10 text-green-400 border-green-500/20">Résolu</Badge>
      case "DISMISSED":
        return <Badge variant="outline" className="bg-[hsl(var(--card))]0/10 text-[hsl(var(--muted-foreground))] border-[hsl(var(--border))]/20">Rejeté</Badge>
      case "INVESTIGATING":
        return <Badge variant="outline" className="bg-[hsl(var(--primary))]/10 text-blue-400 border-[hsl(var(--primary))]/20">Investigation</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "POST": return <FileText className="w-4 h-4 mr-2" />
      case "COMMENT": return <MessageSquare className="w-4 h-4 mr-2" />
      case "USER": return <User className="w-4 h-4 mr-2" />
      default: return null
    }
  }

  if (!user || user.role !== 'ADMIN' && user.role !== 'SENIOR_MANAGER') {
    return <EmeraldLoader message="Vérification des accès..." />
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[hsl(var(--foreground))]">File de Modération</h1>
          <p className="text-[hsl(var(--muted-foreground))] mt-1">Gérez les signalements et maintenez l'intégrité de la communauté</p>
        </div>
        <div className="flex items-center space-x-4">
          <Badge variant="outline" className="border-red-500 text-red-400">
            {reports?.length || 0} signalements actifs
          </Badge>
        </div>
      </div>

      <Tabs defaultValue="pending" className="w-full" onValueChange={setActiveTab}>
        <div className="flex items-center justify-between mb-4">
          <TabsList className="bg-[hsl(var(--muted))]/50 border border-[hsl(var(--border))] dark:border-[hsl(var(--border))]">
            <TabsTrigger value="pending" className="data-[state=active]:bg-primary data-[state=active]:text-[hsl(var(--foreground))]-foreground">
              <ShieldAlert className="w-4 h-4 mr-2" />
              Signalements
            </TabsTrigger>
            <TabsTrigger value="resolved" className="data-[state=active]:bg-primary data-[state=active]:text-[hsl(var(--foreground))]-foreground">
              <ShieldCheck className="w-4 h-4 mr-2" />
              Résolus
            </TabsTrigger>
            <TabsTrigger value="history" className="data-[state=active]:bg-primary data-[state=active]:text-[hsl(var(--foreground))]-foreground">
              <History className="w-4 h-4 mr-2" />
              Historique
            </TabsTrigger>
          </TabsList>

          <div className="flex items-center space-x-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[hsl(var(--muted-foreground))]" />
              <Input 
                placeholder="Rechercher..." 
                className="pl-9 w-64 bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))]" 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Button variant="outline" size="icon" className="border-[hsl(var(--border))] dark:border-[hsl(var(--border))]">
              <Filter className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))]">
          <CardContent className="p-0">
            <TabsContent value="pending" className="m-0">
              <Table>
                <TableHeader>
                  <TableRow className="border-[hsl(var(--border))] dark:border-[hsl(var(--border))]">
                    <TableHead>Contenu</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Raison</TableHead>
                    <TableHead>Signalé par</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reportsLoading ? (
                    <TableRow>
                      <TableCell colSpan={7} className="h-64 text-center">
                        <EmeraldLoader fullPage={false} message="Chargement des signalements..." />
                      </TableCell>
                    </TableRow>
                  ) : reports?.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="h-64 text-center text-[hsl(var(--muted-foreground))]">
                        Aucun signalement en attente
                      </TableCell>
                    </TableRow>
                  ) : (
                    reports?.map((report: any) => (
                      <TableRow key={report.id} className="border-[hsl(var(--border))] dark:border-[hsl(var(--border))] hover:bg-[hsl(var(--muted))]/50">
                        <TableCell className="font-medium flex items-center">
                          {getTypeIcon(report.type)}
                          <div className="flex flex-col">
                            <span className="text-[hsl(var(--foreground))]">{report.targetId}</span>
                            <span className="text-xs text-[hsl(var(--muted-foreground))] truncate max-w-[200px]">
                              {report.targetPreview || 'Aucun aperçu disponible'}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="capitalize">
                            {report.type?.toLowerCase()}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center text-red-400">
                            <AlertTriangle className="w-3 h-3 mr-1" />
                            {report.reason}
                          </div>
                        </TableCell>
                        <TableCell className="text-[hsl(var(--muted-foreground))]">
                          {report.reporter?.firstName} {report.reporter?.lastName}
                        </TableCell>
                        <TableCell className="text-[hsl(var(--muted-foreground))]">
                          {new Date(report.createdAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          {getStatusBadge(report.status)}
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreHorizontal className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem className="text-[hsl(var(--success))]" onClick={() => handleAction(report.id, 'RESOLVED')}>
                                <CheckCircle className="w-4 h-4 mr-2" />
                                Résoudre
                              </DropdownMenuItem>
                              <DropdownMenuItem className="text-red-500" onClick={() => handleAction(report.id, 'DISMISSED')}>
                                <XCircle className="w-4 h-4 mr-2" />
                                Rejeter
                              </DropdownMenuItem>
                              <DropdownMenuItem className="text-blue-500" onClick={() => handleAction(report.id, 'INVESTIGATING')}>
                                <ShieldAlert className="w-4 h-4 mr-2" />
                                Investiguer
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => openDetail(report)}>
                                <Eye className="w-4 h-4 mr-2" />
                                Détails complets
                              </DropdownMenuItem>
                              <DropdownMenuItem>
                                <ExternalLink className="w-4 h-4 mr-2" />
                                Voir le contenu
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TabsContent>

            <TabsContent value="resolved" className="m-0">
              {/* Similar table structure for resolved reports */}
              <div className="p-8 text-center text-[hsl(var(--muted-foreground))]">
                 Archive des signalements traités.
              </div>
            </TabsContent>

            <TabsContent value="history" className="m-0">
               <Table>
                <TableHeader>
                  <TableRow className="border-[hsl(var(--border))] dark:border-[hsl(var(--border))]">
                    <TableHead>Moderateur</TableHead>
                    <TableHead>Action</TableHead>
                    <TableHead>Contenu</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Notes</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {historyLoading ? (
                    <TableRow>
                      <TableCell colSpan={5} className="h-64 text-center">
                        <EmeraldLoader fullPage={false} message="Chargement de l'historique..." />
                      </TableCell>
                    </TableRow>
                  ) : history?.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="h-64 text-center text-[hsl(var(--muted-foreground))]">
                        Aucun historique de modération
                      </TableCell>
                    </TableRow>
                  ) : (
                    history?.map((log: any) => (
                      <TableRow key={log.id} className="border-[hsl(var(--border))] dark:border-[hsl(var(--border))]">
                        <TableCell className="font-medium text-[hsl(var(--foreground))]">
                          {log.moderator?.firstName} {log.moderator?.lastName}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="border-primary/50 text-white bg-primary/20">
                            {log.action}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-[hsl(var(--muted-foreground))]">
                          {log.entityType}: {log.entityId}
                        </TableCell>
                        <TableCell className="text-[hsl(var(--muted-foreground))]">
                          {new Date(log.createdAt).toLocaleString()}
                        </TableCell>
                        <TableCell className="text-[hsl(var(--muted-foreground))] italic">
                          "{log.reason}"
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TabsContent>
          </CardContent>
        </Card>
      </Tabs>

      {/* Report Detail Modal */}
      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="sm:max-w-[600px] bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))]">
          <DialogHeader>
            <DialogTitle className="flex items-center text-[hsl(var(--foreground))]">
              {getTypeIcon(selectedReport?.type)}
              Détails du Signalement
            </DialogTitle>
            <DialogDescription>
              ID: {selectedReport?.id}
            </DialogDescription>
          </DialogHeader>
          
          {selectedReport && (
            <div className="space-y-6 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-sm font-medium text-[hsl(var(--muted-foreground))]">Status</p>
                  <div>{getStatusBadge(selectedReport.status)}</div>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-[hsl(var(--muted-foreground))]">Date de création</p>
                  <p className="text-[hsl(var(--foreground))]">{new Date(selectedReport.createdAt).toLocaleString()}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-[hsl(var(--muted-foreground))]">Type de contenu</p>
                  <Badge variant="secondary">{selectedReport.type}</Badge>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-[hsl(var(--muted-foreground))]">Signalé par</p>
                  <p className="text-[hsl(var(--foreground))]">{selectedReport.reporter?.firstName} {selectedReport.reporter?.lastName}</p>
                </div>
              </div>

              <div className="space-y-1">
                <p className="text-sm font-medium text-[hsl(var(--muted-foreground))]">Raison du signalement</p>
                <div className="p-3 bg-red-500/5 border border-red-500/20 rounded-md text-red-400">
                  {selectedReport.reason}
                </div>
              </div>

              <div className="space-y-1">
                <p className="text-sm font-medium text-[hsl(var(--muted-foreground))]">Contenu signalé (Aperçu)</p>
                <div className="p-4 bg-[hsl(var(--muted))]/30 border border-[hsl(var(--border))] dark:border-[hsl(var(--border))] rounded-md text-[hsl(var(--foreground))] italic">
                  "{selectedReport.targetPreview || 'Aucun aperçu disponible'}"
                </div>
              </div>

              {selectedReport.status === 'PENDING' && (
                <div className="flex justify-end gap-3 pt-4">
                  <Button variant="outline" className="border-red-500 text-red-400 hover:bg-red-500/10" onClick={() => handleAction(selectedReport.id, 'DISMISSED')}>
                    Rejeter
                  </Button>
                  <Button variant="default" className="bg-[hsl(var(--success))] hover:bg-green-700" onClick={() => handleAction(selectedReport.id, 'RESOLVED')}>
                    Approuver & Résoudre
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
