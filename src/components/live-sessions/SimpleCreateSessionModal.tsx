"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, X } from "lucide-react"
import { useLanguage } from "@/components/shared/providers/language-provider"

interface SimpleCreateSessionModalProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  onCreateSession: (session: any) => void
  currentManager?: any
}

export default function SimpleCreateSessionModal({ isOpen, onOpenChange, onCreateSession, currentManager }: SimpleCreateSessionModalProps) {
  const { t } = useLanguage()
  const [newSession, setNewSession] = useState({
    title: "",
    category: "expression_ecrite", // Changed from grammaire (now part of expression_ecrite)
    description: "",
    date: "",
    time: "",
    duration: 60,
    maxParticipants: 10,
    levels: [] as string[],
    subscriptions: [] as string[],
  })

  const levelTranslations = {
    "A1": { en: "A1 - Beginner", fr: "A1 - Débutant" },
    "A2": { en: "A2 - Elementary", fr: "A2 - Élémentaire" },
    "B1": { en: "B1 - Intermediate", fr: "B1 - Intermédiaire" },
    "B2": { en: "B2 - Upper Intermediate", fr: "B2 - Intermédiaire Supérieur" },
    "C1": { en: "C1 - Advanced", fr: "C1 - Avancé" },
    "C2": { en: "C2 - Proficient", fr: "C2 - Compétent" }
  }

  const subscriptionTranslations = {
    "FREE": { en: "FREE", fr: "GRATUIT" },
    "ESSENTIAL": { en: "ESSENTIAL", fr: "ESSENTIEL" },
    "PREMIUM": { en: "PREMIUM", fr: "PREMIUM" },
    "PRO": { en: "PRO", fr: "PRO" }
  }

  const allLevels = Object.keys(levelTranslations)
  const allSubscriptions = Object.keys(subscriptionTranslations)
  const availableLevels = allLevels
  const availableSubscriptions = allSubscriptions

  const categories = [
    // Note: grammaire and vocabulaire removed (part of expression_ecrite)
    { value: "comprehension_ecrite", fr: "Compréhension écrite", en: "Reading" },
    { value: "comprehension_orale", fr: "Compréhension orale", en: "Listening" },
    { value: "expression_ecrite", fr: "Expression écrite (Grammaire & Vocabulaire)", en: "Writing (Grammar & Vocabulary)" },
    { value: "expression_orale", fr: "Expression orale", en: "Speaking" },
    { value: "methodologie_tcf", fr: "Méthodologie TCF", en: "TCF Method" }
  ]

  const toggleLevel = (level: string) => {
    setNewSession(prev => ({
      ...prev,
      levels: prev.levels.includes(level) 
        ? prev.levels.filter(l => l !== level)
        : [...prev.levels, level]
    }))
  }

  const toggleSubscription = (subscription: string) => {
    setNewSession(prev => ({
      ...prev,
      subscriptions: prev.subscriptions.includes(subscription)
        ? prev.subscriptions.filter(s => s !== subscription)
        : [...prev.subscriptions, subscription]
    }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newSession.title || !newSession.date || !newSession.time) {
      alert(t("Veuillez remplir tous les champs obligatoires", "Please fill in all required fields"))
      return
    }

    // Validate description length (backend requires min 10 chars)
    if (!newSession.description || newSession.description.length < 10) {
      alert(t("La description doit contenir au moins 10 caractères", "Description must be at least 10 characters"))
      return
    }

    // Combine date and time into a single Date object
    const dateTimeString = `${newSession.date}T${newSession.time}`
    const sessionDate = new Date(dateTimeString)

    // Validate date is in the future
    if (sessionDate <= new Date()) {
      alert(t("La date de la session doit être dans le futur", "Session date must be in the future"))
      return
    }

    // Map French lowercase categories to English uppercase for backend
    // Note: grammaire and vocabulaire removed (part of expression_ecrite/WRITING)
    const categoryMapping: Record<string, string> = {
      "comprehension_ecrite": "READING",
      "comprehension_orale": "LISTENING",
      "expression_ecrite": "WRITING",
      "expression_orale": "ORAL",
      "methodologie_tcf": "TCF_TEF"
    }
    const backendCategory = categoryMapping[newSession.category] || "WRITING"

    // Format data according to backend schema
    const formattedSessionData = {
      title: newSession.title,
      description: newSession.description,
      instructor: currentManager?.firstName && currentManager?.lastName 
        ? `${currentManager.firstName} ${currentManager.lastName}`
        : currentManager?.email || "Manager",
      date: sessionDate.toISOString(),
      duration: newSession.duration,
      maxParticipants: newSession.maxParticipants,
      requiredTier: newSession.subscriptions[0] || "FREE",
      level: newSession.levels[0] || "A1",
      category: backendCategory,
      tags: [backendCategory],
      price: 0,
      currency: "CFA",
      notifyFollowers: true
    }

    onCreateSession(formattedSessionData)
    onOpenChange(false)
    // Reset form
    setNewSession({
      title: "",
      category: "expression_ecrite", // Changed from grammaire (now part of expression_ecrite)
      description: "",
      date: "",
      time: "",
      duration: 60,
      maxParticipants: 10,
      levels: [],
      subscriptions: [],
    })
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto [scrollbar-gutter:stable] bg-white dark:bg-gray-900">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">
            {t("Créer une nouvelle session", "Create New Session")}
          </DialogTitle>
          <DialogDescription>
            {t("Créez une session en direct pour vos étudiants", "Create a live session for your students")}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                {t("Titre de la session *", "Session Title *")}
              </label>
              <Input
                value={newSession.title}
                onChange={(e) => setNewSession(prev => ({ ...prev, title: e.target.value }))}
                placeholder={t("Entrez le titre de la session", "Enter session title")}
                className="w-full"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                {t("Catégorie", "Category")}
              </label>
              <Select
                value={newSession.category}
                onValueChange={(value) => setNewSession(prev => ({ ...prev, category: value }))}
              >
                <SelectTrigger className="w-full bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600">
                  <SelectValue placeholder={t("Choisir une catégorie", "Choose a category")} />
                </SelectTrigger>
                <SelectContent className="bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600">
                  {categories.map((cat) => (
                    <SelectItem key={cat.value} value={cat.value}>
                      {t(cat.fr, cat.en)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                {t("Description", "Description")}
              </label>
              <Textarea
                value={newSession.description}
                onChange={(e) => setNewSession(prev => ({ ...prev, description: e.target.value }))}
                placeholder={t("Décrivez le contenu de la session", "Describe the session content")}
                className="w-full"
                rows={3}
              />
            </div>
          </div>

          {/* Schedule */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                {t("Date *", "Date *")}
              </label>
              <Input
                type="date"
                value={newSession.date}
                onChange={(e) => setNewSession(prev => ({ ...prev, date: e.target.value }))}
                className="w-full"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">
                {t("Heure *", "Time *")}
              </label>
              <Input
                type="time"
                value={newSession.time}
                onChange={(e) => setNewSession(prev => ({ ...prev, time: e.target.value }))}
                className="w-full"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                {t("Durée (minutes)", "Duration (minutes)")}
              </label>
              <Input
                type="number"
                min="15"
                max="240"
                value={newSession.duration}
                onChange={(e) => setNewSession(prev => ({ ...prev, duration: parseInt(e.target.value) || 60 }))}
                className="w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">
                {t("Participants max", "Max Participants")}
              </label>
              <Input
                type="number"
                min="1"
                max="100"
                value={newSession.maxParticipants}
                onChange={(e) => setNewSession(prev => ({ ...prev, maxParticipants: parseInt(e.target.value) || 10 }))}
                className="w-full"
              />
            </div>
          </div>

          {/* Levels */}
          <div>
            <label className="block text-sm font-medium mb-2">
              {t("Niveaux", "Levels")}
            </label>
            <div className="grid grid-cols-4 gap-2">
              {availableLevels.map(level => (
                <button
                  key={level}
                  type="button"
                  onClick={() => toggleLevel(level)}
                  className={`p-2 text-xs rounded-md border ${
                    newSession.levels.includes(level)
                      ? "bg-blue-600 border-blue-500 text-white"
                      : "bg-gray-100 border-gray-300 text-gray-700 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-300"
                  }`}
                >
                  {t(levelTranslations[level as keyof typeof levelTranslations].fr, levelTranslations[level as keyof typeof levelTranslations].en)}
                </button>
              ))}
            </div>
            {newSession.levels.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {newSession.levels.map(level => (
                  <Badge key={level} variant="secondary" className="text-xs">
                    {level}
                    <button
                      type="button"
                      onClick={() => toggleLevel(level)}
                      className="ml-1"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Subscriptions */}
          <div>
            <label className="block text-sm font-medium mb-2">
              {t("Abonnements autorisés", "Allowed Subscriptions")}
            </label>
            <div className="grid grid-cols-2 gap-2">
              {availableSubscriptions.map(subscription => (
                <button
                  key={subscription}
                  type="button"
                  onClick={() => toggleSubscription(subscription)}
                  className={`p-2 text-sm rounded-md border ${
                    newSession.subscriptions.includes(subscription)
                      ? "bg-green-600 border-green-500 text-white"
                      : "bg-gray-100 border-gray-300 text-gray-700 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-300"
                  }`}
                >
                  {t(subscriptionTranslations[subscription as keyof typeof subscriptionTranslations].fr, subscriptionTranslations[subscription as keyof typeof subscriptionTranslations].en)}
                </button>
              ))}
            </div>
            {newSession.subscriptions.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {newSession.subscriptions.map(subscription => (
                  <Badge key={subscription} variant="secondary" className="text-xs">
                    {subscription}
                    <button
                      type="button"
                      onClick={() => toggleSubscription(subscription)}
                      className="ml-1"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              {t("Annuler", "Cancel")}
            </Button>
            <Button
              type="submit"
              className="bg-blue-600"
            >
              <Plus className="w-4 h-4 mr-2" />
              {t("Créer la session", "Create Session")}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
