"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Search, Plus, Loader2, BookOpen, Layers, BarChart, Settings, ExternalLink } from "lucide-react"
import { apiClient } from "@/lib/api-client"
import { format } from "date-fns"
import { fr } from "date-fns/locale"
import { toast } from "sonner"

interface QuestionBank {
    id: string
    title: string
    description: string | null
    category: string
    level: string
    isActive: boolean
    usageCount: number
    createdAt: string
    extractedQuestions: any
}

export default function QuestionBanksPage() {
    const router = useRouter()
    const [banks, setBanks] = useState<QuestionBank[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState("")

    const loadBanks = async () => {
        try {
            setIsLoading(true)
            const res = await apiClient.get('/voice-simulation/question-bank/all')
            if (res.success && res.data) {
                setBanks(res.data as QuestionBank[])
            } else {
                toast.error("Erreur lors du chargement des banques de questions")
            }
        } catch (error) {
            console.error("Failed to load question banks", error)
            toast.error("Erreur serveur")
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        loadBanks()
    }, [])

    const toggleStatus = async (id: string, currentStatus: boolean) => {
        try {
            const res = await apiClient.patch(`/voice-simulation/question-bank/${id}/status`, {
                isActive: !currentStatus
            })

            if (res.success) {
                toast.success(`Banque ${!currentStatus ? 'activée' : 'désactivée'} avec succès`)
                setBanks(banks.map(b => b.id === id ? { ...b, isActive: !currentStatus } : b))
            } else {
                toast.error("Erreur lors du changement de statut")
            }
        } catch (error) {
            toast.error("Erreur serveur")
        }
    }

    const getCategoryColor = (category: string) => {
        switch (category) {
            case 'IMMIGRATION': return 'bg-blue-100 text-blue-800 border-blue-200'
            case 'WORK': return 'bg-amber-100 text-amber-800 border-amber-200'
            case 'DAILY_LIFE': return 'bg-green-100 text-green-800 border-green-200'
            case 'ACADEMIC': return 'bg-purple-100 text-purple-800 border-purple-200'
            case 'BUSINESS': return 'bg-indigo-100 text-indigo-800 border-indigo-200'
            default: return 'bg-gray-100 text-gray-800 border-gray-200'
        }
    }

    const filteredBanks = banks.filter(b =>
        b.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.category.toLowerCase().includes(searchTerm.toLowerCase())
    )

    const getQuestionCount = (extractedData: any) => {
        if (!extractedData) return 0
        if (Array.isArray(extractedData)) return extractedData.length
        if (extractedData.questions && Array.isArray(extractedData.questions)) return extractedData.questions.length
        return 0
    }

    return (
        <div className="container mx-auto p-6 max-w-7xl animate-in fade-in zoom-in-95 duration-300">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-2">
                        <Layers className="h-8 w-8 text-primary" />
                        Banque de Sujets VAPI
                    </h1>
                    <p className="text-muted-foreground mt-1">
                        Gérez les sujets et questions dynamiques utilisés par VAPI lors des simulations orales.
                    </p>
                </div>
                <Button
                    onClick={() => router.push('/content/question-banks/create')}
                    className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm"
                >
                    <Plus className="mr-2 h-4 w-4" /> Nouvelle Banque
                </Button>
            </div>

            <Card className="border-border/50 shadow-sm">
                <CardHeader className="pb-4">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <CardTitle className="text-xl">Sujets configurés</CardTitle>
                        <div className="relative w-full md:w-72">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Rechercher par titre, catégorie..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-9 bg-background/50 focus-visible:ring-1"
                            />
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                            <Loader2 className="h-8 w-8 animate-spin mb-4 text-primary" />
                            <p>Chargement des banques de questions...</p>
                        </div>
                    ) : filteredBanks.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-16 text-center bg-muted/30 rounded-lg border border-dashed border-border/60">
                            <BookOpen className="h-12 w-12 text-muted-foreground/50 mb-4" />
                            <h3 className="text-lg font-medium">Aucune banque trouvée</h3>
                            <p className="text-muted-foreground mb-4 max-w-sm">
                                Vous n'avez pas encore créé de banque de questions ou aucun résultat ne correspond à votre recherche.
                            </p>
                            <Button onClick={() => router.push('/content/question-banks/create')} variant="outline">
                                Créer la première banque
                            </Button>
                        </div>
                    ) : (
                        <div className="rounded-md border overflow-hidden">
                            <Table>
                                <TableHeader className="bg-muted/50">
                                    <TableRow>
                                        <TableHead>Titre & Description</TableHead>
                                        <TableHead>Catégorie & Niveau</TableHead>
                                        <TableHead className="text-center">Questions</TableHead>
                                        <TableHead className="text-center">Utilisations</TableHead>
                                        <TableHead className="text-center">Statut</TableHead>
                                        <TableHead className="text-right">Créé le</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredBanks.map((bank) => (
                                        <TableRow key={bank.id} className="group hover:bg-muted/30 transition-colors">
                                            <TableCell className="max-w-[300px]">
                                                <div className="font-semibold text-foreground truncate" title={bank.title}>
                                                    {bank.title}
                                                </div>
                                                {bank.description && (
                                                    <div className="text-sm text-muted-foreground truncate opacity-80" title={bank.description}>
                                                        {bank.description}
                                                    </div>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex flex-col gap-2 items-start">
                                                    <Badge variant="outline" className={getCategoryColor(bank.category)}>
                                                        {bank.category}
                                                    </Badge>
                                                    <Badge variant="secondary" className="font-mono text-xs">
                                                        {bank.level}
                                                    </Badge>
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-center">
                                                <div className="inline-flex items-center justify-center bg-primary/10 text-primary rounded-full px-3 py-1 font-medium text-sm">
                                                    {getQuestionCount(bank.extractedQuestions)}
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-center text-muted-foreground">
                                                <div className="flex items-center justify-center gap-1.5">
                                                    <BarChart className="h-4 w-4 opacity-70" />
                                                    <span>{bank.usageCount}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-center">
                                                <Switch
                                                    checked={bank.isActive}
                                                    onCheckedChange={() => toggleStatus(bank.id, bank.isActive)}
                                                    className="data-[state=checked]:bg-green-500"
                                                />
                                            </TableCell>
                                            <TableCell className="text-right text-muted-foreground text-sm">
                                                {format(new Date(bank.createdAt), 'dd MMM yyyy', { locale: fr })}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
