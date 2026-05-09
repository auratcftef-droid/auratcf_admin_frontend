
import React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { X, CheckCircle } from "lucide-react";
import { QuestionnaireMetadata } from "../types";

interface QuestionnaireSettingsProps {
  questionnaire: QuestionnaireMetadata;
  setQuestionnaire: (q: QuestionnaireMetadata) => void;
  selectedLevels: string[];
  toggleLevel: (level: string) => void;
  selectAllLevels: () => void;
  clearAllLevels: () => void;
  selectedSubscriptions: string[];
  toggleSubscription: (sub: string) => void;
  selectAllSubscriptions: () => void;
  clearAllSubscriptions: () => void;
  availableLevels: string[];
  availableSubscriptions: string[];
}

export const QuestionnaireSettings: React.FC<QuestionnaireSettingsProps> = ({
  questionnaire,
  setQuestionnaire,
  selectedLevels,
  toggleLevel,
  selectAllLevels,
  clearAllLevels,
  selectedSubscriptions,
  toggleSubscription,
  selectAllSubscriptions,
  clearAllSubscriptions,
  availableLevels,
  availableSubscriptions,
}) => {
  const handleChange = (field: keyof QuestionnaireMetadata, value: string) => {
    setQuestionnaire({ ...questionnaire, [field]: value });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Informations Générales</CardTitle>
          <CardDescription>Définissez les détails de base de votre questionnaire.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="title">Titre du Questionnaire</Label>
              <Input
                id="title"
                placeholder="Ex: TCF Canada - Compréhension Écrite"
                value={questionnaire.title}
                onChange={(e) => handleChange("title", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="category">Catégorie Principale</Label>
              <Select
                value={questionnaire.category}
                onValueChange={(value) => handleChange("category", value)}
              >
                <SelectTrigger id="category">
                  <SelectValue placeholder="Sélectionner une catégorie" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="reading">Compréhension Écrite</SelectItem>
                  <SelectItem value="listening">Compréhension Orale</SelectItem>
                  <SelectItem value="expression_ecrite">Expression Écrite</SelectItem>
                  <SelectItem value="oral">Expression Orale</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description (Objectifs, thèmes...)</Label>
            <Textarea
              id="description"
              placeholder="Décrivez brièvement le contenu de ce test..."
              rows={3}
              value={questionnaire.description}
              onChange={(e) => handleChange("description", e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="duration">Durée estimée (minutes)</Label>
              <Input
                id="duration"
                type="number"
                placeholder="Ex: 30"
                value={questionnaire.duration}
                onChange={(e) => handleChange("duration", e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Ciblage & Accès</CardTitle>
          <CardDescription>Configurez les niveaux et abonnements autorisés.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-base">Niveaux visés (Multi-sélection)</Label>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={selectAllLevels} className="h-8 text-xs">Tout sélectionner</Button>
                <Button variant="ghost" size="sm" onClick={clearAllLevels} className="h-8 text-xs">Effacer</Button>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 p-3 border rounded-lg bg-slate-50/50">
              {availableLevels.map((level) => {
                const isSelected = selectedLevels.includes(level);
                return (
                  <Badge
                    key={level}
                    variant={isSelected ? "default" : "outline"}
                    className={`cursor-pointer px-3 py-1.5 text-sm transition-all ${
                      isSelected 
                        ? "bg-emerald-600 hover:bg-emerald-700 shadow-sm" 
                        : "bg-white hover:border-emerald-500 text-slate-600"
                    }`}
                    onClick={() => toggleLevel(level)}
                  >
                    {isSelected && <CheckCircle className="w-3 h-3 mr-1.5" />}
                    {level}
                  </Badge>
                );
              })}
            </div>
            <p className="text-xs text-slate-500">Sélectionnez tous les niveaux pour lesquels ce questionnaire est approprié.</p>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-base">Abonnements autorisés</Label>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={selectAllSubscriptions} className="h-8 text-xs">Tout sélectionner</Button>
                <Button variant="ghost" size="sm" onClick={clearAllSubscriptions} className="h-8 text-xs">Effacer</Button>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 p-3 border rounded-lg bg-slate-50/50">
              {availableSubscriptions.map((sub) => {
                const isSelected = selectedSubscriptions.includes(sub);
                return (
                  <Badge
                    key={sub}
                    variant={isSelected ? "default" : "outline"}
                    className={`cursor-pointer px-3 py-1.5 text-sm transition-all ${
                      isSelected 
                        ? "bg-blue-600 hover:bg-blue-700 shadow-sm" 
                        : "bg-white hover:border-blue-500 text-slate-600"
                    }`}
                    onClick={() => toggleSubscription(sub)}
                  >
                    {isSelected && <CheckCircle className="w-3 h-3 mr-1.5" />}
                    {sub}
                  </Badge>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>Instructions</CardTitle>
          <CardDescription>Fournissez des consignes claires pour les étudiants.</CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder="Ex: Lisez attentivement les documents et répondez aux questions..."
            rows={4}
            value={questionnaire.instructions}
            onChange={(e) => handleChange("instructions", e.target.value)}
          />
        </CardContent>
      </Card>
    </div>
  );
};
