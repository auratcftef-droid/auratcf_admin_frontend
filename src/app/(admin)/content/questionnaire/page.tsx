"use client"

import { useState, useRef, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plus, Trash2, Save, Eye, ArrowLeft, BookOpen, CheckCircle, Sparkles, Loader, Upload, X, AlertTriangle, FileText, RotateCcw } from "lucide-react"
import { toast } from "sonner"
import { apiClient } from "@/lib/api-client"

interface Question {
  id: number
  type: string
  question: string
  options: string[]
  correctAnswer: number | string
  explanation: string
  passage?: string | null // Reading passage or context (separate from question text)
  fileUrl?: string | null // PDF URL for question-level documents
  minWords?: number | null // Minimum word count for Expression Écrite
  maxWords?: number | null // Maximum word count for Expression Écrite
  writingType?: string | null // Writing type: "article", "essay", "letter"
  points: number
  section?: string // Section identifier (e.g., "comprehension_orale", "expression_ecrite")
  category?: string // Category for backward compatibility
}

interface SectionConfig {
  name: string
  duration: number // in minutes
  questionCount: number
  difficulty: "easy" | "medium" | "hard"
  uploadType: "text" | "audio" | "pdf"
  uploadedFile: File | null
  extractedContent: string
  minWords?: number
  maxWords?: number
  writingType?: "article" | "essay" | "letter"
}

type WritingTaskType = "letter_formelle" | "mail_professionnel" | "texte_argumentatif" | "synthese_opinion" | "recit_personnel"

interface ExpressionWritingTaskConfig {
  id: string
  label: string
  type: WritingTaskType
  level: "B1" | "B2" | "C1"
  minWords: number
  maxWords: number
  enabled: boolean
}

const LOCAL_STORAGE_KEY = "questionnaireCreatorState_v1"

const createDefaultQuestionnaire = () => ({
  title: "",
  description: "",
  level: "",
  subscription: "",
  duration: "",
  category: "",
  instructions: "",
})

const createDefaultSectionConfigs = (): Record<string, SectionConfig> => ({
  comprehension_ecrite: {
    name: "Compréhension Écrite",
    duration: 60,
    questionCount: 10,
    difficulty: "medium",
    uploadType: "pdf",
    uploadedFile: null,
    extractedContent: ""
  },
  comprehension_orale: {
    name: "Compréhension Orale",
    duration: 25,
    questionCount: 10,
    difficulty: "medium",
    uploadType: "audio",
    uploadedFile: null,
    extractedContent: ""
  },
  expression_ecrite: {
    name: "Expression Écrite",
    duration: 60,
    questionCount: 2,
    difficulty: "medium",
    uploadType: "pdf",
    uploadedFile: null,
    extractedContent: "",
    minWords: 150,
    maxWords: 300,
    writingType: "essay"
  },
  expression_orale: {
    name: "Expression Orale",
    duration: 15,
    questionCount: 3,
    difficulty: "medium",
    uploadType: "pdf",
    uploadedFile: null,
    extractedContent: ""
  }
})

const defaultWritingTasks: ExpressionWritingTaskConfig[] = [
  {
    id: "writing-task-1",
    label: "Lettre formelle / mail professionnel",
    type: "letter_formelle",
    level: "B1",
    minWords: 120,
    maxWords: 160,
    enabled: true
  },
  {
    id: "writing-task-2",
    label: "Texte argumentatif (prise de position)",
    type: "texte_argumentatif",
    level: "B2",
    minWords: 160,
    maxWords: 210,
    enabled: true
  },
  {
    id: "writing-task-3",
    label: "Synthèse + opinion / récit guidé",
    type: "synthese_opinion",
    level: "C1",
    minWords: 180,
    maxWords: 240,
    enabled: true
  }
]

const createDefaultExpressionWritingConfigs = (): ExpressionWritingTaskConfig[] => defaultWritingTasks.map(task => ({ ...task }))

export default function QuestionnaireCreator() {
  const router = useRouter()
  const [mounted, setMounted] = useState(false)
  const [questionnaire, setQuestionnaire] = useState(createDefaultQuestionnaire)

  const [selectedLevels, setSelectedLevels] = useState<string[]>([])
  const [selectedSubscriptions, setSelectedSubscriptions] = useState<string[]>([])

  const [questions, setQuestions] = useState<Question[]>([])

  const [activeTab, setActiveTab] = useState("settings")
  const [isGeneratingQuestions, setIsGeneratingQuestions] = useState(false)
  const [questionCount, setQuestionCount] = useState(0)
  const [difficultyLevel, setDifficultyLevel] = useState("medium")
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [isProcessingFile, setIsProcessingFile] = useState(false)
  const [filePreview, setFilePreview] = useState<string | null>(null)
  const [extractedPdfContent, setExtractedPdfContent] = useState<string>("") // Store PDF content for AI generation
  const [uploadedAudio, setUploadedAudio] = useState<File | null>(null)
  const [audioPreview, setAudioPreview] = useState<string | null>(null)
  const [uploadedVideo, setUploadedVideo] = useState<File | null>(null)
  const [videoPreview, setVideoPreview] = useState<string | null>(null)
  const [audioUrl, setAudioUrl] = useState<string | null>(null) // Cloudinary URL after upload
  const [videoUrl, setVideoUrl] = useState<string | null>(null) // Cloudinary URL after upload
  const fileInputRef = useRef<HTMLInputElement>(null)
  const audioInputRef = useRef<HTMLInputElement>(null)
  const videoInputRef = useRef<HTMLInputElement>(null)

  const [voiceSelection, setVoiceSelection] = useState<"random" | "male" | "female">("random")
  const [maxDuration, setMaxDuration] = useState(3) // in minutes

  // Expression Écrite specific state (Vocabulaire + Grammaire)
  const [minWords, setMinWords] = useState<number>(150)
  const [maxWords, setMaxWords] = useState<number>(300)
  const [writingType, setWritingType] = useState<"article" | "essay" | "letter">("essay")

  const [sectionConfigs, setSectionConfigs] = useState<Record<string, SectionConfig>>(createDefaultSectionConfigs)

  const [expressionEcriteMcqCount, setExpressionEcriteMcqCount] = useState<number>(8)
  const [expressionEcriteMcqDifficulty, setExpressionEcriteMcqDifficulty] = useState<"easy" | "medium" | "hard">("medium")
  const [expressionWritingConfigs, setExpressionWritingConfigs] = useState<ExpressionWritingTaskConfig[]>(createDefaultExpressionWritingConfigs)
  const [expressionExtractionPreview, setExpressionExtractionPreview] = useState<string>("")
  const [expressionGenerationLogs, setExpressionGenerationLogs] = useState<string[]>([])
  const [isHydrated, setIsHydrated] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (typeof window === "undefined") return
    try {
      const savedState = localStorage.getItem(LOCAL_STORAGE_KEY)
      if (!savedState) {
        setIsHydrated(true)
        return
      }
      const parsed = JSON.parse(savedState)
      if (parsed.questionnaire) {
        setQuestionnaire({ ...createDefaultQuestionnaire(), ...parsed.questionnaire })
      }
      if (Array.isArray(parsed.selectedLevels)) {
        setSelectedLevels(parsed.selectedLevels)
      }
      if (Array.isArray(parsed.selectedSubscriptions)) {
        setSelectedSubscriptions(parsed.selectedSubscriptions)
      }
      if (typeof parsed.questionCount === "number") {
        setQuestionCount(parsed.questionCount)
      }
      if (typeof parsed.difficultyLevel === "string") {
        setDifficultyLevel(parsed.difficultyLevel)
      }
      if (parsed.sectionConfigs) {
        const merged = createDefaultSectionConfigs()
        Object.entries(parsed.sectionConfigs as Record<string, SectionConfig>).forEach(([key, value]) => {
          if (merged[key]) {
            merged[key] = { ...merged[key], ...value, uploadedFile: null }
          }
        })
        setSectionConfigs(merged)
        const extracted = merged.expression_ecrite?.extractedContent
        if (typeof extracted === "string") {
          setExpressionExtractionPreview(extracted)
        }
      }
      if (Array.isArray(parsed.expressionWritingConfigs)) {
        const map = new Map<string, ExpressionWritingTaskConfig>(
          parsed.expressionWritingConfigs.map((task: ExpressionWritingTaskConfig) => [task.id, task])
        )
        setExpressionWritingConfigs(createDefaultExpressionWritingConfigs().map(task => ({
          ...task,
          ...(map.get(task.id) || {})
        })))
      }
      if (typeof parsed.expressionEcriteMcqCount === "number") {
        setExpressionEcriteMcqCount(parsed.expressionEcriteMcqCount)
      }
      if (typeof parsed.expressionEcriteMcqDifficulty === "string") {
        setExpressionEcriteMcqDifficulty(parsed.expressionEcriteMcqDifficulty)
      }
      if (Array.isArray(parsed.questions)) {
        setQuestions(parsed.questions)
      }
    } catch (error) {
      console.error("Failed to load questionnaire state:", error)
      localStorage.removeItem(LOCAL_STORAGE_KEY)
    } finally {
      setIsHydrated(true)
    }
  }, [])

  useEffect(() => {
    if (typeof window === "undefined" || !isHydrated) return
    const serializedSectionConfigs = Object.fromEntries(
      Object.entries(sectionConfigs).map(([key, config]) => [
        key,
        { ...config, uploadedFile: null }
      ])
    )
    const payload = {
      questionnaire,
      selectedLevels,
      selectedSubscriptions,
      questionCount,
      difficultyLevel,
      sectionConfigs: serializedSectionConfigs,
      expressionEcriteMcqCount,
      expressionEcriteMcqDifficulty,
      expressionWritingConfigs,
      questions
    }
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(payload))
    } catch (error) {
      console.error("Failed to persist questionnaire state:", error)
    }
  }, [
    questionnaire,
    selectedLevels,
    selectedSubscriptions,
    questionCount,
    difficultyLevel,
    sectionConfigs,
    expressionEcriteMcqCount,
    expressionEcriteMcqDifficulty,
    expressionWritingConfigs,
    questions,
    isHydrated
  ])

  const categorySectionMap: Record<string, string[]> = {
    reading: ["comprehension_ecrite"],
    listening: ["comprehension_orale"],
    expression_ecrite: ["expression_ecrite"],
    oral: ["expression_orale"]
  }

  const writingTaskTypeOptions: { value: WritingTaskType; label: string }[] = [
    { value: "letter_formelle", label: "Lettre formelle / mail professionnel" },
    { value: "mail_professionnel", label: "Mail professionnel détaillé" },
    { value: "texte_argumentatif", label: "Texte argumentatif" },
    { value: "synthese_opinion", label: "Synthèse + prise de position" },
    { value: "recit_personnel", label: "Récit / narration guidée" }
  ]

  const writingLevelOptions: { value: "B1" | "B2" | "C1"; label: string }[] = [
    { value: "B1", label: "B1" },
    { value: "B2", label: "B2" },
    { value: "C1", label: "C1" }
  ]

  const defaultQuestionButtons = [
    { type: "multiple-choice", label: "QCM" },
    { type: "true-false", label: "Vrai/Faux" },
    { type: "short-answer", label: "Réponse Courte" },
  { type: "fill-in-the-blank", label: "Complétion de mots" },
    { type: "essay", label: "Rédaction" }
  ]

  const categoryQuestionButtonsMap: Record<string, { type: string; label: string }[]> = {
    reading: [
      { type: "multiple-choice", label: "QCM" },
      { type: "true-false", label: "Vrai/Faux" },
    { type: "short-answer", label: "Réponse Courte" },
    { type: "fill-in-the-blank", label: "Complétion de mots" }
    ],
    listening: [
      { type: "multiple-choice", label: "QCM" },
      { type: "true-false", label: "Vrai/Faux" },
    { type: "short-answer", label: "Réponse Courte" },
    { type: "fill-in-the-blank", label: "Complétion de mots" }
    ],
    expression_ecrite: [
      { type: "multiple-choice", label: "QCM (Grammaire/Vocabulaire)" },
    { type: "fill-in-the-blank", label: "Complétion de mots" },
      { type: "essay", label: "Sujet d'expression" }
    ],
    oral: [
      { type: "oral", label: "Question Orale" },
      { type: "short-answer", label: "Réponse Courte" }
    ]
  }

  const getSectionsForCategory = (category: string): string[] => categorySectionMap[category] || []

  const activeSectionKeys = questionnaire.category ? getSectionsForCategory(questionnaire.category) : []
  const hasCategorySelection = activeSectionKeys.length > 0
  const primarySectionKey = hasCategorySelection ? activeSectionKeys[0] : undefined

  const getQuestionButtonsForCategory = () => {
    if (!questionnaire.category) {
      return defaultQuestionButtons
    }
    return categoryQuestionButtonsMap[questionnaire.category] || defaultQuestionButtons
  }

  const previousCategoryRef = useRef<string | null>(null)
  useEffect(() => {
    if (!questionnaire.category) {
      previousCategoryRef.current = null
      return
    }

    if (previousCategoryRef.current && previousCategoryRef.current !== questionnaire.category) {
      setQuestions([])
      setActiveTab("settings")
    }

    previousCategoryRef.current = questionnaire.category
  }, [questionnaire.category])

  const questionButtons = getQuestionButtonsForCategory()
  const sectionKeysForQuestions = hasCategorySelection ? activeSectionKeys : Object.keys(sectionConfigs)
  const questionTypeCounts = questions.reduce<Record<string, number>>((acc, q) => {
    acc[q.type] = (acc[q.type] || 0) + 1
    return acc
  }, {})

  const updateWritingTask = (taskId: string, updates: Partial<ExpressionWritingTaskConfig>) => {
    setExpressionWritingConfigs(prev =>
      prev.map(task => (task.id === taskId ? { ...task, ...updates } : task))
    )
  }

  const mapLevelToDifficulty = (level: string) => {
    switch (level) {
      case "B1":
        return "medium"
      case "B2":
        return "hard"
      case "C1":
        return "expert"
      default:
        return expressionEcriteMcqDifficulty
    }
  }

  const mapWritingTypeToAI = (type: WritingTaskType): "essay" | "letter" | "article" => {
    switch (type) {
      case "letter_formelle":
      case "mail_professionnel":
        return "letter"
      case "texte_argumentatif":
      case "synthese_opinion":
      case "recit_personnel":
      default:
        return "essay"
    }
  }

  const ensurePassage = (value?: string | null, fallback?: string | null) => {
    if (value && value.trim().length > 0) {
      return value.trim()
    }
    if (fallback && fallback.trim().length > 0) {
      return fallback.trim().substring(0, 800)
    }
    return ""
  }

  const logExpressionGeneration = (message: string) => {
    setExpressionGenerationLogs(prev => [...prev, `${new Date().toLocaleTimeString()} · ${message}`])
  }

  const handleResetAll = () => {
    setQuestionnaire(createDefaultQuestionnaire())
    setSelectedLevels([])
    setSelectedSubscriptions([])
    setQuestions([])
    setQuestionCount(0)
    setDifficultyLevel("medium")
    setSectionConfigs(createDefaultSectionConfigs())
    setExpressionEcriteMcqCount(8)
    setExpressionEcriteMcqDifficulty("medium")
    setExpressionWritingConfigs(createDefaultExpressionWritingConfigs())
    setExpressionExtractionPreview("")
    setExpressionGenerationLogs([])
    setUploadedFile(null)
    setIsProcessingFile(false)
    setFilePreview(null)
    setExtractedPdfContent("")
    setUploadedAudio(null)
    setAudioPreview(null)
    setUploadedVideo(null)
    setVideoPreview(null)
    setAudioUrl(null)
    setVideoUrl(null)
    setVoiceSelection("random")
    setMaxDuration(3)
    setMinWords(150)
    setMaxWords(300)
    setWritingType("essay")
    if (typeof window !== "undefined") {
      localStorage.removeItem(LOCAL_STORAGE_KEY)
    }
    toast.success("Questionnaire réinitialisé.")
  }

  const generateExpressionEcriteQuestions = async (sectionKey: string, section: SectionConfig) => {
    const enabledWritingTasks = expressionWritingConfigs.filter(task => task.enabled)
    if (expressionEcriteMcqCount <= 0 && enabledWritingTasks.length === 0) {
      toast.error("Veuillez configurer au moins des QCM ou une tâche d'expression écrite.")
      return
    }

    const expressionContent = section.extractedContent?.trim()
    if (!expressionContent) {
      toast.error("Veuillez uploader un PDF et extraire le contenu pour l'expression écrite.")
      return
    }

    setExpressionGenerationLogs([])
    logExpressionGeneration("Préparation de la génération Expression Écrite…")
    setIsGeneratingQuestions(true)
    try {
      const existingQuestions = getQuestionsBySection(sectionKey)
      let existingQuestionTexts = existingQuestions
        .map(q => q.question)
        .filter((q): q is string => typeof q === "string" && q.trim().length > 0)

      const mcqQuestions: Question[] = []
      const grammarCount = Math.ceil(expressionEcriteMcqCount / 2)
      const vocabularyCount = expressionEcriteMcqCount - grammarCount

      const generateMcqs = async (categoryKey: "grammar" | "vocabulary", count: number) => {
        if (count <= 0) return []
        logExpressionGeneration(`Génération des QCM ${categoryKey === "grammar" ? "grammaire" : "vocabulaire"} (${count})…`)
        const response = await apiClient.post('/ai/generate-questions', {
          content: expressionContent,
          lessonTitle: questionnaire.title,
          courseTitle: questionnaire.description || categoryKey,
          level: selectedLevels[0] || 'B1',
          category: categoryKey,
          difficulty: expressionEcriteMcqDifficulty,
          questionCount: count,
          questionTypes: ["multiple-choice"],
          existingQuestions: existingQuestionTexts
        })
        if (!response?.success) {
          throw new Error(response?.message || `Impossible de générer les QCM ${categoryKey}`)
        }
        const dataQuestions = (response.data as any)?.questions || []
        const mapped: Question[] = dataQuestions.map((q: any, idx: number) => {
          let options = Array.isArray(q.options) ? q.options.map((opt: any) => String(opt || "")) : []
          while (options.length < 4) {
            options.push("")
          }
          return {
            id: Date.now() + idx + Math.random(),
            type: "multiple-choice",
            question: q.questionText || q.question || "",
            options,
            correctAnswer: typeof q.correctAnswer === "number" ? q.correctAnswer : 0,
            explanation: q.explanation || "",
            passage: ensurePassage(q.passage, expressionContent),
            points: q.points || 1,
            section: sectionKey,
            category: "expression_ecrite"
          }
        })
        existingQuestionTexts = [...existingQuestionTexts, ...mapped.map(q => q.question)]
        logExpressionGeneration(`✅ ${mapped.length} QCM ${categoryKey === "grammar" ? "grammaire" : "vocabulaire"} générés`)
        return mapped
      }

      // Generate MCQs with the EXACT count requested (don't subtract fill-in-the-blank)
      mcqQuestions.push(...await generateMcqs("grammar", grammarCount))
      mcqQuestions.push(...await generateMcqs("vocabulary", vocabularyCount))

      // Generate fill-in-the-blank questions (word completion) - ADDITIONAL to MCQs, not replacing them
      const fillInBlankCount = Math.floor(expressionEcriteMcqCount * 0.3) // 30% of total should be fill-in-the-blank (in addition to MCQs)
      
      if (fillInBlankCount > 0) {
        // Generate fill-in-the-blank questions (these are IN ADDITION to the MCQs, not replacing them)
        logExpressionGeneration(`Génération des questions de complétion de mots (${fillInBlankCount}) - en plus des QCM…`)
        try {
          const fillInBlankResponse = await apiClient.post('/ai/generate-questions', {
            content: expressionContent,
            lessonTitle: questionnaire.title,
            courseTitle: questionnaire.description || "Expression écrite",
            level: selectedLevels[0] || 'B1',
            category: "vocabulary", // Use vocabulary category for word completion
            difficulty: expressionEcriteMcqDifficulty,
            questionCount: fillInBlankCount,
            questionTypes: ["fill-in-the-blank"], // Request fill-in-the-blank questions
            existingQuestions: existingQuestionTexts
          })
          
          if (fillInBlankResponse?.success) {
            const fillInBlankData = (fillInBlankResponse.data as any)?.questions || []
            const fillInBlankQuestions: Question[] = fillInBlankData.map((q: any, idx: number) => ({
              id: Date.now() + idx + Math.random() + 10000, // Offset to avoid conflicts
              type: "fill-in-the-blank",
              question: q.questionText || q.question || "",
              options: [], // Fill-in-the-blank doesn't have options
              correctAnswer: q.correctAnswer || "", // String answer for fill-in-the-blank
              explanation: q.explanation || "",
              passage: ensurePassage(q.passage, expressionContent), // Ensure passage is included
              points: q.points || 1,
              section: sectionKey,
              category: "expression_ecrite"
            }))
            
            existingQuestionTexts = [...existingQuestionTexts, ...fillInBlankQuestions.map(q => q.question)]
            mcqQuestions.push(...fillInBlankQuestions) // Add fill-in-the-blank questions to the list
            logExpressionGeneration(`✅ ${fillInBlankQuestions.length} questions de complétion générées (en plus des ${mcqQuestions.length - fillInBlankQuestions.length} QCM)`)
          } else {
            logExpressionGeneration(`⚠️ Échec génération complétion: ${fillInBlankResponse?.message || 'réponse invalide'}`)
          }
        } catch (err: any) {
          console.warn('⚠️ Fill-in-the-blank generation failed:', err?.message || err)
          logExpressionGeneration(`⚠️ Échec génération complétion: ${err?.message || 'erreur inconnue'}`)
        }
      }

      const writingQuestions: Question[] = []

      const generateWritingTask = async (task: ExpressionWritingTaskConfig, order: number) => {
        const aiWritingType = mapWritingTypeToAI(task.type)
        logExpressionGeneration(`Création de la tâche "${task.label}" (${task.level})…`)
        
        // Try AI generation, but fall back to a locally constructed task if AI fails or returns nothing
        let dataQuestion: any | null = null
        try {
        const response = await apiClient.post('/ai/generate-questions', {
          content: expressionContent,
          lessonTitle: `${questionnaire.title || "Expression écrite"} - ${task.label}`,
          courseTitle: questionnaire.description || "Expression écrite",
          level: task.level,
          category: "expression_ecrite",
          difficulty: mapLevelToDifficulty(task.level),
          questionCount: 1,
          questionTypes: ["essay"],
          minWords: task.minWords,
          maxWords: task.maxWords,
          writingType: aiWritingType,
          existingQuestions: existingQuestionTexts
        })
          if (response?.success) {
            const dataQuestions = (response.data as any)?.questions || []
            if (dataQuestions && dataQuestions.length > 0) {
              dataQuestion = dataQuestions[0]
            } else {
              logExpressionGeneration(`⚠️ Aucune question générée pour la tâche "${task.label}"`)
              console.warn(`⚠️ No questions returned for writing task "${task.label}":`, response.data)
            }
          } else {
            logExpressionGeneration(`⚠️ Échec IA pour "${task.label}": ${response?.message || 'réponse invalide'}`)
        }
        } catch (err: any) {
          console.warn(`⚠️ AI generation failed for writing task "${task.label}":`, err?.message || err)
          logExpressionGeneration(`⚠️ Échec IA pour "${task.label}": ${err?.message || 'erreur inconnue'}`)
        }
        
        // FIX: Use section field for task title, not concatenate into questionText
        // Keep section consistent with the current sectionKey so tasks display with other Expression Écrite questions
        const taskSection = sectionKey || dataQuestion?.section || `PARTIE 2 : EXPRESSION ÉCRITE - ${task.label} (niveau ${task.level})`
        const questionText = dataQuestion?.questionText || dataQuestion?.question || ""
        
        // CRITICAL: Ensure questionText is not empty
        const hasUsableQuestion = questionText && questionText.trim().length >= 10
        
        const writingQuestion: Question = {
          id: Date.now() + order + Math.random(),
          type: "essay",
          question: hasUsableQuestion ? questionText : `Tâche d'écriture: ${task.label} (${task.minWords}-${task.maxWords} mots)`, // Fallback if empty
          options: [],
          correctAnswer: "",
          explanation: dataQuestion?.explanation || "Le correcteur vérifiera la cohérence, la structure et la richesse lexicale.",
          passage: ensurePassage(dataQuestion?.passage, expressionContent) || expressionContent.substring(0, 500), // Fallback passage
          minWords: task.minWords,
          maxWords: task.maxWords,
          writingType: task.type,
          points: dataQuestion?.points || 10,
          section: taskSection, // Use sectionKey so it renders under Expression Écrite
          category: "expression_ecrite"
        }
        
        console.log(`✅ Writing task generated:`, {
          taskLabel: task.label,
          questionText: writingQuestion.question.substring(0, 100),
          hasPassage: !!writingQuestion.passage,
          passageLength: writingQuestion.passage?.length || 0,
          section: writingQuestion.section
        })
        
        existingQuestionTexts = [...existingQuestionTexts, writingQuestion.question]
        writingQuestions.push(writingQuestion)
        logExpressionGeneration(`✅ Tâche "${task.label}" générée avec succès`)
      }

      for (let index = 0; index < enabledWritingTasks.length; index++) {
        await generateWritingTask(enabledWritingTasks[index], index)
      }

      const combinedQuestions = [...mcqQuestions, ...writingQuestions]
      if (combinedQuestions.length === 0) {
        toast.error("Aucune question n'a été générée pour l'expression écrite.")
        return
      }

      // Remove duplicates against existing questions AND within the new batch
      const uniqueQuestions = deduplicateBatch(combinedQuestions, existingQuestions)
      if (uniqueQuestions.length === 0) {
        toast.warning("Toutes les nouvelles questions d'expression écrite étaient des doublons.")
        logExpressionGeneration("⚠️ Toutes les questions générées étaient des doublons.")
        return
      }
      setQuestions([...questions, ...uniqueQuestions])
      toast.success(`✅ ${uniqueQuestions.length} question(s) pour l'expression écrite ajoutée(s) !`)
      logExpressionGeneration(`✅ Ajout de ${uniqueQuestions.length} question(s) à la section Expression Écrite.`)
    } catch (error: any) {
      console.error("❌ Error generating expression écrite content:", error)
      toast.error(`Erreur lors de la génération de l'expression écrite: ${error.message || "Erreur inconnue"}`)
      logExpressionGeneration(`❌ Erreur: ${error.message || "Erreur inconnue"}`)
    } finally {
      setIsGeneratingQuestions(false)
    }
  }

  // Available options
  const availableLevels = ["A1", "A2", "B1", "B2", "C1", "C2"]
  const availableSubscriptions = ["Gratuit", "Essentiel", "Premium", "Pro+"]

  // Helper functions for multi-selection
  const toggleLevel = (level: string) => {
    setSelectedLevels(prev => 
      prev.includes(level) 
        ? prev.filter(l => l !== level)
        : [...prev, level]
    )
  }

  const toggleSubscription = (subscription: string) => {
    setSelectedSubscriptions(prev =>
      prev.includes(subscription)
        ? prev.filter(s => s !== subscription)
        : [...prev, subscription]
    )
  }

  // Mapping function for subscription names (French to English)
  const mapSubscriptionToBackend = (frenchName: string): string => {
    const subscriptionMap: Record<string, string> = {
      "Gratuit": "FREE",
      "Essentiel": "ESSENTIAL",
      "Premium": "PREMIUM",
      "Pro+": "PRO"
    }
    return subscriptionMap[frenchName] || frenchName
  }

  // Mapping function for category names (frontend to backend enum)
  const mapCategoryToBackend = (category: string): string => {
    const categoryMap: Record<string, string> = {
      "expression_ecrite": "WRITING",  // Expression Écrite = Vocabulaire + Grammaire (combined)
      "listening": "LISTENING", 
      "reading": "READING",
      "oral": "ORAL"
    }
    return categoryMap[category] || "WRITING"
  }

  const selectAllLevels = () => {
    setSelectedLevels([...availableLevels])
  }

  const clearAllLevels = () => {
    setSelectedLevels([])
  }

  const selectAllSubscriptions = () => {
    setSelectedSubscriptions([...availableSubscriptions])
  }

  const clearAllSubscriptions = () => {
    setSelectedSubscriptions([])
  }

  const addQuestion = (type: string, section?: string) => {
    const newQuestion: Question = {
      id: Date.now(),
      type,
      question: "",
      options: type === "multiple-choice" ? ["", "", "", ""] : [],
      correctAnswer: type === "multiple-choice" ? 0 as number | string : "" as number | string,
      explanation: "",
      passage: null,
      fileUrl: null,
      minWords: null,
      maxWords: null,
      writingType: null,
      points: 1,
      section: section || primarySectionKey || questionnaire.category || "general",
      category: questionnaire.category || "general",
    }
    setQuestions([...questions, newQuestion])
  }

  // Deduplication function - checks if a question is too similar to existing ones
  const isDuplicateQuestion = (newQuestion: Question, existingQuestions: Question[]): boolean => {
    if (!newQuestion.question || newQuestion.question.trim().length < 10) {
      return false // Empty or very short questions can't be duplicates
    }

    const newQuestionText = newQuestion.question.toLowerCase().trim()
    
    return existingQuestions.some(existing => {
      if (!existing.question || existing.question.trim().length < 10) {
        return false
      }
      
      const existingText = existing.question.toLowerCase().trim()
      
      // Exact match
      if (newQuestionText === existingText) {
        return true
      }
      
      // High similarity check (simple word overlap)
      const newWords = new Set(newQuestionText.split(/\s+/).filter(w => w.length > 3))
      const existingWords = new Set(existingText.split(/\s+/).filter(w => w.length > 3))
      
      if (newWords.size === 0 || existingWords.size === 0) {
        return false
      }
      
      const intersection = new Set([...newWords].filter(w => existingWords.has(w)))
      const union = new Set([...newWords, ...existingWords])
      
      // Jaccard similarity
      const similarity = intersection.size / union.size
      
      // Consider duplicate if > 70% similar
      return similarity > 0.7
    })
  }

  // Get questions by section
  const getQuestionsBySection = (sectionKey: string): Question[] => {
    return questions.filter(q => q.section === sectionKey)
  }

  // Deduplicate a batch of new questions against both existing ones and within the batch itself
  const deduplicateBatch = (newBatch: Question[], existing: Question[]): Question[] => {
    const unique: Question[] = []
    const seen: Set<string> = new Set()
    const normalize = (q: Question) => (q.question || "").toLowerCase().trim().replace(/\s+/g, " ")

    // Seed with existing questions to prevent duplicates
    existing.forEach(q => {
      const key = normalize(q)
      if (key.length > 5) seen.add(key)
    })

    for (const q of newBatch) {
      const key = normalize(q)
      if (key.length <= 5) {
        unique.push(q)
        continue
      }
      if (seen.has(key)) continue
      seen.add(key)
      unique.push(q)
    }
    return unique
  }

  const updateQuestion = (id: number, field: string, value: any) => {
    setQuestions(questions.map((q) => (q.id === id ? { ...q, [field]: value } : q)))
  }

  const deleteQuestion = (id: number) => {
    setQuestions(questions.filter((q) => q.id !== id))
  }

  const handleSave = async () => {
    try {
      // Validate questionnaire data
      if (!questionnaire.title.trim()) {
        toast.error("Veuillez saisir un titre pour le questionnaire")
        return
      }
      
      if (!questionnaire.description.trim()) {
        toast.error("Veuillez saisir une description pour le questionnaire")
        return
      }
      
      if (selectedLevels.length === 0) {
        toast.error("Veuillez sélectionner au moins un niveau")
        return
      }
      
      if (selectedSubscriptions.length === 0) {
        toast.error("Veuillez sélectionner au moins un abonnement")
        return
      }
      
      if (questions.length === 0) {
        toast.error("Veuillez ajouter au moins une question")
        return
      }

      // Validate questions
      for (let i = 0; i < questions.length; i++) {
        const question = questions[i]
        if (!question.question.trim()) {
          toast.error(`Veuillez saisir le texte de la question ${i + 1}`)
          return
        }
        
        if (question.type === "multiple-choice") {
          const hasValidOptions = question.options.some(opt => opt.trim())
          if (!hasValidOptions) {
            toast.error(`Veuillez saisir au moins une option pour la question ${i + 1}`)
            return
          }
          if (question.correctAnswer === undefined || question.correctAnswer === null) {
            // Assign the first option as default correct answer (AI should be trained to provide it)
            question.correctAnswer = 0
            toast.warning(`Question ${i + 1} : la première option a été sélectionnée par défaut comme bonne réponse.`)
          }
        }
        
        if (question.type === "true-false") {
          if (!question.correctAnswer || (question.correctAnswer !== "true" && question.correctAnswer !== "false")) {
            toast.error(`Veuillez sélectionner la bonne réponse (Vrai/Faux) pour la question ${i + 1}`)
            return
          }
        }
        
        // Fill-in-the-blank questions don't need correctAnswer - AI will correct them
        // No validation needed for fill-in-the-blank questions
        
      }

      // Validate required fields
      if (!questionnaire.title.trim()) {
        throw new Error('Le titre du questionnaire est requis')
      }
      if (!questionnaire.description.trim()) {
        throw new Error('La description du questionnaire est requise')
      }
      if (selectedLevels.length === 0) {
        throw new Error('Veuillez sélectionner au moins un niveau')
      }
      if (selectedSubscriptions.length === 0) {
        throw new Error('Veuillez sélectionner au moins un abonnement')
      }
      if (!questionnaire.category) {
        throw new Error('Veuillez sélectionner une catégorie')
      }
      if (questions.length === 0) {
        throw new Error('Veuillez ajouter au moins une question. Cliquez sur "Ajouter une Question" pour commencer.')
      }

      // For expression orale, validate resources only when no questions exist yet
      const expressionOraleSection = sectionConfigs.expression_orale
      const expressionOraleQuestions = getQuestionsBySection("expression_orale")
      const requiresExpressionOrale = questionnaire.category === "oral" || expressionOraleQuestions.length > 0
      if (requiresExpressionOrale && expressionOraleSection) {
        const hasQuestions = expressionOraleQuestions.length > 0
        const hasResources = !!expressionOraleSection.uploadedFile || !!expressionOraleSection.extractedContent?.trim()
        if (!hasQuestions && !hasResources) {
          throw new Error('Veuillez soit ajouter des questions pour l\'expression orale, soit uploader un PDF contenant des sujets.')
        }
      }

      // Upload test-level file if needed (for reading comprehension)
      let testFileUrl: string | undefined = undefined
      if (questionnaire.category === "reading" && uploadedFile) {
        try {
          // Upload file to Cloudinary using the general upload endpoint
          const formData = new FormData()
          formData.append('file', uploadedFile)
          formData.append('category', 'TEST')
          formData.append('title', questionnaire.title)
          
          const uploadResponse = await apiClient.post('/content/upload', formData, {
            headers: {
              'Content-Type': 'multipart/form-data'
            }
          })
          
          if (uploadResponse.success && (uploadResponse.data as any)?.url) {
            testFileUrl = (uploadResponse.data as any).url
            toast.success('Fichier uploadé avec succès!')
          }
        } catch (error) {
          console.error('Error uploading test file:', error)
          toast.error('Erreur lors de l\'upload du fichier. Le test sera créé sans fichier.')
        }
      }

      // Derive safe defaults for required fields
      const primaryLevel = (selectedLevels[0] as any) || (questionnaire.level as any) || 'B1'
      const primaryCategory = mapCategoryToBackend(questionnaire.category || 'writing')
      const primaryTier = mapSubscriptionToBackend(selectedSubscriptions[0] || "FREE")

      // Prepare test data
      let testData: any = {
        title: questionnaire.title.trim(),
        description: questionnaire.description.trim(),
        type: "PRACTICE" as const,
        level: primaryLevel, // Use first selected level as primary (fallback to B1)
        category: primaryCategory,
        requiredTier: primaryTier, // Map French to English
        duration: questionnaire.category === "oral" ? maxDuration : (parseInt(questionnaire.duration) || 30),
        questionCount: questions.length, // will be updated after questionsData is built
        difficulty: 1,
        passingScore: 60,
        tags: [primaryCategory, ...selectedLevels].filter(Boolean),
        aiPowered: false,
        hasAIFeedback: false,
        isOfficial: false,
        // Add multi-selection data
        levels: selectedLevels,
        subscriptions: selectedSubscriptions.map(mapSubscriptionToBackend), // Map all subscriptions
      disableVariants: true, // Questionnaire builder should not create multiple variants per level/subscription
        // Store fileUrl in metadata for reading comprehension
        ...(testFileUrl && { fileUrl: testFileUrl }),
        // Expression orale specific data - use section-based state
        ...(questions.some(q => q.section === "expression_orale") && {
          voiceSelection: sectionConfigs.expression_orale.uploadedFile ? voiceSelection : "random",
          maxDuration: sectionConfigs.expression_orale.uploadedFile ? maxDuration : 3,
          sujets: getQuestionsBySection("expression_orale").map(q => q.question)
        })
      }

      // Questions are already in the questions array, no need to convert sujets
      let finalQuestions = questions;

      // Prepare questions data with media URLs stored in options JSON
      const questionsData = finalQuestions.map((q, index) => {
        const questionId = (q as any).id ?? `q-${Date.now()}-${index}`
        // Validate question text
        if (!q.question || q.question.trim().length < 5) {
          throw new Error(`Question ${index + 1} doit contenir au moins 5 caractères`)
        }
        
        // For multiple-choice, options must be an array of strings
        let optionsArray: string[] = []
        if (q.type === "multiple-choice") {
          optionsArray = Array.isArray(q.options) ? q.options.map(opt => String(opt || "")) : []
          // Ensure at least 2 options (validation requires at least 2)
          if (optionsArray.length < 2) {
            optionsArray = ["Option A", "Option B", "Option C", "Option D"]
          }
          // Limit to 10 options max (validation requirement)
          optionsArray = optionsArray.slice(0, 10)
        }
        
        // Validate correctAnswer
        let correctAnswer: any = q.correctAnswer
        if (q.type === "multiple-choice") {
          // Ensure correctAnswer is a valid index
          if (typeof correctAnswer !== 'number' || correctAnswer < 0 || correctAnswer >= optionsArray.length) {
            correctAnswer = 0 // Default to first option
          }
        } else if (q.type === "true-false") {
          // Ensure correctAnswer is boolean or string
          if (correctAnswer !== true && correctAnswer !== false && correctAnswer !== "true" && correctAnswer !== "false") {
            correctAnswer = "true" // Default to true
          }
        } else if (q.type === "fill-in-the-blank") {
          // For fill-in-the-blank, AI will correct based on passage and question context
          // No correctAnswer required - AI will evaluate student answers
          // Always provide a valid string (even if empty, use placeholder)
          const rawAnswer = correctAnswer ? String(correctAnswer).trim() : ""
          // Use placeholder if no answer provided (AI will still correct based on passage)
          // Keep it short and simple for validation
          correctAnswer = rawAnswer.length > 0 ? rawAnswer.substring(0, 200) : "IA"
        } else {
          // For short-answer/essay, ensure it's a non-empty string (validation requires a value)
          const fallbackAnswer = "Réponse attendue fournie par l'enseignant"
          const rawAnswer = String(correctAnswer || "").trim()
          correctAnswer = (rawAnswer.length > 0 ? rawAnswer : fallbackAnswer).substring(0, 1000)
        }
        
        // Validate points
        const points = Math.min(Math.max(1, q.points || 1), 10)
        
        // Ensure category is valid enum value
        const category = primaryCategory
        // Ensure level is valid enum value
        const level = primaryLevel
        
        // Validate category and level are valid
        const validCategories = ['GRAMMAR', 'LISTENING', 'READING', 'VOCABULARY', 'WRITING', 'ORAL']
        const validLevels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']
        
        if (!validCategories.includes(category)) {
          throw new Error(`Catégorie invalide: ${category}. Doit être l'un de: ${validCategories.join(', ')}`)
        }
        if (!validLevels.includes(level)) {
          throw new Error(`Niveau invalide: ${level}. Doit être l'un de: ${validLevels.join(', ')}`)
        }
        
        // Build question object - only include fields that are not null/empty
        const questionObj: any = {
          id: questionId,
          questionText: q.question.trim(),
          type: q.type,
          correctAnswer: correctAnswer,
          points: points,
          order: index + 1,
          level: level,
          category: q.section ? mapCategoryToBackend(q.section === "comprehension_ecrite" ? "reading" : q.section === "comprehension_orale" ? "listening" : q.section === "expression_ecrite" ? "expression_ecrite" : "oral") : category,
        }

        // Only include options if question type requires it
        if (q.type === "multiple-choice" && optionsArray.length > 0) {
          questionObj.options = optionsArray
        }

        // Only include explanation if it's not empty (Joi schema doesn't allow null, only optional)
        const explanationText = (q.explanation || "").trim().substring(0, 1000)
        if (explanationText) {
          questionObj.explanation = explanationText
        }

        // Passage can be null/empty (schema allows it)
        const passageText = (q.passage || "").trim().substring(0, 10000)
        if (passageText) {
          questionObj.passage = passageText
        }

        // Expression écrite specific fields
        if (q.section === "expression_ecrite") {
          const minWords = q.minWords || sectionConfigs.expression_ecrite?.minWords || 150
          const maxWords = q.maxWords || sectionConfigs.expression_ecrite?.maxWords || 300
          const rawWritingType = q.writingType || sectionConfigs.expression_ecrite?.writingType || "essay"
          
          // Validate and normalize writingType to match backend schema: [essay, article, letter, email]
          const validWritingTypes = ['essay', 'article', 'letter', 'email'] as const
          let writingType: string | null = null
          
          if (rawWritingType && typeof rawWritingType === 'string') {
            const normalized = rawWritingType.toLowerCase().trim()
            // Map common variations to valid values
            if (normalized === 'essay' || normalized.includes('essai') || normalized.includes('rédaction') || normalized.includes('texte')) {
              writingType = 'essay'
            } else if (normalized === 'article' || normalized.includes('article')) {
              writingType = 'article'
            } else if (normalized === 'letter' || normalized.includes('lettre') || normalized.includes('mail') || normalized.includes('formelle') || normalized.includes('professionnel')) {
              writingType = 'letter'
            } else if (normalized === 'email' || normalized.includes('courriel') || normalized.includes('e-mail')) {
              writingType = 'email'
            } else if (validWritingTypes.includes(normalized as any)) {
              writingType = normalized
            } else {
              // Default to essay if invalid value
              console.warn(`Invalid writingType "${rawWritingType}" for question ${index + 1}, defaulting to "essay"`)
              writingType = 'essay'
            }
          } else {
            // Default to essay if no value
            writingType = 'essay'
          }
          
          // Always include writingType (required for expression_ecrite questions)
          questionObj.writingType = writingType
          
          if (minWords !== null && minWords !== undefined) {
            questionObj.minWords = minWords
          }
          if (maxWords !== null && maxWords !== undefined) {
            questionObj.maxWords = maxWords
          }
        }

        // Section metadata (can be null)
        if (q.section) {
          questionObj.section = q.section
        }

        return questionObj
      })

      // Update questionCount based on the final payload
      testData.questionCount = questionsData.length

      // Debug: Log the data being sent
      console.log('🔍 Sending test data:', {
        test: testData,
        questionsCount: questionsData.length,
        questionsWithPassages: questionsData.filter((q: any) => q.passage).length,
        sampleQuestion: questionsData[0] ? {
          id: questionsData[0].id,
          hasPassage: !!questionsData[0].passage,
          passageLength: questionsData[0].passage?.length || 0,
          passagePreview: questionsData[0].passage?.substring(0, 200) || 'NO PASSAGE'
        } : null
      })

      // Save to database using apiClient
      const response = (await apiClient.post('/tests', {
        test: testData,
        questions: questionsData
      })) as any

      if (!response.success) {
        const errorMessage = response.error?.message || response.message || 'Failed to save questionnaire'
        const errorDetails = response.error || response.data || {}
        console.error('❌ Save questionnaire error:', {
          message: errorMessage,
          details: errorDetails,
          questionsCount: questionsData.length,
          fillInBlankQuestions: questionsData.filter((q: any) => q.type === 'fill-in-the-blank').map((q: any) => ({
            id: q.id,
            hasCorrectAnswer: q.correctAnswer !== undefined && q.correctAnswer !== null,
            correctAnswerType: typeof q.correctAnswer,
            correctAnswerValue: q.correctAnswer
          }))
        })
        throw new Error(errorMessage)
      }

      const responseData = response?.data ? response.data : response
      const testId =
        responseData?.test?.id ||
        responseData?.id ||
        (response?.test?.id as string | undefined)
      
      // Store questions in question bank for AI assistant access
      if (testId && questionsData.length > 0) {
        try {
          await apiClient.post('/ai/store-questions-in-bank', {
            testId,
            testTitle: questionnaire.title,
            questions: questionsData,
            level: selectedLevels[0] || questionnaire.level || 'B1',
            category: questionnaire.category || 'GENERAL'
          })
          console.log("✅ Questions stored in question bank for AI assistant")
        } catch (bankError: any) {
          // Log error but don't fail the save operation
          console.warn("⚠️ Failed to store questions in question bank:", bankError)
        }
      }

      // Show success message with toast notification
      toast.success("✅ Questionnaire sauvegardé avec succès! Le quiz a été uploadé sur Cloudinary et est maintenant disponible dans la section Tests des étudiants.")
      console.log("Questionnaire saved:", response.data)
      
      // Reset form after successful save
      setQuestionnaire({
        title: "",
        description: "",
        level: "",
        subscription: "",
        duration: "",
        category: "",
        instructions: "",
      })
      setQuestions([])
      // Reset expression orale state
      setVoiceSelection("random")
      setMaxDuration(3)
      
    } catch (error: any) {
      console.error("Error saving questionnaire:", error)
      console.error("Full error object:", error)
      
      // Try to extract more detailed error information
      let errorMessage = error.message || 'Erreur inconnue'
      if (error.data && error.data.message) {
        errorMessage = error.data.message
      } else if (error.response && error.response.data && error.response.data.message) {
        errorMessage = error.response.data.message
      }
      
      toast.error(`Erreur lors de la sauvegarde: ${errorMessage}`)
    }
  }

  const handlePreview = () => {
    // Validate questionnaire data for preview
    if (!questionnaire.title.trim()) {
      toast.error("Veuillez saisir un titre pour le questionnaire")
      return
    }
    
    if (questions.length === 0) {
      toast.error("Veuillez ajouter au moins une question")
      return
    }

    // Open preview in new window
    const previewData = {
      questionnaire,
      questions
    }
    
    const previewWindow = window.open('', '_blank', 'width=800,height=600')
    if (previewWindow) {
      previewWindow.document.write(`
        <html>
          <head>
            <title>Aperçu du Questionnaire</title>
            <style>
              body { font-family: Arial, sans-serif; padding: 20px; background: #f5f5f5; }
              .container { max-width: 600px; margin: 0 auto; background: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
              .header { border-bottom: 2px solid #e0e0e0; padding-bottom: 15px; margin-bottom: 20px; }
              .question { margin-bottom: 20px; padding: 15px; border: 1px solid #e0e0e0; border-radius: 5px; }
              .question-title { font-weight: bold; margin-bottom: 10px; }
              .options { margin-left: 20px; }
              .option { margin: 5px 0; }
              .explanation { margin-top: 10px; font-style: italic; color: #666; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>${questionnaire.title}</h1>
                <p>${questionnaire.description}</p>
                <p><strong>Durée:</strong> ${questionnaire.duration} minutes</p>
                <p><strong>Niveau:</strong> ${questionnaire.level}</p>
                <p><strong>Catégorie:</strong> ${questionnaire.category}</p>
              </div>
              ${questions.map((q, index) => `
                <div class="question">
                  <div class="question-title">Question ${index + 1}: ${q.question}</div>
                  ${q.type === "multiple-choice" ? `
                    <div class="options">
                      ${q.options.map((opt, optIndex) => `
                        <div class="option">${String.fromCharCode(65 + optIndex)}. ${opt}</div>
                      `).join('')}
                    </div>
                  ` : ''}
                  ${q.explanation ? `<div class="explanation">Explication: ${q.explanation}</div>` : ''}
                </div>
              `).join('')}
            </div>
          </body>
        </html>
      `)
      previewWindow.document.close()
    }
  }

  const handleClearQuestions = () => {
    if (questions.length === 0) {
      toast.info("Il n'y a aucune question à supprimer.")
      return
    }

    if (!window.confirm("Êtes-vous sûr de vouloir supprimer toutes les questions générées ? Cette action est irréversible.")) {
      return
    }

    setQuestions([])
    toast.success("✅ Toutes les questions ont été supprimées.")
    logExpressionGeneration("🧹 Toutes les questions ont été réinitialisées par l'utilisateur.")
  }

  // Section-based question generation with existing questions context
  const handleGenerateQuestionsWithAI = async (sectionKey: string) => {
    try {
      const section = sectionConfigs[sectionKey]
      if (!section) {
        toast.error("Section non trouvée")
        return
      }
      if (hasCategorySelection && !activeSectionKeys.includes(sectionKey)) {
        toast.error("Cette section n'est pas disponible pour la catégorie sélectionnée")
        return
      }

      if (!questionnaire.title.trim()) {
        toast.error("Veuillez saisir un titre pour le questionnaire")
        return
      }

      if (selectedLevels.length === 0) {
        toast.error("Veuillez sélectionner au moins un niveau")
        return
      }

      // Check if section has uploaded file OR extracted content
      // For audio, we need the file (transcription happens during generation)
      // For PDF/text, we prefer extracted content but can extract on-the-fly if file exists
      if (!section.uploadedFile && !section.extractedContent?.trim()) {
        toast.error(`Veuillez d'abord uploader un fichier pour la section "${section.name}"`)
        return
      }

      if (section.questionCount === 0 || section.questionCount < 1) {
        toast.error(`Veuillez spécifier le nombre de questions pour "${section.name}" (1-30)`)
        return
      }

      if (sectionKey === "expression_ecrite") {
        await generateExpressionEcriteQuestions(sectionKey, section)
        return
      }

      setIsGeneratingQuestions(true)

      // Get existing questions for this section to avoid duplicates
      const existingQuestionsForSection = getQuestionsBySection(sectionKey)
      const existingQuestionTexts = existingQuestionsForSection
        .map(q => q.question)
        .filter(q => q && q.trim().length > 0)

      console.log(`🔄 Generating questions for section "${section.name}":`, {
        sectionKey,
        questionCount: section.questionCount,
        difficulty: section.difficulty,
        existingQuestionsCount: existingQuestionTexts.length,
        hasContent: !!section.extractedContent?.trim(),
        hasFile: !!section.uploadedFile
      })

      let response: any

      // Determine category based on section
      const categoryMap: Record<string, string> = {
        comprehension_ecrite: "reading",
        comprehension_orale: "listening",
        expression_ecrite: "expression_ecrite",
        expression_orale: "oral"
      }
      const category = categoryMap[sectionKey] || "reading"

      // Handle different file types appropriately
      if (section.uploadType === 'audio' && section.uploadedFile) {
        // For audio files, ALWAYS use generate-questions-from-file to get transcription
        // Don't use extractedContent (which would be a URL) - send the file directly
        const formData = new FormData()
        formData.append('file', section.uploadedFile)
        formData.append('lessonTitle', questionnaire.title)
        formData.append('courseTitle', questionnaire.description)
        formData.append('level', selectedLevels[0])
        formData.append('category', category)
        formData.append('questionCount', section.questionCount.toString())
        formData.append('difficulty', section.difficulty)
        formData.append('existingQuestions', JSON.stringify(existingQuestionTexts)) // ✅ Send existing questions

        response = await apiClient.post('/ai/generate-questions-from-file', formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        })

        // Store transcribed content for future use
        if (response?.success && (response.data as any)?.extractedText) {
          setSectionConfigs({
            ...sectionConfigs,
            [sectionKey]: {
              ...section,
              extractedContent: (response.data as any).extractedText
            }
          })
        }
      } else if (sectionKey === 'expression_orale' && section.extractedContent?.trim()) {
        // Special handling for Expression Orale - extract sujets from PDF and convert to questions
        try {
          const sujets = JSON.parse(section.extractedContent)
          if (Array.isArray(sujets) && sujets.length > 0) {
            // Convert sujets to questions directly
            const sujetQuestions = sujets.map((sujet: string, index: number) => ({
              id: Date.now() + index,
              type: "oral",
              question: sujet,
              options: [],
              correctAnswer: "",
              explanation: "",
              passage: null,
              points: 10,
              section: sectionKey,
              category: "oral"
            }))
            
            // Deduplicate against existing questions
            const existingQuestions = getQuestionsBySection(sectionKey)
            const uniqueQuestions = sujetQuestions.filter(q => !isDuplicateQuestion(q, existingQuestions))
            
            if (uniqueQuestions.length > 0) {
              setQuestions([...questions, ...uniqueQuestions])
              toast.success(`✅ ${uniqueQuestions.length} sujet(s) converti(s) en questions pour "${section.name}"!`)
            } else {
              toast.warning(`⚠️ Tous les sujets étaient des doublons.`)
            }
            return // Don't call AI generation for Expression Orale - sujets are the questions
          }
        } catch (error) {
          console.error("Error parsing sujets:", error)
          // Fall through to regular generation if parsing fails
        }
      } else if (section.extractedContent?.trim() && !section.extractedContent.startsWith('http')) {
        // Use already extracted content (for PDF/text files) - but not URLs
        response = await apiClient.post('/ai/generate-questions', {
          content: section.extractedContent,
          lessonTitle: questionnaire.title,
          courseTitle: questionnaire.description,
          level: selectedLevels[0],
          category: category,
          difficulty: section.difficulty,
          questionCount: section.questionCount,
          questionTypes: category === "reading"
            ? ["multiple-choice", "true-false", "short-answer"]
            : category === "expression_ecrite"
            ? ["essay"]
            : category === "listening"
            ? ["multiple-choice", "true-false"]
            : ["multiple-choice", "true-false", "short-answer"],
          existingQuestions: existingQuestionTexts, // ✅ Send existing questions context
          // Expression Écrite specific parameters
          ...(category === "expression_ecrite" && {
            minWords: section.minWords || 150,
            maxWords: section.maxWords || 300,
            writingType: section.writingType || "essay"
          })
        })
      } else if (section.uploadedFile) {
        // File exists but content not extracted yet - extract on-the-fly (for PDF/text)
        const formData = new FormData()
        formData.append('file', section.uploadedFile)
        formData.append('lessonTitle', questionnaire.title)
        formData.append('courseTitle', questionnaire.description)
        formData.append('level', selectedLevels[0])
        formData.append('category', category)
        formData.append('questionCount', section.questionCount.toString())
        formData.append('difficulty', section.difficulty)
        formData.append('existingQuestions', JSON.stringify(existingQuestionTexts)) // ✅ Send existing questions

        response = await apiClient.post('/ai/generate-questions-from-file', formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        })

        // Store extracted content for future use
        if (response?.success && (response.data as any)?.extractedText) {
          setSectionConfigs({
            ...sectionConfigs,
            [sectionKey]: {
              ...section,
              extractedContent: (response.data as any).extractedText
            }
          })
        }
      } else {
        throw new Error("Aucun contenu disponible pour générer les questions")
      }

      console.log('📥 AI Response received:', JSON.stringify(response, null, 2))

      // apiClient.post() returns response.data directly from axios, which is the ApiResponse
      // So response is { success: true, data: { questions: [...] }, message: ... }
      if (!response?.success) {
        const errorMessage = (response as any)?.error?.message || (response as any)?.message || 'Failed to generate questions'
        console.error('❌ AI Generation failed:', errorMessage, response)
        throw new Error(errorMessage)
      }

      // Parse generated questions
      // Backend returns: { success: true, data: { questions: [...] } }
      // apiClient.post() returns response.data from axios, which is the ApiResponse object
      // So response = { success: true, data: { questions: [...] } }
      // Therefore response.data.questions is the questions array
      const questionsData = (response.data as any)?.questions || []
      const generatedQuestions = Array.isArray(questionsData) ? questionsData : []
      
      console.log('📋 Generated questions count:', generatedQuestions.length)
      console.log('📋 First question sample:', generatedQuestions[0])

      if (generatedQuestions.length === 0) {
        toast.error("Aucune question n'a pu être générée. Veuillez réessayer.")
        return
      }

      // Add generated questions to the questions list with proper formatting and section tagging
      const newQuestions = generatedQuestions.map((q: any, index: number) => {
        // Ensure options is an array for multiple-choice questions
        let options = q.options || []
        if (!Array.isArray(options)) {
          // If options is not an array, try to extract from different formats
          if (typeof options === 'object' && options !== null) {
            // Check if it's an object with choices array
            options = options.choices || options.options || []
          } else {
            options = []
          }
        }
        
        // Ensure at least 4 options for multiple-choice with actual content
        if (q.type === "multiple-choice") {
          // If AI didn't provide options, create empty ones
          if (options.length === 0) {
            options = ["", "", "", ""]
          } else if (options.length < 4) {
            // Fill with empty strings if less than 4
            while (options.length < 4) {
              options.push("")
            }
          }
          // Ensure options are strings
          options = options.map((opt: any) => String(opt || ""))
        }
        
        // Determine question type based on category
        const categoryMap: Record<string, string> = {
          comprehension_ecrite: "reading",
          comprehension_orale: "listening",
          expression_ecrite: "expression_ecrite",
          expression_orale: "oral"
        }
        const category = categoryMap[sectionKey] || "reading"
        
        return {
          id: Date.now() + index,
          type: q.type || (category === "expression_ecrite" ? "essay" : "multiple-choice"),
          question: q.questionText || q.question || "",
          options: options,
          correctAnswer: q.correctAnswer !== undefined ? q.correctAnswer : (q.type === "multiple-choice" ? 0 : ""),
          explanation: q.explanation || "",
          passage: q.passage || null, // Include passage field (can be long for reading, or context for expression écrite)
          minWords: category === "expression_ecrite" ? (section.minWords || 150) : undefined,
          maxWords: category === "expression_ecrite" ? (section.maxWords || 300) : undefined,
          writingType: category === "expression_ecrite" ? (() => {
            // Normalize writingType to valid backend values: [essay, article, letter, email]
            const rawType = section.writingType || "essay"
            if (!rawType || typeof rawType !== 'string') return 'essay'
            const normalized = rawType.toLowerCase().trim()
            if (normalized === 'essay' || normalized.includes('essai') || normalized.includes('rédaction') || normalized.includes('texte')) {
              return 'essay'
            } else if (normalized === 'article' || normalized.includes('article')) {
              return 'article'
            } else if (normalized === 'letter' || normalized.includes('lettre') || normalized.includes('mail') || normalized.includes('formelle') || normalized.includes('professionnel')) {
              return 'letter'
            } else if (normalized === 'email' || normalized.includes('courriel') || normalized.includes('e-mail')) {
              return 'email'
            } else if (['essay', 'article', 'letter', 'email'].includes(normalized)) {
              return normalized
            }
            return 'essay' // Default fallback
          })() : undefined,
          points: q.points || 1,
          section: sectionKey, // ✅ Tag with section
          category: category, // ✅ Tag with category
        }
      })

      console.log('✅ Generated questions for section:', {
        sectionKey,
        sectionName: section.name,
        totalGenerated: newQuestions.length,
        sample: newQuestions[0]
      })

      // ✅ Deduplicate before adding
      const existingQuestions = getQuestionsBySection(sectionKey)
      const uniqueQuestions = newQuestions.filter(q => !isDuplicateQuestion(q, existingQuestions))
      const duplicatesCount = newQuestions.length - uniqueQuestions.length

      if (uniqueQuestions.length > 0) {
        setQuestions([...questions, ...uniqueQuestions])
        if (duplicatesCount > 0) {
          toast.success(`✅ ${uniqueQuestions.length} questions générées pour "${section.name}"! ${duplicatesCount} doublon(s) ignoré(s).`)
        } else {
          toast.success(`✅ ${uniqueQuestions.length} questions générées avec succès pour "${section.name}"!`)
        }
      } else {
        if (duplicatesCount > 0) {
          toast.warning(`⚠️ Toutes les questions générées étaient des doublons. Veuillez générer plus de questions ou modifier le contenu source.`)
        } else {
          toast.error("Aucune question valide n'a pu être générée. Veuillez réessayer avec un fichier PDF différent.")
        }
      }
    } catch (error: any) {
      console.error("❌ Error generating questions:", error)
      console.error("❌ Error details:", {
        message: error.message,
        response: error.response?.data,
        stack: error.stack
      })
      toast.error(`Erreur lors de la génération: ${error.message || 'Erreur inconnue'}`)
    } finally {
      setIsGeneratingQuestions(false)
    }
  }

  // Section-based file upload handler
  const handleSectionFileUpload = async (sectionKey: string, file: File) => {
    try {
      const section = sectionConfigs[sectionKey]
      if (!section) {
        toast.error("Section non trouvée")
        return
      }

      if (!file) {
        toast.error("Veuillez sélectionner un fichier")
        return
      }

      if (sectionKey === "expression_ecrite") {
        setExpressionExtractionPreview("")
      }

      // Validate file type based on section upload type
      const allowedTypes: Record<string, string[]> = {
        pdf: ['application/pdf'],
        audio: ['audio/mpeg', 'audio/wav', 'audio/mp3', 'audio/ogg', 'audio/m4a'],
        text: ['text/plain', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
      }

      const allowed = allowedTypes[section.uploadType] || allowedTypes.pdf
      if (!allowed.includes(file.type)) {
        toast.error(`Format de fichier non supporté pour ${section.name}. Types acceptés: ${allowed.join(', ')}`)
        return
      }

      // Validate file size (max 50MB for audio, 10MB for others)
      const maxSize = section.uploadType === 'audio' ? 50 * 1024 * 1024 : 10 * 1024 * 1024
      if (file.size > maxSize) {
        toast.error(`Le fichier est trop volumineux. Taille maximale: ${maxSize / (1024 * 1024)}MB`)
        return
      }

      // Update section with uploaded file
      setSectionConfigs({
        ...sectionConfigs,
        [sectionKey]: {
          ...section,
          uploadedFile: file
        }
      })

      // Extract content if PDF or text
      if (section.uploadType === 'pdf' || section.uploadType === 'text') {
        setIsProcessingFile(true)
        try {
          // Special handling for Expression Orale - extract sujets
          if (sectionKey === 'expression_orale') {
            const formData = new FormData()
            formData.append('file', file)
            formData.append('extractType', 'sujets')

            const sujetsResponse = await apiClient.post('/ai/extract-sujets-from-pdf', formData, {
              headers: {
                'Content-Type': 'multipart/form-data'
              }
            })

            if (sujetsResponse?.success && (sujetsResponse.data as any)?.sujets) {
              const sujets = (sujetsResponse.data as any).sujets
              // Store sujets in extractedContent as JSON string for later use
              setSectionConfigs({
                ...sectionConfigs,
                [sectionKey]: {
                  ...section,
                  uploadedFile: file,
                  extractedContent: JSON.stringify(sujets) // Store sujets as JSON
                }
              })
              toast.success(`✅ ${sujets.length} sujets extraits du PDF pour "${section.name}"!`)
            } else {
              // Fallback: try regular extraction
              const formData2 = new FormData()
              formData2.append('file', file)
              formData2.append('lessonTitle', questionnaire.title || 'Untitled')
              formData2.append('courseTitle', questionnaire.description || 'Course')
              formData2.append('level', selectedLevels[0] || 'A1')
              formData2.append('category', sectionKey)
              formData2.append('questionCount', section.questionCount.toString())
              formData2.append('difficulty', section.difficulty)

              const response = await apiClient.post('/ai/generate-questions-from-file', formData2, {
                headers: {
                  'Content-Type': 'multipart/form-data'
                }
              })

              if (response?.success && (response.data as any)?.extractedText) {
                const extractedText = (response.data as any).extractedText
                console.log(`📄 Frontend: Received extracted text - ${extractedText.length} characters`)
                console.log(`📄 Frontend: First 200 chars: ${extractedText.substring(0, 200)}...`)
                console.log(`📄 Frontend: Last 200 chars: ...${extractedText.substring(Math.max(0, extractedText.length - 200))}`)
                
                setSectionConfigs({
                  ...sectionConfigs,
                  [sectionKey]: {
                    ...section,
                    uploadedFile: file,
                    extractedContent: extractedText // Store FULL extracted text
                  }
                })
                toast.success(`✅ Fichier uploadé et contenu extrait (${extractedText.length} caractères) pour "${section.name}"!`)
              } else {
                setSectionConfigs({
                  ...sectionConfigs,
                  [sectionKey]: {
                    ...section,
                    uploadedFile: file,
                    extractedContent: "" // File uploaded but extraction failed
                  }
                })
                toast.warning(`⚠️ Fichier uploadé mais extraction du contenu échouée. Vous pouvez toujours générer des questions.`)
              }
            }
          } else {
            // Regular PDF/text extraction for other sections
            const formData = new FormData()
            formData.append('file', file)
            formData.append('lessonTitle', questionnaire.title || 'Untitled')
            formData.append('courseTitle', questionnaire.description || 'Course')
            formData.append('level', selectedLevels[0] || 'A1')
            formData.append('category', sectionKey)
            formData.append('questionCount', section.questionCount.toString())
            formData.append('difficulty', section.difficulty)

            const response = await apiClient.post('/ai/generate-questions-from-file', formData, {
              headers: {
                'Content-Type': 'multipart/form-data'
              }
            })

            if (response?.success && (response.data as any)?.extractedText) {
              const extractedText = (response.data as any).extractedText
              console.log(`📄 Frontend: Received extracted text - ${extractedText.length} characters`)
              console.log(`📄 Frontend: First 200 chars: ${extractedText.substring(0, 200)}...`)
              console.log(`📄 Frontend: Last 200 chars: ...${extractedText.substring(Math.max(0, extractedText.length - 200))}`)
              
              setSectionConfigs({
                ...sectionConfigs,
                [sectionKey]: {
                  ...section,
                  uploadedFile: file,
                  extractedContent: extractedText // Store FULL extracted text
                }
              })
              setExpressionExtractionPreview(extractedText)
              toast.success(`✅ Fichier uploadé et contenu extrait (${extractedText.length} caractères) pour "${section.name}"!`)
            } else {
              setSectionConfigs({
                ...sectionConfigs,
                [sectionKey]: {
                  ...section,
                  uploadedFile: file,
                  extractedContent: "" // File uploaded but extraction failed
                }
              })
              toast.warning(`⚠️ Fichier uploadé mais extraction du contenu échouée. Vous pouvez toujours générer des questions.`)
            }
          }
        } catch (error: any) {
          console.error("Error extracting content:", error)
          // Still store the file even if extraction fails
          setSectionConfigs({
            ...sectionConfigs,
            [sectionKey]: {
              ...section,
              uploadedFile: file,
              extractedContent: "" // File uploaded but extraction failed
            }
          })
          toast.warning(`⚠️ Fichier uploadé mais extraction échouée: ${error.message}. Vous pouvez toujours générer des questions.`)
        } finally {
          setIsProcessingFile(false)
        }
      } else if (section.uploadType === 'audio') {
        // For audio files, just store the file - transcription will happen during generation
        // Don't upload to Cloudinary or extract content here
        setSectionConfigs({
          ...sectionConfigs,
          [sectionKey]: {
            ...section,
            uploadedFile: file,
            extractedContent: "" // Don't store URL - will transcribe during generation
          }
        })
        toast.success(`✅ Fichier audio uploadé pour "${section.name}"! La transcription sera effectuée lors de la génération.`)
      } else {
        toast.success(`✅ Fichier uploadé pour "${section.name}"!`)
      }
    } catch (error: any) {
      console.error("Error uploading section file:", error)
      toast.error(`Erreur lors de l'upload: ${error.message || 'Erreur inconnue'}`)
    }
  }

  const handleFileUpload = async (file: File) => {
    try {
      if (!file) {
        toast.error("Veuillez sélectionner un fichier")
        return
      }

      // Validate file type
      const allowedTypes = ['text/plain', 'application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
      if (!allowedTypes.includes(file.type)) {
        toast.error("Format de fichier non supporté. Veuillez utiliser PDF, DOCX ou TXT")
        return
      }

      // Validate file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        toast.error("Le fichier est trop volumineux. Taille maximale: 10MB")
        return
      }

      // Create preview for text files
      if (file.type === 'text/plain') {
        const text = await file.text()
        setFilePreview(text.substring(0, 1000) + (text.length > 1000 ? '...' : ''))
      } else {
        // Display file size in appropriate units
        const formatFileSize = (bytes: number) => {
          if (bytes === 0) return '0 Bytes'
          const k = 1024
          const sizes = ['Bytes', 'KB', 'MB', 'GB']
          const i = Math.floor(Math.log(bytes) / Math.log(k))
          return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
        }
        setFilePreview(`Fichier: ${file.name} (${formatFileSize(file.size)})`)
      }

      setUploadedFile(file)
      setIsProcessingFile(true)

      // Create FormData for file upload
      const formData = new FormData()
      formData.append('file', file)
      formData.append('lessonTitle', questionnaire.title || 'Untitled')
      formData.append('courseTitle', questionnaire.description || 'Course')
      formData.append('level', selectedLevels[0] || 'A1')
      formData.append('category', questionnaire.category || 'grammar')
      formData.append('questionCount', questionCount.toString())
      formData.append('difficulty', difficultyLevel) // ✅ ADD: Send difficulty level

      // Call backend API to process file and generate questions
      console.log('📤 Uploading file for AI extraction:', file.name)
      
      const response = await apiClient.post('/ai/generate-questions-from-file', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })

      console.log('📥 File upload response received:', response)

      // apiClient.post() returns response.data directly
      if (!response?.success) {
        const errorMessage = (response as any)?.error?.message || (response as any)?.message || 'Failed to process file'
        console.error('❌ File upload failed:', errorMessage, response)
        throw new Error(errorMessage)
      }

      // Parse generated questions and store PDF content
      // apiClient.post() returns response.data directly
      // Response structure: { success: true, data: { questions: [...], extractedText: "..." } }
      // OR: { questions: [...], extractedText: "..." } if apiClient already extracted data
      let responseData: any = {}
      if ((response as any)?.data) {
        // If response has .data, use it
        responseData = (response as any).data
        // If .data also has .data (nested), use that
        if (responseData.data) {
          responseData = responseData.data
        }
      } else if ((response as any)?.questions) {
        // If response directly has questions, use response as data
        responseData = response
      }
      
      const questionsData = responseData.questions || []
      const pdfContent = responseData.extractedText || responseData.content || "" // Store extracted PDF content
      const generatedQuestions = Array.isArray(questionsData) ? questionsData : []
      
      console.log('📋 Generated questions from file:', generatedQuestions.length)
      console.log('📄 Extracted PDF content length:', pdfContent.length)
      console.log('📄 Response structure:', { 
        responseKeys: Object.keys(response || {}),
        responseDataKeys: Object.keys(responseData),
        hasExtractedText: !!responseData.extractedText,
        hasContent: !!responseData.content,
        extractedTextPreview: responseData.extractedText?.substring(0, 200) || 'NONE'
      })
      
      // Store PDF content for future AI generation
      if (pdfContent && pdfContent.trim().length > 0) {
        setExtractedPdfContent(pdfContent)
        console.log('✅ PDF content stored for AI generation')
      }

      if (generatedQuestions.length === 0) {
        toast.error("Aucune question n'a pu être générée à partir du fichier. Veuillez réessayer.")
        return
      }

      // Add generated questions to the questions list with proper formatting
      const newQuestions = generatedQuestions.map((q: any, index: number) => {
        // Ensure options is an array for multiple-choice questions
        let options = q.options || []
        if (!Array.isArray(options)) {
          // If options is not an array, try to extract from different formats
          if (typeof options === 'object' && options !== null) {
            // Check if it's an object with choices array
            options = options.choices || options.options || []
          } else {
            options = []
          }
        }
        
        // Ensure at least 4 options for multiple-choice with actual content
        if (q.type === "multiple-choice") {
          // If AI didn't provide options, create empty ones
          if (options.length === 0) {
            options = ["", "", "", ""]
          } else if (options.length < 4) {
            // Fill with empty strings if less than 4
            while (options.length < 4) {
              options.push("")
            }
          }
          // Ensure options are strings
          options = options.map((opt: any) => String(opt || ""))
        }
        
        const questionPassage = q.passage || pdfContent || null
        console.log(`📄 Question ${index + 1} passage:`, {
          hasQPassage: !!q.passage,
          qPassageLength: q.passage?.length || 0,
          hasPdfContent: !!pdfContent,
          pdfContentLength: pdfContent?.length || 0,
          finalPassage: questionPassage ? `${questionPassage.substring(0, 100)}...` : 'NULL'
        })
        
        return {
        id: Date.now() + index,
        type: q.type || "multiple-choice",
        question: q.questionText || q.question || "",
          options: options,
          correctAnswer: q.correctAnswer !== undefined ? q.correctAnswer : (q.type === "multiple-choice" ? 0 : ""),
        explanation: q.explanation || "",
        passage: questionPassage, // Use extracted PDF content as passage if question doesn't have one
        points: q.points || 1,
        }
      })

      setQuestions([...questions, ...newQuestions])
      // Keep the file visible after question generation
      // setUploadedFile(null) - REMOVED: Keep file visible
      // if (fileInputRef.current) {
      //   fileInputRef.current.value = ''
      // }
      toast.success(`✅ ${newQuestions.length} questions générées à partir du fichier!`)
    } catch (error: any) {
      console.error("Error processing file:", error)
      toast.error(`Erreur lors du traitement du fichier: ${error.message || 'Erreur inconnue'}`)
    } finally {
      setIsProcessingFile(false)
    }
  }

  const handleAudioUpload = async (file: File) => {
    try {
      if (!file) {
        toast.error("Veuillez sélectionner un fichier audio")
        return
      }

      // Validate audio file type
      const allowedTypes = ['audio/mpeg', 'audio/wav', 'audio/mp3', 'audio/ogg', 'audio/m4a']
      if (!allowedTypes.includes(file.type)) {
        toast.error("Format de fichier audio non supporté. Veuillez utiliser MP3, WAV, OGG ou M4A")
        return
      }

      // Validate file size (max 50MB for audio)
      if (file.size > 50 * 1024 * 1024) {
        toast.error("Le fichier audio est trop volumineux. Taille maximale: 50MB")
        return
      }

      // Create audio preview URL
      const previewUrl = URL.createObjectURL(file)
      setAudioPreview(previewUrl)
      setUploadedAudio(file)

      // Upload to Cloudinary
      setIsProcessingFile(true)
      const formData = new FormData()
      formData.append('file', file)
      formData.append('category', 'TEST')
      formData.append('title', questionnaire.title || 'Audio Test')
      
      const uploadResponse = await apiClient.post('/content/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
      
      if (uploadResponse.success && (uploadResponse.data as any)?.url) {
        const cloudinaryUrl = (uploadResponse.data as any).url
        setAudioUrl(cloudinaryUrl)
        toast.success('Fichier audio uploadé sur Cloudinary avec succès!')
      } else {
        toast.error('Erreur lors de l\'upload sur Cloudinary')
      }
    } catch (error: any) {
      console.error("Error uploading audio:", error)
      toast.error(`Erreur lors de l'upload audio: ${error.message || 'Erreur inconnue'}`)
    } finally {
      setIsProcessingFile(false)
    }
  }

  const handleVideoUpload = async (file: File) => {
    try {
      if (!file) {
        toast.error("Veuillez sélectionner un fichier vidéo")
        return
      }

      // Validate video file type
      const allowedTypes = ['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime']
      if (!allowedTypes.includes(file.type)) {
        toast.error("Format de fichier vidéo non supporté. Veuillez utiliser MP4, WebM, OGG ou MOV")
        return
      }

      // Validate file size (max 100MB for video)
      if (file.size > 100 * 1024 * 1024) {
        toast.error("Le fichier vidéo est trop volumineux. Taille maximale: 100MB")
        return
      }

      // Create video preview URL
      const previewUrl = URL.createObjectURL(file)
      setVideoPreview(previewUrl)
      setUploadedVideo(file)

      // Upload to Cloudinary
      setIsProcessingFile(true)
      const formData = new FormData()
      formData.append('file', file)
      formData.append('category', 'TEST')
      formData.append('title', questionnaire.title || 'Video Test')
      
      const uploadResponse = await apiClient.post('/content/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
      
      if (uploadResponse.success && (uploadResponse.data as any)?.url) {
        const cloudinaryUrl = (uploadResponse.data as any).url
        setVideoUrl(cloudinaryUrl)
        toast.success('Fichier vidéo uploadé sur Cloudinary avec succès!')
      } else {
        toast.error('Erreur lors de l\'upload sur Cloudinary')
      }
    } catch (error: any) {
      console.error("Error uploading video:", error)
      toast.error(`Erreur lors de l'upload vidéo: ${error.message || 'Erreur inconnue'}`)
    } finally {
      setIsProcessingFile(false)
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()

    const files = e.dataTransfer.files
    if (files.length > 0) {
      handleFileUpload(files[0])
    }
  }

  const handleAudioDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()

    const files = e.dataTransfer.files
    if (files.length > 0) {
      handleAudioUpload(files[0])
    }
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" onClick={() => router.back()} className="text-muted-foreground hover:text-foreground">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Retour
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Créateur de Questionnaire</h1>
              <p className="text-muted-foreground">Créez des questionnaires interactifs et personnalisés</p>
            </div>
          </div>
          <div className="flex space-x-3">
            <Button
              variant="outline"
              onClick={handleResetAll}
              className="border-destructive/40 text-destructive hover:bg-destructive/10"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Réinitialiser
            </Button>
            <Button
              variant="ghost"
              onClick={handleClearQuestions}
              className="border border-border text-red-600 hover:bg-red-50"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Réinitialiser les questions
            </Button>
            <Button variant="outline" onClick={handlePreview} className="border-border text-foreground bg-card hover:bg-muted">
              <Eye className="w-4 h-4 mr-2" />
              Aperçu
            </Button>
            <Button onClick={handleSave} className="bg-primary hover:bg-primary/90 text-primary-foreground">
              <Save className="w-4 h-4 mr-2" />
              Enregistrer
            </Button>
          </div>
        </div>

        {/* Main Content */}
        {!mounted ? (
          <div className="flex items-center justify-center p-8">
            <Loader className="h-6 w-6 animate-spin" />
          </div>
        ) : (
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6" defaultValue="settings">
            <TabsList className="bg-card border-border">
            <TabsTrigger value="settings" className="data-[state=active]:bg-muted">
              <BookOpen className="w-4 h-4 mr-2" />
              Paramètres
            </TabsTrigger>
            <TabsTrigger value="ai-generate" className="data-[state=active]:bg-muted">
              <Sparkles className="w-4 h-4 mr-2" />
              Générer avec IA
            </TabsTrigger>
            <TabsTrigger value="questions" className="data-[state=active]:bg-muted">
              <CheckCircle className="w-4 h-4 mr-2" />
              Questions ({questions.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="settings">
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-foreground">Configuration du Questionnaire</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="title" className="text-foreground">
                      Titre du questionnaire
                    </Label>
                    <Input
                      id="title"
                      value={questionnaire.title}
                      onChange={(e) => setQuestionnaire({ ...questionnaire, title: e.target.value })}
                      placeholder="Ex: Test de Grammaire Française A2"
                      className="bg-background border-input text-foreground"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="duration" className="text-foreground">
                      Durée (minutes)
                    </Label>
                    <Input
                      id="duration"
                      type="number"
                      value={questionnaire.duration}
                      onChange={(e) => setQuestionnaire({ ...questionnaire, duration: e.target.value })}
                      placeholder="30"
                      className="bg-background border-input text-foreground"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description" className="text-foreground">
                    Description
                  </Label>
                  <Textarea
                    id="description"
                    value={questionnaire.description}
                    onChange={(e) => setQuestionnaire({ ...questionnaire, description: e.target.value })}
                    placeholder="Décrivez le contenu et les objectifs de ce questionnaire..."
                    className="bg-background border-input text-foreground min-h-[100px]"
                  />
                </div>

                {questionnaire.category === "expression_ecrite" && (
                  <Card className="bg-card border-primary/20">
                    <CardHeader>
                      <CardTitle>Expression écrite – Paramètres détaillés</CardTitle>
                      <CardDescription>Configurez les QCM (grammaire/vocabulaire) et les 3 tâches de production écrite.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label className="text-foreground font-medium">Nombre de QCM (grammaire + vocabulaire)</Label>
                          <Input
                            type="number"
                            min={2}
                            max={20}
                            value={expressionEcriteMcqCount}
                            onChange={(e) => setExpressionEcriteMcqCount(Math.min(20, Math.max(2, parseInt(e.target.value) || 2)))}
                            className="bg-background border-input text-foreground"
                          />
                          <p className="text-xs text-muted-foreground">
                            Ces QCM testeront la grammaire et le vocabulaire à partir du PDF (passage inclus pour chaque question).
                          </p>
                        </div>
                        <div className="space-y-2">
                          <Label className="text-foreground font-medium">Difficulté des QCM</Label>
                          <Select value={expressionEcriteMcqDifficulty} onValueChange={(value: any) => setExpressionEcriteMcqDifficulty(value)}>
                            <SelectTrigger className="bg-background border-input text-foreground">
                              <SelectValue placeholder="Sélectionner la difficulté" />
                            </SelectTrigger>
                            <SelectContent className="bg-popover border-border">
                              <SelectItem value="easy">Facile (A2-B1)</SelectItem>
                              <SelectItem value="medium">Intermédiaire (B1-B2)</SelectItem>
                              <SelectItem value="hard">Difficile (B2-C1)</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <Label className="text-foreground font-semibold">Tâches d'expression écrite (jusqu'à 3)</Label>
                        {expressionWritingConfigs.map((task, index) => {
                          const currentType = writingTaskTypeOptions.find(option => option.value === task.type)
                          return (
                            <Card key={task.id} className="border-border">
                              <CardHeader className="flex flex-row items-start justify-between space-y-0">
                                <div>
                                  <CardTitle className="text-base text-foreground">Tâche {index + 1}</CardTitle>
                                  <CardDescription>
                                    {currentType?.label || task.label} – Niveau {task.level}
                                  </CardDescription>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <Switch
                                    id={`writing-task-${task.id}`}
                                    checked={task.enabled}
                                    onCheckedChange={(checked) => updateWritingTask(task.id, { enabled: checked })}
                                  />
                                  <Label htmlFor={`writing-task-${task.id}`} className="text-sm text-muted-foreground">
                                    Activer
                                  </Label>
                                </div>
                              </CardHeader>
                              <CardContent className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                  <div className="space-y-2">
                                    <Label className="text-foreground text-sm">Type de production</Label>
                                    <Select
                                      value={task.type}
                                      onValueChange={(value) => {
                                        const typedValue = value as WritingTaskType
                                        const optionLabel = writingTaskTypeOptions.find(option => option.value === typedValue)?.label || task.label
                                        updateWritingTask(task.id, { type: typedValue, label: optionLabel })
                                      }}
                                    >
                                      <SelectTrigger className="bg-background border-input text-foreground">
                                        <SelectValue />
                                      </SelectTrigger>
                                      <SelectContent className="bg-popover border-border">
                                        {writingTaskTypeOptions.map(option => (
                                          <SelectItem key={option.value} value={option.value}>
                                            {option.label}
                                          </SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                  </div>
                                  <div className="space-y-2">
                                    <Label className="text-foreground text-sm">Niveau cible</Label>
                                    <Select
                                      value={task.level}
                                      onValueChange={(value) => updateWritingTask(task.id, { level: value as "B1" | "B2" | "C1" })}
                                    >
                                      <SelectTrigger className="bg-background border-input text-foreground">
                                        <SelectValue />
                                      </SelectTrigger>
                                      <SelectContent className="bg-popover border-border">
                                        {writingLevelOptions.map(option => (
                                          <SelectItem key={option.value} value={option.value}>
                                            {option.label}
                                          </SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                  </div>
                                  <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-2">
                                      <Label className="text-foreground text-sm">Mots min</Label>
                                      <Input
                                        type="number"
                                        value={task.minWords}
                                        onChange={(e) => updateWritingTask(task.id, { minWords: Math.max(80, parseInt(e.target.value) || 80) })}
                                        className="bg-background border-input text-foreground"
                                      />
                                    </div>
                                    <div className="space-y-2">
                                      <Label className="text-foreground text-sm">Mots max</Label>
                                      <Input
                                        type="number"
                                        value={task.maxWords}
                                        onChange={(e) => updateWritingTask(task.id, { maxWords: Math.max(task.minWords + 20, parseInt(e.target.value) || task.maxWords) })}
                                        className="bg-background border-input text-foreground"
                                      />
                                    </div>
                                  </div>
                                </div>
                                <p className="text-xs text-muted-foreground">
                                  Ces tâches demanderont à l'IA de générer des consignes complètes (lettre, texte argumentatif, synthèse, récit) à partir du PDF importé.
                                </p>
                              </CardContent>
                            </Card>
                          )
                        })}
                      </div>
                    </CardContent>
                  </Card>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Multi-Level Selection */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className="text-foreground font-medium">Niveaux CEFR</Label>
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={selectAllLevels}
                          className="text-xs"
                        >
                          Tout sélectionner
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={clearAllLevels}
                          className="text-xs"
                        >
                          Tout désélectionner
                        </Button>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {availableLevels.map((level) => (
                        <label
                          key={level}
                          className={`flex items-center space-x-2 p-3 border rounded-lg cursor-pointer transition-all hover:bg-muted ${
                            selectedLevels.includes(level)
                              ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                              : 'border-gray-200 dark:border-gray-700'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={selectedLevels.includes(level)}
                            onChange={() => toggleLevel(level)}
                            className="h-4 w-4 text-blue-600"
                          />
                          <span className="text-sm font-medium">{level}</span>
                        </label>
                      ))}
                    </div>
                    {selectedLevels.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {selectedLevels.map((level) => (
                          <Badge key={level} variant="secondary" className="text-xs">
                            {level}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Multi-Subscription Selection */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className="text-foreground font-medium">Abonnements</Label>
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={selectAllSubscriptions}
                          className="text-xs"
                        >
                          Tout sélectionner
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={clearAllSubscriptions}
                          className="text-xs"
                        >
                          Tout désélectionner
                        </Button>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {availableSubscriptions.map((subscription) => (
                        <label
                          key={subscription}
                          className={`flex items-center space-x-2 p-3 border rounded-lg cursor-pointer transition-all hover:bg-muted ${
                            selectedSubscriptions.includes(subscription)
                              ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                              : 'border-gray-200 dark:border-gray-700'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={selectedSubscriptions.includes(subscription)}
                            onChange={() => toggleSubscription(subscription)}
                            className="h-4 w-4 text-green-600"
                          />
                          <span className="text-sm font-medium">{subscription}</span>
                        </label>
                      ))}
                    </div>
                    {selectedSubscriptions.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {selectedSubscriptions.map((subscription) => (
                          <Badge key={subscription} variant="secondary" className="text-xs">
                            {subscription}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-foreground">Catégorie</Label>
                    <Select
                      value={questionnaire.category}
                      onValueChange={(value) => setQuestionnaire({ ...questionnaire, category: value })}
                    >
                      <SelectTrigger className="bg-background border-input text-foreground">
                        <SelectValue placeholder="Sélectionner une catégorie" />
                      </SelectTrigger>
                      <SelectContent className="bg-popover border-border">
                      <SelectItem value="expression_ecrite">Expression écrite (Vocabulaire + Grammaire)</SelectItem>
                      <SelectItem value="listening">Compréhension orale</SelectItem>
                      <SelectItem value="reading">Compréhension écrite</SelectItem>
                      <SelectItem value="oral">Expression orale</SelectItem>
                    </SelectContent>
                    </Select>
                    {questionnaire.category ? (
                      <p className="text-sm text-muted-foreground">
                        Section active : {activeSectionKeys.map((key) => sectionConfigs[key]?.name || key).join(", ")}
                      </p>
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        Sélectionnez une catégorie pour débloquer la configuration spécifique (orale, écrite, etc.).
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label className="text-foreground">Niveau de difficulté</Label>
                    <Select
                      value={difficultyLevel}
                      onValueChange={setDifficultyLevel}
                    >
                      <SelectTrigger className="bg-background border-input text-foreground">
                        <SelectValue placeholder="Sélectionner la difficulté" />
                      </SelectTrigger>
                      <SelectContent className="bg-popover border-border">
                        <SelectItem value="easy">Facile</SelectItem>
                        <SelectItem value="medium">Moyen</SelectItem>
                        <SelectItem value="hard">Difficile</SelectItem>
                        <SelectItem value="expert">Expert</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="instructions" className="text-foreground">
                    Instructions pour les étudiants
                  </Label>
                  <Textarea
                    id="instructions"
                    value={questionnaire.instructions}
                    onChange={(e) => setQuestionnaire({ ...questionnaire, instructions: e.target.value })}
                    placeholder="Consignes et instructions pour réaliser ce questionnaire..."
                    className="bg-background border-input text-foreground"
                  />
                </div>

                {/* Summary Section */}
                {(selectedLevels.length > 0 || selectedSubscriptions.length > 0) && (
                  <Card className="bg-muted/50 border-border">
                    <CardHeader>
                      <CardTitle className="text-foreground text-lg">Résumé de la Configuration</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {selectedLevels.length > 0 && (
                        <div>
                          <Label className="text-foreground font-medium">Niveaux sélectionnés:</Label>
                          <div className="flex flex-wrap gap-2 mt-2">
                            {selectedLevels.map((level) => (
                              <Badge key={level} variant="secondary" className="text-sm">
                                {level}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {selectedSubscriptions.length > 0 && (
                        <div>
                          <Label className="text-foreground font-medium">Abonnements sélectionnés:</Label>
                          <div className="flex flex-wrap gap-2 mt-2">
                            {selectedSubscriptions.map((subscription) => (
                              <Badge key={subscription} variant="secondary" className="text-sm">
                                {subscription}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      <div className="text-sm text-muted-foreground">
                        <p>Ce questionnaire sera disponible pour {selectedLevels.length} niveau(s) et {selectedSubscriptions.length} abonnement(s).</p>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="questions">
            <div className="space-y-6">

              {/* Add Question Buttons */}
              <Card className="bg-card border-border">
                <CardHeader>
                  <div className="flex items-center justify-between flex-wrap gap-3">
                  <CardTitle className="text-foreground">Ajouter une Question</CardTitle>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Badge variant="outline" className="border-dashed">
                        Total: {questions.length}
                      </Badge>
                      <Badge variant="secondary">
                        QCM: {questionTypeCounts["multiple-choice"] || 0}
                      </Badge>
                      <Badge variant="secondary">
                        Complétion: {questionTypeCounts["fill-in-the-blank"] || 0}
                      </Badge>
                      <Badge variant="secondary">
                        Rédaction: {questionTypeCounts["essay"] || 0}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {hasCategorySelection ? (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {questionButtons.map((button) => (
                        <Button
                          key={button.type}
                          onClick={() => addQuestion(button.type, primarySectionKey)}
                          variant="outline"
                          className="border-border text-foreground hover:bg-muted"
                        >
                          <Plus className="w-4 h-4 mr-2" />
                          {button.label}
                        </Button>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      Sélectionnez d'abord une catégorie dans l'onglet Paramètres pour activer les boutons (ex. “Expression écrite” pour voir “Complétion de mots”).
                    </p>
                  )}
                </CardContent>
              </Card>

              {/* Questions List - Organized by Section */}
              {questions.length === 0 ? (
                <Card className="bg-card border-border">
                  <CardContent className="text-center py-12">
                    <CheckCircle className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-foreground mb-2">Aucune question ajoutée</h3>
                    <p className="text-muted-foreground mb-6">
                      Générez des questions avec l'IA dans l'onglet "Générer avec IA" ou ajoutez-les manuellement.
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <>
                  {/* Summary Card */}
                  {hasCategorySelection && (
                    <Card className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 border-blue-500/20">
                      <CardContent className="pt-6">
                        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                          <div>
                            <p className="text-sm text-muted-foreground">Total</p>
                            <p className="text-2xl font-bold text-foreground">{questions.length}</p>
                          </div>
                          {sectionKeysForQuestions.map((key) => {
                            const section = sectionConfigs[key]
                            if (!section) return null
                            const sectionQuestions = getQuestionsBySection(key)
                            if (sectionQuestions.length === 0) return null
                            return (
                              <div key={key}>
                                <p className="text-sm text-muted-foreground">{section.name}</p>
                                <p className="text-2xl font-bold text-foreground">{sectionQuestions.length}</p>
                              </div>
                            )
                          })}
                          <div>
                            <p className="text-sm text-muted-foreground">Complétion</p>
                            <p className="text-2xl font-bold text-foreground">
                              {questionTypeCounts["fill-in-the-blank"] || 0}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Rédaction</p>
                            <p className="text-2xl font-bold text-foreground">
                              {questionTypeCounts["essay"] || 0}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {/* Questions by Section */}
                  {sectionKeysForQuestions.map((sectionKey) => {
                    const section = sectionConfigs[sectionKey]
                    if (!section) return null
                    const sectionQuestions = getQuestionsBySection(sectionKey)
                    if (sectionQuestions.length === 0) return null

                    return (
                      <Card key={sectionKey} className="border-border">
                        <CardHeader>
                          <CardTitle className="flex items-center justify-between">
                            <span>{section.name}</span>
                            <Badge variant="secondary">{sectionQuestions.length} question{sectionQuestions.length !== 1 ? 's' : ''}</Badge>
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          {sectionQuestions.map((question, index) => (
                            <Card key={question.id} className="bg-card border-border">
                              <CardHeader className="flex flex-row items-center justify-between">
                                <CardTitle className="text-foreground text-lg">
                                  Question {index + 1}
                                  <Badge variant="outline" className="ml-2 border-border text-foreground">
                                    {question.type === "multiple-choice" && "QCM"}
                                    {question.type === "true-false" && "Vrai/Faux"}
                                    {question.type === "short-answer" && "Réponse Courte"}
                                    {question.type === "essay" && "Rédaction"}
                                    {question.type === "fill-in-the-blank" && "Complétion"}
                                    {question.type === "oral" && "Oral"}
                                  </Badge>
                                </CardTitle>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => deleteQuestion(question.id)}
                                  className="text-destructive hover:text-destructive-foreground hover:bg-destructive/10"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </CardHeader>
                              <CardContent className="space-y-4">
                                <div className="space-y-2">
                                  <Label className="text-foreground">Question</Label>
                                  <Textarea
                                    value={question.question}
                                    onChange={(e) => updateQuestion(question.id, "question", e.target.value)}
                                    placeholder="Tapez votre question ici..."
                                    className="bg-background border-input text-foreground"
                                  />
                                </div>

                                {question.type === "multiple-choice" && (
                                  <div className="space-y-3">
                                    <Label className="text-foreground">Options de réponse</Label>
                                    {question.options.map((option, optionIndex) => (
                                      <div key={optionIndex} className="flex items-center space-x-3">
                                        <input
                                          type="radio"
                                          name={`correct-${question.id}`}
                                          checked={question.correctAnswer === optionIndex}
                                          onChange={() => updateQuestion(question.id, "correctAnswer", optionIndex)}
                                          className="text-primary"
                                        />
                                        <Input
                                          value={option}
                                          onChange={(e) => {
                                            const newOptions = [...question.options]
                                            newOptions[optionIndex] = e.target.value
                                            updateQuestion(question.id, "options", newOptions)
                                          }}
                                          placeholder={`Option ${optionIndex + 1}`}
                                          className="bg-background border-input text-foreground flex-1"
                                        />
                                        {question.correctAnswer === optionIndex && (
                                          <Badge variant="default" className="bg-green-600 text-white">
                                            Correct
                                          </Badge>
                                        )}
                                      </div>
                                    ))}
                                    <div className="text-sm text-muted-foreground">
                                      💡 Sélectionnez la bonne réponse en cliquant sur le bouton radio
                                    </div>
                                  </div>
                                )}

                                {question.type === "true-false" && (
                                  <div className="space-y-2">
                                    <Label className="text-foreground">Réponse correcte</Label>
                                    <div className="flex space-x-4">
                                      <label className="flex items-center space-x-2 text-foreground">
                                        <input
                                          type="radio"
                                          name={`tf-${question.id}`}
                                          checked={String(question.correctAnswer) === "true"}
                                          onChange={() => updateQuestion(question.id, "correctAnswer", "true")}
                                          className="text-primary"
                                        />
                                        <span>Vrai</span>
                                        {String(question.correctAnswer) === "true" && (
                                          <Badge variant="default" className="bg-green-600 text-white ml-2">
                                            Correct
                                          </Badge>
                                        )}
                                      </label>
                                      <label className="flex items-center space-x-2 text-foreground">
                                        <input
                                          type="radio"
                                          name={`tf-${question.id}`}
                                          checked={String(question.correctAnswer) === "false"}
                                          onChange={() => updateQuestion(question.id, "correctAnswer", "false")}
                                          className="text-primary"
                                        />
                                        <span>Faux</span>
                                        {String(question.correctAnswer) === "false" && (
                                          <Badge variant="default" className="bg-green-600 text-white ml-2">
                                            Correct
                                          </Badge>
                                        )}
                                      </label>
                                    </div>
                                  </div>
                                )}

                                {(question.type === "short-answer" || question.type === "essay") && (
                                  <div className="space-y-2">
                                    <Label className="text-foreground">Réponse correcte (pour l'évaluation)</Label>
                                    <Textarea
                                      value={question.correctAnswer || ""}
                                      onChange={(e) => updateQuestion(question.id, "correctAnswer", e.target.value)}
                                      placeholder="Tapez la réponse correcte ou les mots-clés acceptés..."
                                      className="bg-background border-input text-foreground"
                                    />
                                    <div className="text-sm text-muted-foreground">
                                      💡 Pour les questions ouvertes, indiquez la réponse attendue ou les mots-clés importants
                                    </div>
                                  </div>
                                )}

                                {question.type === "fill-in-the-blank" && (
                                  <div className="space-y-2">
                                    <Label className="text-foreground">
                                      Réponse correcte (optionnel - l'IA corrige automatiquement)
                                    </Label>
                                    <Textarea
                                      value={question.correctAnswer || ""}
                                      onChange={(e) => updateQuestion(question.id, "correctAnswer", e.target.value)}
                                      placeholder="Optionnel : Tapez la réponse attendue (l'IA corrigera automatiquement basé sur le passage)..."
                                      className="bg-background border-input text-foreground"
                                    />
                                    <div className="text-sm text-muted-foreground">
                                      🤖 L'IA corrige automatiquement les questions de complétion basées sur le passage. Vous pouvez laisser ce champ vide.
                                    </div>
                                  </div>
                                )}

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  <div className="space-y-2">
                                    <Label className="text-foreground">Explication (optionnel)</Label>
                                    <Textarea
                                      value={question.explanation}
                                      onChange={(e) => updateQuestion(question.id, "explanation", e.target.value)}
                                      placeholder="Expliquez la réponse correcte..."
                                      className="bg-background border-input text-foreground"
                                    />
                                  </div>
                                  <div className="space-y-2">
                                    <Label className="text-foreground">Points</Label>
                                    <Input
                                      type="number"
                                      value={question.points}
                                      onChange={(e) => updateQuestion(question.id, "points", Number.parseInt(e.target.value) || 1)}
                                      min="1"
                                      className="bg-background border-input text-foreground"
                                    />
                                  </div>
                                </div>
                              </CardContent>
                            </Card>
                          ))}
                        </CardContent>
                      </Card>
                    )
                  })}

                  {/* Uncategorized Questions (if any) */}
                  {questions.filter(q => !q.section).length > 0 && (
                    <Card className="border-border">
                      <CardHeader>
                        <CardTitle className="flex items-center justify-between">
                          <span>Questions non catégorisées</span>
                          <Badge variant="secondary">{questions.filter(q => !q.section).length} question{questions.filter(q => !q.section).length !== 1 ? 's' : ''}</Badge>
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        {questions.filter(q => !q.section).map((question, index) => (
                          <Card key={question.id} className="bg-card border-border">
                            <CardHeader className="flex flex-row items-center justify-between">
                              <CardTitle className="text-foreground text-lg">
                                Question {index + 1}
                                <Badge variant="outline" className="ml-2 border-border text-foreground">
                                  {question.type === "multiple-choice" && "QCM"}
                                  {question.type === "true-false" && "Vrai/Faux"}
                                  {question.type === "short-answer" && "Réponse Courte"}
                                  {question.type === "essay" && "Rédaction"}
                                  {question.type === "fill-in-the-blank" && "Complétion"}
                                </Badge>
                              </CardTitle>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => deleteQuestion(question.id)}
                                className="text-destructive hover:text-destructive-foreground hover:bg-destructive/10"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </CardHeader>
                            <CardContent className="space-y-4">
                              <div className="space-y-2">
                                <Label className="text-foreground">Question</Label>
                                <Textarea
                                  value={question.question}
                                  onChange={(e) => updateQuestion(question.id, "question", e.target.value)}
                                  placeholder="Tapez votre question ici..."
                                  className="bg-background border-input text-foreground"
                                />
                              </div>
                              {question.type === "multiple-choice" && (
                                <div className="space-y-3">
                                  <Label className="text-foreground">Options de réponse</Label>
                                  {question.options.map((option, optionIndex) => (
                                    <div key={optionIndex} className="flex items-center space-x-3">
                                      <input
                                        type="radio"
                                        name={`correct-${question.id}`}
                                        checked={question.correctAnswer === optionIndex}
                                        onChange={() => updateQuestion(question.id, "correctAnswer", optionIndex)}
                                        className="text-primary"
                                      />
                                      <Input
                                        value={option}
                                        onChange={(e) => {
                                          const newOptions = [...question.options]
                                          newOptions[optionIndex] = e.target.value
                                          updateQuestion(question.id, "options", newOptions)
                                        }}
                                        placeholder={`Option ${optionIndex + 1}`}
                                        className="bg-background border-input text-foreground flex-1"
                                      />
                                      {question.correctAnswer === optionIndex && (
                                        <Badge variant="default" className="bg-green-600 text-white">
                                          Correct
                                        </Badge>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              )}
                              {(question.type === "short-answer" || question.type === "essay") && (
                                <div className="space-y-2">
                                  <Label className="text-foreground">Réponse correcte (pour l'évaluation)</Label>
                                  <Textarea
                                    value={question.correctAnswer || ""}
                                    onChange={(e) => updateQuestion(question.id, "correctAnswer", e.target.value)}
                                    placeholder="Tapez la réponse correcte ou les mots-clés acceptés..."
                                    className="bg-background border-input text-foreground"
                                  />
                                  <div className="text-sm text-muted-foreground">
                                    💡 Pour les questions ouvertes, indiquez la réponse attendue ou les mots-clés importants
                                  </div>
                                </div>
                              )}

                              {question.type === "fill-in-the-blank" && (
                                <div className="space-y-2">
                                  <Label className="text-foreground">
                                    Réponse correcte (optionnel - l'IA corrige automatiquement)
                                  </Label>
                                  <Textarea
                                    value={question.correctAnswer || ""}
                                    onChange={(e) => updateQuestion(question.id, "correctAnswer", e.target.value)}
                                    placeholder="Optionnel : Tapez la réponse attendue (l'IA corrigera automatiquement basé sur le passage)..."
                                    className="bg-background border-input text-foreground"
                                  />
                                  <div className="text-sm text-muted-foreground">
                                    🤖 L'IA corrige automatiquement les questions de complétion basées sur le passage. Vous pouvez laisser ce champ vide.
                                  </div>
                                </div>
                              )}
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                  <Label className="text-foreground">Explication (optionnel)</Label>
                                  <Textarea
                                    value={question.explanation}
                                    onChange={(e) => updateQuestion(question.id, "explanation", e.target.value)}
                                    placeholder="Expliquez la réponse correcte..."
                                    className="bg-background border-input text-foreground"
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label className="text-foreground">Points</Label>
                                  <Input
                                    type="number"
                                    value={question.points}
                                    onChange={(e) => updateQuestion(question.id, "points", Number.parseInt(e.target.value) || 1)}
                                    min="1"
                                    className="bg-background border-input text-foreground"
                                  />
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </CardContent>
                    </Card>
                  )}
                </>
              )}
            </div>
          </TabsContent>

          <TabsContent value="ai-generate">
            <div className="space-y-6">
              {/* Section-Based Generation UI */}
              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2 text-foreground">
                    <Sparkles className="w-5 h-5 text-yellow-500" />
                    <span>Générer des Questions par Section</span>
                  </CardTitle>
                  <p className="text-sm text-muted-foreground mt-2">
                    Uploadez des fichiers pour chaque section et générez les questions automatiquement. Chaque section peut avoir son propre fichier source.
                  </p>
                </CardHeader>
                <CardContent className="space-y-6">
                  {!hasCategorySelection ? (
                    <div className="text-sm text-muted-foreground">
                      Choisissez d'abord une catégorie dans l'onglet Paramètres pour configurer et générer la section correspondante.
                    </div>
                  ) : (
                    activeSectionKeys.map((sectionKey) => {
                      const section = sectionConfigs[sectionKey]
                      if (!section) return null
                      const sectionQuestions = getQuestionsBySection(sectionKey)
                      return (
                        <Card key={sectionKey} className="bg-muted/50 border-border">
                        <CardHeader>
                          <CardTitle className="text-lg flex items-center justify-between">
                            <span>{section.name}</span>
                            <Badge variant="outline">
                              {sectionQuestions.length} question{sectionQuestions.length !== 1 ? 's' : ''} générée{sectionQuestions.length !== 1 ? 's' : ''}
                            </Badge>
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          {/* Expression Écrite: Read-only Configuration Summary */}
                          {sectionKey === "expression_ecrite" ? (
                            <>
                              {/* Status Header */}
                              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                                <div className="flex items-center justify-between flex-wrap gap-2">
                                  <div className="flex items-center gap-4">
                                    <Badge variant="outline" className="bg-blue-100 dark:bg-blue-900/30 text-blue-900 dark:text-blue-100 border-blue-300 dark:border-blue-700">
                                      QCM: {expressionEcriteMcqCount} ({expressionEcriteMcqDifficulty === "easy" ? "Facile" : expressionEcriteMcqDifficulty === "medium" ? "Intermédiaire" : "Difficile"})
                                    </Badge>
                                    <Badge variant="outline" className="bg-purple-100 dark:bg-purple-900/30 text-purple-900 dark:text-purple-100 border-purple-300 dark:border-purple-700">
                                      Tâches: {expressionWritingConfigs.filter(t => t.enabled).length} active{expressionWritingConfigs.filter(t => t.enabled).length !== 1 ? 's' : ''}
                                    </Badge>
                                  </div>
                                  <p className="text-xs text-muted-foreground">
                                    Configuration depuis l'onglet <strong>Paramètres</strong>
                                  </p>
                                </div>
                              </div>

                              {/* MCQ Configuration Summary */}
                              <div className="p-4 bg-muted/50 rounded-lg border border-border">
                                <div className="flex items-center justify-between mb-3">
                                  <Label className="text-foreground font-semibold">Configuration QCM</Label>
                                  <Badge variant="secondary">{expressionEcriteMcqCount} questions</Badge>
                                </div>
                                <div className="space-y-1 text-sm">
                                  <p className="text-muted-foreground">
                                    <strong>Nombre de QCM:</strong> {expressionEcriteMcqCount} (grammaire + vocabulaire)
                                  </p>
                                  <p className="text-muted-foreground">
                                    <strong>Difficulté:</strong> {expressionEcriteMcqDifficulty === "easy" ? "Facile (A2-B1)" : expressionEcriteMcqDifficulty === "medium" ? "Intermédiaire (B1-B2)" : "Difficile (B2-C1)"}
                                  </p>
                                  <p className="text-xs text-muted-foreground mt-2">
                                    Les QCM seront générés avec un passage pour chaque question.
                                  </p>
                                </div>
                              </div>

                              {/* Writing Tasks Configuration Summary */}
                              <div className="p-4 bg-muted/50 rounded-lg border border-border">
                                <div className="flex items-center justify-between mb-3">
                                  <Label className="text-foreground font-semibold">Tâches d'expression écrite</Label>
                                  <Badge variant="secondary">
                                    {expressionWritingConfigs.filter(t => t.enabled).length} / {expressionWritingConfigs.length} activée{expressionWritingConfigs.filter(t => t.enabled).length !== 1 ? 's' : ''}
                                  </Badge>
                                </div>
                                <div className="space-y-3">
                                  {expressionWritingConfigs.map((task, index) => {
                                    const currentType = writingTaskTypeOptions.find(option => option.value === task.type)
                                    return (
                                      <div
                                        key={task.id}
                                        className={`p-3 rounded-lg border ${
                                          task.enabled
                                            ? "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800"
                                            : "bg-gray-50 dark:bg-gray-900/20 border-gray-200 dark:border-gray-800 opacity-60"
                                        }`}
                                      >
                                        <div className="flex items-start justify-between">
                                          <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-1">
                                              <strong className="text-sm text-foreground">
                                                Tâche {index + 1}: {currentType?.label || task.label}
                                              </strong>
                                              {task.enabled ? (
                                                <Badge variant="outline" className="bg-green-100 dark:bg-green-900/30 text-green-900 dark:text-green-100 border-green-300 dark:border-green-700 text-xs">
                                                  Activée
                                                </Badge>
                                              ) : (
                                                <Badge variant="outline" className="bg-gray-100 dark:bg-gray-900/30 text-gray-600 dark:text-gray-400 border-gray-300 dark:border-gray-700 text-xs">
                                                  Désactivée
                                                </Badge>
                                              )}
                                            </div>
                                            <div className="grid grid-cols-3 gap-2 text-xs text-muted-foreground mt-2">
                                              <span><strong>Niveau:</strong> {task.level}</span>
                                              <span><strong>Mots:</strong> {task.minWords}-{task.maxWords}</span>
                                              <span><strong>Type:</strong> {currentType?.label || task.label}</span>
                                            </div>
                                          </div>
                                        </div>
                                      </div>
                                    )
                                  })}
                                </div>
                                <p className="text-xs text-muted-foreground mt-3">
                                  Modifiez ces paramètres dans l'onglet <strong>Paramètres</strong>.
                                </p>
                              </div>

                              {/* Extraction Preview */}
                              {expressionExtractionPreview ? (
                                <div className="p-4 rounded-lg border border-border bg-background">
                                  <div className="flex items-center justify-between mb-2">
                                    <Label className="text-foreground font-semibold">Aperçu du texte extrait</Label>
                                    <div className="flex items-center gap-2">
                                      <span className="text-xs text-muted-foreground">{expressionExtractionPreview.length} caractères</span>
                                      <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => {
                                          const input = document.getElementById(`file-expression_ecrite`) as HTMLInputElement
                                          if (input) {
                                            input.value = ''
                                            input.click()
                                          }
                                        }}
                                        className="h-7 text-xs"
                                      >
                                        <RotateCcw className="h-3 w-3 mr-1" />
                                        Ré-uploader
                                      </Button>
                                    </div>
                                  </div>
                                  <p className="text-sm text-muted-foreground max-h-48 overflow-auto whitespace-pre-wrap">
                                    {expressionExtractionPreview}
                                  </p>
                                </div>
                              ) : (
                                <div className="p-4 rounded-lg border border-dashed border-yellow-400 bg-yellow-500/10 text-sm text-yellow-800">
                                  Uploadez un PDF dans l'onglet Paramètres pour extraire le texte source avant de lancer la génération.
                                </div>
                              )}

                              {/* Generation Logs */}
                              {expressionGenerationLogs.length > 0 && (
                                <div className="p-3 rounded-lg border border-border bg-muted/40 max-h-56 overflow-auto text-xs space-y-1 text-muted-foreground">
                                  {expressionGenerationLogs.map((log, index) => (
                                    <div key={`${log}-${index}`}>{log}</div>
                                  ))}
                                </div>
                              )}
                            </>
                          ) : (
                            /* Generic Section Configuration for other sections */
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                              <div className="space-y-2">
                                <Label className="text-foreground font-medium">Nombre de questions</Label>
                                <Input
                                  type="number"
                                  min="1"
                                  max="30"
                                  value={section.questionCount}
                                  onChange={(e) => {
                                    setSectionConfigs({
                                      ...sectionConfigs,
                                      [sectionKey]: {
                                        ...section,
                                        questionCount: parseInt(e.target.value) || 1
                                      }
                                    })
                                  }}
                                  className="bg-background border-input text-foreground"
                                />
                              </div>
                              <div className="space-y-2">
                                <Label className="text-foreground font-medium">Difficulté</Label>
                                <Select
                                  value={section.difficulty}
                                  onValueChange={(value: any) => {
                                    setSectionConfigs({
                                      ...sectionConfigs,
                                      [sectionKey]: {
                                        ...section,
                                        difficulty: value
                                      }
                                    })
                                  }}
                                >
                                  <SelectTrigger className="bg-background border-input text-foreground">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent className="bg-popover border-border">
                                    <SelectItem value="easy">Facile</SelectItem>
                                    <SelectItem value="medium">Moyen</SelectItem>
                                    <SelectItem value="hard">Difficile</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                            </div>
                          )}

                          {/* File Upload for Section */}
                          <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
                            <Upload className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
                            <Label htmlFor={`file-${sectionKey}`} className="cursor-pointer">
                              <div className="text-sm font-medium mb-1">
                                {section.uploadedFile
                                  ? section.uploadedFile.name
                                  : `Cliquez pour uploader un fichier ${section.uploadType === "pdf" ? "PDF" : section.uploadType === "audio" ? "audio" : "texte"} pour ${section.name}`}
                              </div>
                              <div className="text-xs text-muted-foreground">
                                {section.uploadType === "pdf" && "Format PDF, max 10MB"}
                                {section.uploadType === "audio" && "Format audio (MP3, WAV), max 50MB"}
                                {section.uploadType === "text" && "Texte ou document"}
                              </div>
                            </Label>
                            <input
                              id={`file-${sectionKey}`}
                              type="file"
                              accept={
                                section.uploadType === "pdf"
                                  ? ".pdf"
                                  : section.uploadType === "audio"
                                  ? "audio/*"
                                  : ".txt,.doc,.docx"
                              }
                              onChange={(e) => {
                                if (e.target.files?.[0]) {
                                  handleSectionFileUpload(sectionKey, e.target.files[0])
                                }
                              }}
                              className="hidden"
                            />
                            
                            {section.uploadedFile && (
                              <div className="mt-4 flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                                <div className="flex items-center gap-2 flex-1">
                                  <FileText className="h-4 w-4 text-green-700 dark:text-green-300" />
                                  <span className="text-sm text-green-900 dark:text-green-100 truncate">
                                    {section.uploadedFile.name}
                                  </span>
                                  {section.extractedContent && (
                                    <span className="text-xs text-green-700 dark:text-green-300">
                                      ({section.extractedContent.length} caractères)
                                    </span>
                                  )}
                                </div>
                                <div className="flex items-center gap-2">
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                      const input = document.getElementById(`file-${sectionKey}`) as HTMLInputElement
                                      if (input) {
                                        input.value = ''
                                        input.click()
                                      }
                                    }}
                                    className="h-8 text-xs"
                                  >
                                    <RotateCcw className="h-3 w-3 mr-1" />
                                    Ré-uploader
                                  </Button>
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => {
                                      setSectionConfigs({
                                        ...sectionConfigs,
                                        [sectionKey]: {
                                          ...section,
                                          uploadedFile: null,
                                          extractedContent: ""
                                        }
                                      })
                                      if (sectionKey === "expression_ecrite") {
                                        setExpressionExtractionPreview("")
                                      }
                                    }}
                                    className="text-green-600 hover:text-green-700"
                                  >
                                    <X className="w-4 h-4" />
                                  </Button>
                                </div>
                              </div>
                            )}

                            {/* Audio Player for uploaded audio files */}
                            {section.uploadedFile && section.uploadType === "audio" && (
                              <div className="mt-4">
                                <audio
                                  controls
                                  className="w-full max-w-md mx-auto"
                                  src={URL.createObjectURL(section.uploadedFile)}
                                >
                                  Votre navigateur ne supporte pas la lecture audio.
                                </audio>
                              </div>
                            )}
                          </div>

                          {/* Generate Button */}
                          <Button
                            onClick={() => handleGenerateQuestionsWithAI(sectionKey)}
                            disabled={
                              isGeneratingQuestions || 
                              (!section.uploadedFile && !section.extractedContent?.trim())
                            }
                            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white"
                          >
                            {isGeneratingQuestions ? (
                              <>
                                <Loader className="w-4 h-4 mr-2 animate-spin" />
                                Génération en cours...
                              </>
                            ) : (
                              <>
                                <Sparkles className="w-4 h-4 mr-2" />
                                {sectionKey === "expression_ecrite" ? (
                                  <>
                                    Générer {expressionEcriteMcqCount} QCM + {expressionWritingConfigs.filter(t => t.enabled).length} tâche{expressionWritingConfigs.filter(t => t.enabled).length !== 1 ? 's' : ''} pour {section.name}
                                  </>
                                ) : (
                                  <>
                                    Générer {section.questionCount} question{section.questionCount > 1 ? 's' : ''} pour {section.name}
                                  </>
                                )}
                              </>
                            )}
                          </Button>

                          {/* Existing Questions Info */}
                          {sectionQuestions.length > 0 && (
                            <div className="p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                              <p className="text-sm text-blue-900 dark:text-blue-100">
                                ✅ {sectionQuestions.length} question{sectionQuestions.length !== 1 ? 's' : ''} déjà générée{sectionQuestions.length !== 1 ? 's' : ''} pour cette section. Les nouvelles questions seront ajoutées.
                              </p>
                            </div>
                          )}
                        </CardContent>
                        </Card>
                      )
                    })
                  )}
                </CardContent>
              </Card>

            </div>
          </TabsContent>
          </Tabs>
        )}
      </div>
    </div>
  )
}
