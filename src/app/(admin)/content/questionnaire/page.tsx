
"use client";

import React from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Plus, Settings, FileSearch, Sparkles, Layout } from "lucide-react";

import { useQuestionnaireState } from "./hooks/useQuestionnaireState";
import { QuestionnaireSettings } from "./components/QuestionnaireSettings";
import { SectionConfigPanel } from "./components/SectionConfigPanel";
import { QuestionManager } from "./components/QuestionManager";
import { WritingTaskManager } from "./components/WritingTaskManager";
import { AIGenerationPanel } from "./components/AIGenerationPanel";

export default function QuestionnairePage() {
  const {
    // State
    questionnaire, setQuestionnaire,
    selectedLevels, setSelectedLevels,
    selectedSubscriptions, setSelectedSubscriptions,
    activeTab, setActiveTab,
    sectionConfigs,
    questions,
    expressionGenerationLogs,
    isGeneratingQuestions,
    isProcessingFile,
    
    // Derived
    activeSectionKeys,
    hasCategorySelection,
    
    // Settings actions
    availableLevels,
    availableSubscriptions,
    toggleLevel,
    selectAllLevels,
    clearAllLevels,
    toggleSubscription,
    selectAllSubscriptions,
    clearAllSubscriptions,
    
    // Actions
    updateSectionConfig,
    handleFileUpload,
    handleGenerateQuestions,
    updateQuestion,
    deleteQuestion,
    addQuestion,
    clearQuestions,
    handleSave,
    handlePreview,
    handleReset,
    
    // Writing Task specific
    expressionWritingConfigs,
    setExpressionWritingConfigs,
    expressionEcriteMcqCount, setExpressionEcriteMcqCount,
    expressionEcriteMcqDifficulty, setExpressionEcriteMcqDifficulty,
  } = useQuestionnaireState();

  const questionButtons = [
    { type: "multiple-choice", label: "Choix multiple" },
    { type: "true-false", label: "Vrai/Faux" },
    { type: "short-answer", label: "Réponse courte" },
    { type: "fill-in-the-blank", label: "Texte à trous" },
    { type: "reading", label: "Compréhension (Texte)" },
  ];

  return (
    <div className="min-h-screen bg-slate-50/50 p-6 md:p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1">
            <h1 className="text-4xl font-black tracking-tight text-slate-900 flex items-center gap-3">
              <Layout className="w-10 h-10 text-[hsl(var(--primary))]" />
              Créateur de Questionnaires
            </h1>
            <p className="text-slate-500 font-medium">Assistant intelligent pour la création de contenus TCF/TEF</p>
          </div>
          <div className="flex items-center gap-3">
             <Button variant="outline" className="h-11 px-6 rounded-xl border-slate-200" onClick={handleReset}>
               Réinitialiser
             </Button>
             <Button className="h-11 px-6 rounded-xl bg-[hsl(var(--primary))] hover:bg-blue-700 shadow-lg shadow-blue-200" onClick={handleSave}>
               Enregistrer le questionnaire
             </Button>
          </div>
        </div>

        {/* Main Navigation */}
        <Tabs defaultValue="settings" className="w-full">
          <div className="bg-[hsl(var(--background))] p-1.5 rounded-2xl shadow-sm border border-slate-100 inline-flex mb-8">
            <TabsList className="bg-transparent h-12 gap-1 border-none">
              <TabsTrigger value="settings" className="rounded-xl px-6 data-[state=active]:bg-slate-900 data-[state=active]:text-white">
                <Settings className="w-4 h-4 mr-2" />
                Configuration
              </TabsTrigger>
              <TabsTrigger value="content" className="rounded-xl px-6 data-[state=active]:bg-slate-900 data-[state=active]:text-white">
                <FileSearch className="w-4 h-4 mr-2" />
                Détail des Questions
              </TabsTrigger>
              <TabsTrigger value="ai-generator" className="rounded-xl px-6 data-[state=active]:bg-slate-900 data-[state=active]:text-white">
                <Sparkles className="w-4 h-4 mr-2" />
                Générateur IA
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="settings" className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <QuestionnaireSettings
              questionnaire={questionnaire}
              setQuestionnaire={setQuestionnaire}
              selectedLevels={selectedLevels}
              toggleLevel={toggleLevel}
              selectAllLevels={selectAllLevels}
              clearAllLevels={clearAllLevels}
              selectedSubscriptions={selectedSubscriptions}
              toggleSubscription={toggleSubscription}
              selectAllSubscriptions={selectAllSubscriptions}
              clearAllSubscriptions={clearAllSubscriptions}
              availableLevels={availableLevels}
              availableSubscriptions={availableSubscriptions}
            />

            {questionnaire.category === "expression_ecrite" && (
              <WritingTaskManager
                configs={expressionWritingConfigs}
                updateConfig={(id, updates) => setExpressionWritingConfigs(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c))}
                mcqCount={expressionEcriteMcqCount}
                setMcqCount={setExpressionEcriteMcqCount}
                mcqDifficulty={expressionEcriteMcqDifficulty}
                setMcqDifficulty={setExpressionEcriteMcqDifficulty}
              />
            )}
          </TabsContent>

          <TabsContent value="content" className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <QuestionManager
              questions={questions}
              updateQuestion={updateQuestion}
              deleteQuestion={deleteQuestion}
              addQuestion={addQuestion}
              questionButtons={questionButtons}
              sectionKeys={activeSectionKeys}
            />
          </TabsContent>

          <TabsContent value="ai-generator" className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-6">
                {!hasCategorySelection ? (
                  <div className="p-12 text-center bg-[hsl(var(--background))] rounded-3xl border-2 border-dashed border-slate-100">
                    <Settings className="w-12 h-12 mx-auto text-slate-200 mb-4" />
                    <p className="text-slate-500">Veuillez d'abord configurer le type de questionnaire</p>
                  </div>
                ) : (
                  activeSectionKeys.map(key => (
                    <SectionConfigPanel
                      key={key}
                      sectionKey={key}
                      config={sectionConfigs[key]}
                      updateConfig={updateSectionConfig}
                      onFileUpload={handleFileUpload}
                      onGenerate={handleGenerateQuestions}
                      isGenerating={isGeneratingQuestions}
                      isProcessingFile={isProcessingFile}
                    />
                  ))
                )}
              </div>
              
              <div className="lg:sticky lg:top-8">
                <AIGenerationPanel
                  isGenerating={isGeneratingQuestions}
                  logs={expressionGenerationLogs}
                  onClearQuestions={clearQuestions}
                  onSave={handleSave}
                  onPreview={handlePreview}
                  onReset={handleReset}
                  questionCount={questions.length}
                />
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
