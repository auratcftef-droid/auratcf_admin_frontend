"use client"

import { useState, useRef } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Loader2, ArrowLeft, Upload, FileText, Brain, Save, Target, CheckCircle2, Globe, MessageSquare } from "lucide-react"
import { toast } from "sonner"
import { apiClient } from "@/lib/api-client"
import axios from "axios"

type SimType = "VOICE" | "IMMIGRATION"

export default function CreateQuestionBankPage() {
    const router = useRouter()
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [isExtracting, setIsExtracting] = useState(false)

    // Form State
    const [simType, setSimType] = useState<SimType>("VOICE")
    const [title, setTitle] = useState("")
    const [description, setDescription] = useState("")
    const [level, setLevel] = useState("B2")
    const [category, setCategory] = useState("GENERAL") // Maps to Topic for Immigration

    // Content State
    const [extractedQuestions, setExtractedQuestions] = useState<any[]>([])
    const [manualInput, setManualInput] = useState("")
    const [aiPrompt, setAiPrompt] = useState("")

    // File State
    const [uploadedFile, setUploadedFile] = useState<File | null>(null)
    const fileInputRef = useRef<HTMLInputElement>(null)

    // Options mapped directly to VapiPromptBuilder rules
    const voiceCategories = [
        { value: "GENERAL", label: "Général (Vie courante)" },
        { value: "WORK", label: "Travail & Entreprise" },
        { value: "DAILY_LIFE", label: "Vie Quotidienne" },
        { value: "ACADEMIC", label: "Académique & Études" },
        { value: "BUSINESS", label: "Affaires" }
    ]

    const immigrationTopics = [
        { value: "student", label: "Permis d'études (Étudiant)" },
        { value: "skilled_worker", label: "Travailleur Qualifié" },
        { value: "work_permit", label: "Permis de travail (Temporaire)" },
        { value: "family_reunification", label: "Regroupement Familial" }
    ]

    const levels = ["A1", "A2", "B1", "B2", "C1", "C2"]

    const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0]
        if (file) setUploadedFile(file)
    }

    // Cost-saving Extraction: Upload file to backend for local text parsing + AI structural formatting
    const handleExtractFromDocument = async () => {
        if (!uploadedFile && !aiPrompt) {
            toast.error("Veuillez fournir un document ou un prompt pour l'extraction.")
            return
        }

        setIsExtracting(true)
        try {
            const formData = new FormData()
            formData.append('courseTitle', title || 'Sujets VAPI')
            formData.append('category', category)
            formData.append('questionCount', '30') // Get a robust bank

            if (aiPrompt) formData.append('prompt', aiPrompt)
            if (uploadedFile) formData.append('file', uploadedFile)

            const apiUrl = typeof window !== 'undefined'
                ? (window as any).__NEXT_PUBLIC_API_URL__ || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3003/api'
                : process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3003/api'

            const token = typeof window !== 'undefined'
                ? (localStorage.getItem('access_token') || localStorage.getItem('tcf_tef_session'))
                : null

            // Use the generic AI file extraction route which uses pdf-parse locally first
            const response = await axios.post(`${apiUrl}/ai/generate-questions-from-file`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    ...(token && { 'Authorization': `Bearer ${token}` })
                }
            })

            if (response.data?.success) {
                const questions = response.data.data?.questions || []
                setExtractedQuestions(questions)
                toast.success(`${questions.length} questions/sujets extraits avec succès !`)
            } else {
                toast.error("Erreur lors de l'extraction par l'IA.")
            }
        } catch (error) {
            console.error(error)
            toast.error("Une erreur est survenue lors de l'extraction.")
        } finally {
            setIsExtracting(false)
        }
    }

    const handleManualAdd = () => {
        if (!manualInput.trim()) return
        const newQuestions = manualInput.split('\n').filter(q => q.trim().length > 0).map(text => ({
            questionText: text.trim(),
            level: level,
            category: simType === 'IMMIGRATION' ? 'IMMIGRATION' : category,
            type: 'open'
        }))

        setExtractedQuestions([...extractedQuestions, ...newQuestions])
        setManualInput("")
        toast.success(`${newQuestions.length} sujets ajoutés manuellement.`)
    }

    const handleSaveQuestionBank = async () => {
        if (!title.trim() || extractedQuestions.length === 0) {
            toast.error("Veuillez saisir un titre et ajouter au moins une question/sujet.")
            return
        }

        setIsSubmitting(true)
        try {
            // Create unified payload
            const payload = {
                title: title.trim(),
                description: description.trim() || `Banque de sujets pour ${simType}`,
                level: level,
                // If Immigration, force category IMMIGRATION and encode the specific topic
                // VapiPromptBuilder uses topic to filter, so we pass it clearly
                category: simType === 'IMMIGRATION' ? 'IMMIGRATION' : category,
                topic: simType === 'IMMIGRATION' ? category : undefined, // passing the specific topic chosen
                extractedQuestions: extractedQuestions,
                isActive: true
            }

            // We will post to a generic endpoint (or direct admin endpoint)
            const res = await apiClient.post('/voice-simulation/question-bank', payload)

            if (res.success) {
                toast.success("Banque de questions enregistrée avec succès !")
                router.push('/content/question-banks')
            } else {
                toast.error((res as any).message || "Erreur lors de la création de la banque.")
            }
        } catch (error) {
            console.error(error)
            toast.error("Erreur de communication avec le serveur.")
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <div className="container mx-auto p-6 max-w-5xl animate-in fade-in zoom-in-95 duration-300">
            <div className="flex items-center gap-4 mb-8">
                <Button
                    variant="outline"
                    size="icon"
                    onClick={() => router.back()}
                    className="rounded-full shrink-0"
                >
                    <ArrowLeft className="h-4 w-4" />
                </Button>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-[hsl(var(--foreground))]">Nouvelle Banque VAPI</h1>
                    <p className="text-[hsl(var(--muted-foreground))] mt-1 text-sm">
                        Alimentez les conversations de l'IA Agent avec des sujets de qualité.
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Left Column - Form & Configuration */}
                <div className="lg:col-span-1 space-y-6">
                    <Card className="border-[hsl(var(--border))]/50 shadow-sm">
                        <CardHeader className="bg-[hsl(var(--muted))]/20 border-b border-[hsl(var(--border))]/50 pb-4">
                            <CardTitle className="text-lg flex items-center gap-2">
                                <Target className="h-5 w-5 text-[hsl(var(--foreground))]" />
                                Ciblage de Simulation
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4 pt-6">

                            <div className="space-y-3">
                                <Label className="text-xs font-semibold uppercase text-[hsl(var(--muted-foreground))] tracking-wider">Type de Simulation</Label>
                                <div className="grid grid-cols-2 gap-2">
                                    <div
                                        onClick={() => { setSimType("VOICE"); setCategory("GENERAL") }}
                                        className={`cursor-pointer rounded-lg border-2 p-3 flex flex-col items-center justify-center gap-2 transition-all ${simType === 'VOICE' ? 'border-primary bg-primary/5 text-primary' : 'border-border hover:border-primary/50 text-muted-foreground'}`}
                                    >
                                        <MessageSquare className="h-6 w-6" />
                                        <span className="text-sm font-medium">Vocale (Général)</span>
                                    </div>
                                    <div
                                        onClick={() => { setSimType("IMMIGRATION"); setCategory("student") }}
                                        className={`cursor-pointer rounded-lg border-2 p-3 flex flex-col items-center justify-center gap-2 transition-all ${simType === 'IMMIGRATION' ? 'border-blue-500 bg-blue-500/5 text-blue-600' : 'border-border hover:border-blue-500/50 text-muted-foreground'}`}
                                    >
                                        <Globe className="h-6 w-6" />
                                        <span className="text-sm font-medium">Immigration</span>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="title">Titre de la banque <span className="text-red-500">*</span></Label>
                                <Input
                                    id="title"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="Ex: Entrevue Résidence Permanente..."
                                    className="bg-[hsl(var(--background))]"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="category">
                                    {simType === 'VOICE' ? 'Catégorie de Sujet' : 'Type de Dossier / Sujet'} <span className="text-red-500">*</span>
                                </Label>
                                <Select value={category} onValueChange={setCategory}>
                                    <SelectTrigger className="bg-[hsl(var(--background))]">
                                        <SelectValue placeholder="Sélectionnez..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {simType === 'VOICE'
                                            ? voiceCategories.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)
                                            : immigrationTopics.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)
                                        }
                                    </SelectContent>
                                </Select>
                                {simType === 'IMMIGRATION' && (
                                    <p className="text-[11px] text-[hsl(var(--muted-foreground))] mt-1 leading-tight">
                                        Ce choix informe l'IA des règles d'immigration spécifiques (ex: PEQ, VLS-TS) à appliquer.
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="level">Niveau Ciblé <span className="text-red-500">*</span></Label>
                                <Select value={level} onValueChange={setLevel}>
                                    <SelectTrigger className="bg-[hsl(var(--background))]">
                                        <SelectValue placeholder="Sélectionnez..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {levels.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="description">Description interne (Optionnel)</Label>
                                <Textarea
                                    id="description"
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="Notes de l'évaluateur..."
                                    className="bg-[hsl(var(--background))] resize-none h-20"
                                />
                            </div>

                        </CardContent>
                    </Card>
                </div>

                {/* Right Column - Extraction & Preview */}
                <div className="lg:col-span-2 space-y-6">
                    <Card className="border-[hsl(var(--border))]/50 shadow-sm h-full flex flex-col">
                        <CardHeader className="bg-[hsl(var(--muted))]/20 border-b border-[hsl(var(--border))]/50 pb-4">
                            <CardTitle className="text-lg flex items-center justify-between">
                                <span className="flex items-center gap-2">
                                    <Brain className="h-5 w-5 text-[hsl(var(--foreground))]" />
                                    Alimentation des Sujets
                                </span>
                                <Badge variant="secondary" className="font-mono">
                                    {extractedQuestions.length} Sujets prêts
                                </Badge>
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-6 flex-1 flex flex-col">

                            <Tabs defaultValue="ai" className="w-full flex-1 flex flex-col">
                                <TabsList className="grid w-full grid-cols-2 mb-6">
                                    <TabsTrigger value="ai" className="data-[state=active]:bg-[hsl(var(--background))] data-[state=active]:shadow-sm">Extraction PDF / IA</TabsTrigger>
                                    <TabsTrigger value="manual" className="data-[state=active]:bg-[hsl(var(--background))] data-[state=active]:shadow-sm">Saisie Manuelle</TabsTrigger>
                                </TabsList>

                                <TabsContent value="ai" className="space-y-4 flex-1">
                                    <div className="bg-blue-50 dark:bg-blue-950/30 p-4 rounded-lg border border-blue-100 dark:border-blue-900 mb-4">
                                        <p className="text-sm text-blue-800 dark:text-blue-200">
                                            <strong>Astuce de coût :</strong> Uploadez un PDF. Le texte sera extrait localement en amont pour minimiser l'utilisation de l'API IA, qui ne servira qu'à structurer proprement les questions.
                                        </p>
                                    </div>

                                    <div className="space-y-3">
                                        <Label>Document Source (PDF, TXT)</Label>
                                        <div className="border-2 border-dashed border-[hsl(var(--border))] rounded-lg p-6 hover:bg-[hsl(var(--muted))]/10 transition-colors text-center relative">
                                            <input
                                                ref={fileInputRef}
                                                type="file"
                                                accept=".pdf,.txt,.doc,.docx"
                                                onChange={handleFileUpload}
                                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                            />
                                            <FileText className="h-8 w-8 mx-auto mb-3 text-[hsl(var(--muted-foreground))]/50" />
                                            {uploadedFile ? (
                                                <div className="flex flex-col items-center gap-1">
                                                    <span className="text-sm font-semibold text-[hsl(var(--foreground))] bg-[hsl(var(--background))] px-3 py-1 rounded-full shadow-sm">
                                                        {uploadedFile.name}
                                                    </span>
                                                    <span className="text-xs text-[hsl(var(--muted-foreground))]">Cliquez pour modifier</span>
                                                </div>
                                            ) : (
                                                <div className="text-sm text-[hsl(var(--muted-foreground))]">
                                                    Glissez un fichier ici ou cliquez pour parcourir
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="space-y-3 mt-4">
                                        <Label>Directives pour l'IA (Optionnel)</Label>
                                        <Textarea
                                            value={aiPrompt}
                                            onChange={(e) => setAiPrompt(e.target.value)}
                                            placeholder="Ex: 'Extraire uniquement les questions ouvertes pertinentes pour un entretien d'immigration québécoise...'"
                                            className="bg-[hsl(var(--background))] resize-none h-20"
                                        />
                                    </div>

                                    <Button
                                        onClick={handleExtractFromDocument}
                                        disabled={isExtracting || (!uploadedFile && !aiPrompt)}
                                        className="w-full mt-2"
                                    >
                                        {isExtracting ? (
                                            <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Analyse et structuration en cours...</>
                                        ) : (
                                            <><Brain className="mr-2 h-4 w-4" /> Lancer l'extraction IA</>
                                        )}
                                    </Button>
                                </TabsContent>

                                <TabsContent value="manual" className="space-y-4 flex-1 flex flex-col">
                                    <div className="space-y-2 flex-1 flex flex-col">
                                        <Label>Saisir les questions (Une par ligne)</Label>
                                        <Textarea
                                            value={manualInput}
                                            onChange={(e) => setManualInput(e.target.value)}
                                            placeholder="Exemple:&#10;Quelles sont vos motivations pour venir étudier au Canada?&#10;Qui finance vos études cette année?&#10;Avez-vous déjà refusé un permis d'études?"
                                            className="bg-[hsl(var(--background))] flex-1 min-h-[250px] font-mono text-sm leading-relaxed"
                                        />
                                    </div>
                                    <Button onClick={handleManualAdd} variant="secondary" className="w-full">
                                        Ajouter à la banque
                                    </Button>
                                </TabsContent>
                            </Tabs>

                            {extractedQuestions.length > 0 && (
                                <div className="mt-8 pt-6 border-t border-[hsl(var(--border))]">
                                    <div className="flex items-center justify-between mb-4">
                                        <h3 className="text-sm font-semibold uppercase tracking-wider text-[hsl(var(--muted-foreground))]">
                                            Aperçu des questions ({extractedQuestions.length})
                                        </h3>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => setExtractedQuestions([])}
                                            className="h-8 text-xs text-red-500 hover:text-[hsl(var(--destructive))] hover:bg-red-50"
                                        >
                                            Vider
                                        </Button>
                                    </div>
                                    <div className="bg-[hsl(var(--muted))]/30 rounded-lg border border-[hsl(var(--border))]/50 max-h-[250px] overflow-y-auto p-4 space-y-3">
                                        {extractedQuestions.map((q, idx) => (
                                            <div key={idx} className="flex gap-3 text-sm pb-3 border-b border-[hsl(var(--border))]/50 last:border-0 last:pb-0">
                                                <span className="font-mono text-xs text-[hsl(var(--muted-foreground))] mt-0.5">{idx + 1}.</span>
                                                <div className="text-[hsl(var(--foreground))] leading-snug">
                                                    {typeof q === 'string' ? q : (q.questionText || q.question || q.text || JSON.stringify(q))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                        </CardContent>
                    </Card>
                </div>
            </div>

            <div className="mt-8 flex justify-end">
                <Button
                    onClick={handleSaveQuestionBank}
                    disabled={isSubmitting || extractedQuestions.length === 0}
                    size="lg"
                    className="bg-primary hover:bg-primary/90 shadow-md font-semibold px-8"
                >
                    {isSubmitting ? (
                        <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Enregistrement...</>
                    ) : (
                        <><Save className="mr-2 h-5 w-5" /> Enregistrer la Banque VAPI</>
                    )}
                </Button>
            </div>
        </div>
    )
}
