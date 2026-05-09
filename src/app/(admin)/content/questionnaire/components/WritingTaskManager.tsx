
import React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, AlertTriangle, Settings2 } from "lucide-react";
import { ExpressionWritingTaskConfig, WritingTaskType } from "../types";

interface WritingTaskManagerProps {
  configs: ExpressionWritingTaskConfig[];
  updateConfig: (id: string, updates: Partial<ExpressionWritingTaskConfig>) => void;
  mcqCount: number;
  setMcqCount: (count: number) => void;
  mcqDifficulty: "easy" | "medium" | "hard";
  setMcqDifficulty: (diff: "easy" | "medium" | "hard") => void;
}

export const WritingTaskManager: React.FC<WritingTaskManagerProps> = ({
  configs,
  updateConfig,
  mcqCount,
  setMcqCount,
  mcqDifficulty,
  setMcqDifficulty,
}) => {
  const writingTaskTypeOptions: { value: WritingTaskType; label: string }[] = [
    { value: "letter_formelle", label: "Lettre formelle / mail professionnel" },
    { value: "mail_professionnel", label: "Mail professionnel détaillé" },
    { value: "texte_argumentatif", label: "Texte argumentatif" },
    { value: "synthese_opinion", label: "Synthèse + prise de position" },
    { value: "recit_personnel", label: "Récit / narration guidée" }
  ];

  const writingLevelOptions = ["B1", "B2", "C1"];

  return (
    <div className="space-y-6">
      {/* Grammar/Vocab MCQ Section */}
      <Card className="border-blue-100 bg-blue-50/20">
        <CardHeader className="pb-3 text-blue-900">
          <CardTitle className="text-base flex items-center gap-2">
            <Settings2 className="w-4 h-4" />
            Partie 1 : Structure de la Langue (Lexique & Grammaire)
          </CardTitle>
          <CardDescription className="text-[hsl(var(--primary))]/80">Paramètres pour les QCM et complétions de mots.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label className="text-sm font-semibold">Nombre de QCM à générer</Label>
              <Input
                type="number"
                value={mcqCount}
                onChange={(e) => setMcqCount(parseInt(e.target.value) || 0)}
                className="bg-[hsl(var(--background))]"
              />
              <p className="text-[10px] text-blue-500 font-medium">+ env. 30% de questions de complétion auto-générées</p>
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-semibold">Niveau de difficulté</Label>
              <Select value={mcqDifficulty} onValueChange={(val: any) => setMcqDifficulty(val)}>
                <SelectTrigger className="bg-[hsl(var(--background))]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="easy">Facile</SelectItem>
                  <SelectItem value="medium">Moyen</SelectItem>
                  <SelectItem value="hard">Difficile</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Writing Tasks Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <Label className="text-base font-bold text-slate-700">Partie 2 : Tâches d'Expression Écrite</Label>
          <Badge variant="outline" className="bg-[hsl(var(--background))] text-slate-500 font-medium">Auto-généré par l'IA</Badge>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {configs.map((task) => (
            <Card key={task.id} className={`transition-all border-l-4 ${task.enabled ? "border-l-indigo-500 shadow-sm" : "border-l-slate-200 opacity-60"}`}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Label className="font-bold text-lg">{task.label}</Label>
                        <Badge className="bg-indigo-100 text-indigo-700 hover:bg-indigo-100 border-none px-2 rounded-md font-bold uppercase tracking-wider text-[10px]">
                          {task.level}
                        </Badge>
                      </div>
                      <Switch 
                        checked={task.enabled} 
                        onCheckedChange={(val) => updateConfig(task.id, { enabled: val })} 
                      />
                    </div>

                    {task.enabled && (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 animate-in fade-in slide-in-from-top-2 duration-300">
                        <div className="space-y-1.5">
                          <Label className="text-[10px] font-bold uppercase text-slate-400">Type de tâche</Label>
                          <Select 
                            value={task.type} 
                            onValueChange={(val: any) => updateConfig(task.id, { type: val, label: writingTaskTypeOptions.find(opt => opt.value === val)?.label || task.label })}
                          >
                            <SelectTrigger className="h-8 text-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {writingTaskTypeOptions.map(opt => (
                                <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-1.5">
                          <Label className="text-[10px] font-bold uppercase text-slate-400">Niveau</Label>
                          <Select 
                            value={task.level} 
                            onValueChange={(val: any) => updateConfig(task.id, { level: val })}
                          >
                            <SelectTrigger className="h-8 text-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {writingLevelOptions.map(l => (
                                <SelectItem key={l} value={l}>{l}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-1.5">
                          <Label className="text-[10px] font-bold uppercase text-slate-400">Mots Min</Label>
                          <Input
                            type="number"
                            value={task.minWords}
                            onChange={(e) => updateConfig(task.id, { minWords: parseInt(e.target.value) || 0 })}
                            className="h-8 text-xs"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <Label className="text-[10px] font-bold uppercase text-slate-400">Mots Max</Label>
                          <Input
                            type="number"
                            value={task.maxWords}
                            onChange={(e) => updateConfig(task.id, { maxWords: parseInt(e.target.value) || 0 })}
                            className="h-8 text-xs"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        
        <div className="flex items-start gap-2 p-3 bg-amber-50 border border-amber-100 rounded-lg text-amber-700">
          <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
          <p className="text-xs leading-relaxed">
            <strong>Note :</strong> L'IA utilisera le contenu extrait pour construire des sujets pertinents adaptés à chaque type de tâche et niveau sélectionné.
          </p>
        </div>
      </div>
    </div>
  );
};
