import { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { apiClient } from "@/lib/api-client";
import { 
  Question, 
  SectionConfig, 
  ExpressionWritingTaskConfig, 
  QuestionnaireMetadata,
  WritingTaskType 
} from "../types";

const LOCAL_STORAGE_KEY = "questionnaireCreatorState_v1";

const createDefaultQuestionnaire = (): QuestionnaireMetadata => ({
  title: "",
  description: "",
  level: "",
  subscription: "Gratuit",
  duration: "",
  category: "",
  instructions: "",
});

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
});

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
];

const createDefaultExpressionWritingConfigs = (): ExpressionWritingTaskConfig[] => 
  defaultWritingTasks.map(task => ({ ...task }));

export const useQuestionnaireState = () => {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);
  const [activeTab, setActiveTab] = useState("settings");

  // Main Questionnaire State
  const [questionnaire, setQuestionnaire] = useState<QuestionnaireMetadata>(createDefaultQuestionnaire);
  const [selectedLevels, setSelectedLevels] = useState<string[]>([]);
  const [selectedSubscriptions, setSelectedSubscriptions] = useState<string[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);

  // UI/Global Processing State
  const [isGeneratingQuestions, setIsGeneratingQuestions] = useState(false);
  const [isProcessingFile, setIsProcessingFile] = useState(false);

  // General Generation Settings (Legacy/General)
  const [questionCount, setQuestionCount] = useState(0);
  const [difficultyLevel, setDifficultyLevel] = useState("medium");
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [extractedPdfContent, setExtractedPdfContent] = useState<string>("");

  // Section configs
  const [sectionConfigs, setSectionConfigs] = useState<Record<string, SectionConfig>>(createDefaultSectionConfigs);

  // Expression Écrite specific
  const [expressionEcriteMcqCount, setExpressionEcriteMcqCount] = useState<number>(8);
  const [expressionEcriteMcqDifficulty, setExpressionEcriteMcqDifficulty] = useState<"easy" | "medium" | "hard">("medium");
  const [expressionWritingConfigs, setExpressionWritingConfigs] = useState<ExpressionWritingTaskConfig[]>(createDefaultExpressionWritingConfigs);
  const [expressionExtractionPreview, setExpressionExtractionPreview] = useState<string>("");
  const [expressionGenerationLogs, setExpressionGenerationLogs] = useState<string[]>([]);

  // Expression Orale specific
  const [voiceSelection, setVoiceSelection] = useState<"random" | "male" | "female">("random");
  const [maxDuration, setMaxDuration] = useState(3);

  // Refs for file inputs
  const fileInputRef = useRef<HTMLInputElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  // Mount effect
  useEffect(() => {
    setMounted(true);
  }, []);

  // Hydration effect (Load from Local Storage)
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const savedState = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (!savedState) {
        setIsHydrated(true);
        return;
      }
      const parsed = JSON.parse(savedState);
      
      if (parsed.questionnaire) setQuestionnaire({ ...createDefaultQuestionnaire(), ...parsed.questionnaire });
      if (Array.isArray(parsed.selectedLevels)) setSelectedLevels(parsed.selectedLevels);
      if (Array.isArray(parsed.selectedSubscriptions)) setSelectedSubscriptions(parsed.selectedSubscriptions);
      if (typeof parsed.questionCount === "number") setQuestionCount(parsed.questionCount);
      if (typeof parsed.difficultyLevel === "string") setDifficultyLevel(parsed.difficultyLevel);
      if (Array.isArray(parsed.questions)) setQuestions(parsed.questions);
      
      if (parsed.sectionConfigs) {
        const merged = createDefaultSectionConfigs();
        Object.entries(parsed.sectionConfigs as Record<string, SectionConfig>).forEach(([key, value]) => {
          if (merged[key]) {
            merged[key] = { ...merged[key], ...value, uploadedFile: null };
          }
        });
        setSectionConfigs(merged);
        const extracted = merged.expression_ecrite?.extractedContent;
        if (typeof extracted === "string") setExpressionExtractionPreview(extracted);
      }

      if (Array.isArray(parsed.expressionWritingConfigs)) {
        const map = new Map<string, ExpressionWritingTaskConfig>(
          parsed.expressionWritingConfigs.map((task: ExpressionWritingTaskConfig) => [task.id, task])
        );
        setExpressionWritingConfigs(createDefaultExpressionWritingConfigs().map(task => ({
          ...task,
          ...(map.get(task.id) || {})
        })));
      }

      if (typeof parsed.expressionEcriteMcqCount === "number") setExpressionEcriteMcqCount(parsed.expressionEcriteMcqCount);
      if (typeof parsed.expressionEcriteMcqDifficulty === "string") setExpressionEcriteMcqDifficulty(parsed.expressionEcriteMcqDifficulty);

    } catch (error) {
      console.error("Failed to load questionnaire state:", error);
      localStorage.removeItem(LOCAL_STORAGE_KEY);
    } finally {
      setIsHydrated(true);
    }
  }, []);

  // Persistence effect (Save to Local Storage)
  useEffect(() => {
    if (typeof window === "undefined" || !isHydrated) return;
    
    // De-serialize configs for storage (remove non-serializable files)
    const serializedSectionConfigs = Object.fromEntries(
      Object.entries(sectionConfigs).map(([key, config]) => [
        key,
        { ...config, uploadedFile: null }
      ])
    );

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
    };

    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(payload));
    } catch (error) {
      console.error("Failed to persist questionnaire state:", error);
    }
  }, [
    questionnaire, selectedLevels, selectedSubscriptions, questionCount, 
    difficultyLevel, sectionConfigs, expressionEcriteMcqCount, 
    expressionEcriteMcqDifficulty, expressionWritingConfigs, questions, isHydrated
  ]);

  // Helper methodologies (Centralized)
  const logExpressionGeneration = useCallback((message: string) => {
    setExpressionGenerationLogs(prev => [`[${new Date().toLocaleTimeString()}] ${message}`, ...prev].slice(0, 50));
  }, []);

  const resetForm = useCallback(() => {
    setQuestionnaire(createDefaultQuestionnaire());
    setQuestions([]);
    setVoiceSelection("random");
    setMaxDuration(3);
    setExpressionGenerationLogs([]);
    setSelectedLevels([]);
    setSelectedSubscriptions([]);
  }, []);

  // Level/Subscription helpers
  const availableLevels = ["A1", "A2", "B1", "B2", "C1", "C2"];
  const availableSubscriptions = ["Gratuit", "Essentiel", "Premium", "Pro"];

  const toggleLevel = useCallback((level: string) => {
    setSelectedLevels(prev => 
      prev.includes(level) ? prev.filter(l => l !== level) : [...prev, level]
    );
  }, []);

  const selectAllLevels = useCallback(() => setSelectedLevels(availableLevels), [availableLevels]);
  const clearAllLevels = useCallback(() => setSelectedLevels([]), []);

  const toggleSubscription = useCallback((sub: string) => {
    setSelectedSubscriptions(prev => 
      prev.includes(sub) ? prev.filter(s => s !== sub) : [...prev, sub]
    );
  }, []);

  const selectAllSubscriptions = useCallback(() => setSelectedSubscriptions(availableSubscriptions), [availableSubscriptions]);
  const clearAllSubscriptions = useCallback(() => setSelectedSubscriptions([]), []);

  // Section config helpers
  const updateSectionConfig = useCallback((key: string, updates: Partial<SectionConfig>) => {
    setSectionConfigs(prev => ({
      ...prev,
      [key]: { ...prev[key], ...updates }
    }));
  }, []);

  const handleFileUpload = useCallback(async (sectionKey: string, file: File) => {
    setIsProcessingFile(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("section", sectionKey);

      const response = await apiClient.post<any>("/ai/extract-content", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      if (response.success && response.data) {
        updateSectionConfig(sectionKey, { 
          uploadedFile: file, 
          extractedContent: response.data.content || response.data.text || ""
        });
        toast.success(`Fichier extrait avec succès pour ${sectionKey}`);
      } else {
        toast.error("Erreur lors de l'extraction du contenu");
      }
    } catch (error) {
      console.error("File upload error:", error);
      toast.error("Échec de l'upload");
    } finally {
      setIsProcessingFile(false);
    }
  }, [updateSectionConfig]);

  const handleGenerateQuestions = useCallback(async (sectionKey: string) => {
    const config = sectionConfigs[sectionKey];
    if (!config.extractedContent) {
      toast.error("Veuillez d'abord uploader un document");
      return;
    }

    setIsGeneratingQuestions(true);
    try {
      const response = await apiClient.post("/ai/generate-questions", {
        content: config.extractedContent,
        section: sectionKey,
        count: config.questionCount,
        difficulty: config.difficulty,
        writingType: config.writingType,
        minWords: config.minWords,
        maxWords: config.maxWords
      });

      if (response.success && Array.isArray(response.data)) {
        const newQuestions: Question[] = response.data.map((q: any) => ({
          ...q,
          id: crypto.randomUUID(),
          category: sectionKey.toUpperCase() as any
        }));
        
        setQuestions(prev => [...prev, ...newQuestions]);
        toast.success(`${newQuestions.length} questions générées`);
      } else {
        toast.error("Erreur lors de la génération des questions");
      }
    } catch (error) {
      console.error("Generation error:", error);
      toast.error("Échec de la génération");
    } finally {
      setIsGeneratingQuestions(false);
    }
  }, [sectionConfigs]);

  const addQuestion = useCallback((type: string, section?: string) => {
    const newQuestion: Question = {
      id: crypto.randomUUID(),
      type: type,
      section: section || "Général",
      category: "GRAMMAR",
      question: "",
      options: type === "multiple-choice" ? ["", "", "", ""] : [],
      correctAnswer: type === "true-false" ? "true" : 0,
      explanation: "",
      points: 1,
      level: "B1"
    };
    setQuestions(prev => [...prev, newQuestion]);
  }, []);

  const updateQuestion = useCallback((id: string, field: string, value: any) => {
    setQuestions(prev => prev.map(q => q.id === id ? { ...q, [field]: value } : q));
  }, []);

  const deleteQuestion = useCallback((id: string) => {
    setQuestions(prev => prev.filter(q => q.id !== id));
  }, []);

  const clearQuestions = useCallback(() => {
    setQuestions([]);
  }, []);

  const handleSave = useCallback(async () => {
    if (!questionnaire.title || selectedLevels.length === 0) {
      toast.error("Titre et niveaux requis");
      return;
    }

    try {
      const payload = {
        ...questionnaire,
        levels: selectedLevels,
        subscriptions: selectedSubscriptions,
        questions
      };

      const response = await apiClient.post("/admin/questionnaires", payload);
      if (response.success) {
        toast.success("Questionnaire sauvegardé");
        router.push("/content/questionnaire");
      } else {
        toast.error("Échec de la sauvegarde");
      }
    } catch (error) {
      console.error("Save error:", error);
      toast.error("Erreur serveur lors de la sauvegarde");
    }
  }, [questionnaire, selectedLevels, selectedSubscriptions, questions, router]);

  const handlePreview = useCallback(() => {
    toast.info("Prévisualisation bientôt disponible");
  }, []);

  const handleReset = useCallback(() => {
    if (confirm("Réinitialiser tout le formulaire ?")) {
      resetForm();
    }
  }, [resetForm]);

  // Derived state
  const hasCategorySelection = !!questionnaire.category;

  return {
    // State
    mounted,
    isHydrated,
    activeTab,
    questionnaire,
    selectedLevels,
    selectedSubscriptions,
    questions,
    isGeneratingQuestions,
    isProcessingFile,
    questionCount,
    difficultyLevel,
    uploadedFile,
    filePreview,
    extractedPdfContent,
    sectionConfigs,
    expressionEcriteMcqCount,
    expressionEcriteMcqDifficulty,
    expressionWritingConfigs,
    expressionExtractionPreview,
    expressionGenerationLogs,
    voiceSelection,
    maxDuration,
    hasCategorySelection,
    activeSectionKeys: Object.keys(sectionConfigs),

    // Refs
    fileInputRef,
    audioInputRef,
    videoInputRef,

    // Actions
    setActiveTab,
    setQuestionnaire,
    setSelectedLevels,
    setSelectedSubscriptions,
    setQuestions,
    setIsGeneratingQuestions,
    setIsProcessingFile,
    setQuestionCount,
    setDifficultyLevel,
    setUploadedFile,
    setFilePreview,
    setExtractedPdfContent,
    updateSectionConfig,
    handleFileUpload,
    handleGenerateQuestions,
    addQuestion,
    updateQuestion,
    deleteQuestion,
    clearQuestions,
    handleSave,
    handlePreview,
    handleReset,
    setExpressionEcriteMcqCount,
    setExpressionEcriteMcqDifficulty,
    setExpressionWritingConfigs,
    setExpressionExtractionPreview,
    setVoiceSelection,
    setMaxDuration,
    logExpressionGeneration,
    resetForm,
    availableLevels,
    availableSubscriptions,
    toggleLevel,
    selectAllLevels,
    clearAllLevels,
    toggleSubscription,
    selectAllSubscriptions,
    clearAllSubscriptions
  };
};
