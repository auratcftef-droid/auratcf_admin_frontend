
import React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sparkles, Loader2, RotateCcw, Save, Eye, History, Trash2 } from "lucide-react";

interface AIGenerationPanelProps {
  isGenerating: boolean;
  logs: string[];
  onClearQuestions: () => void;
  onSave: () => void;
  onPreview: () => void;
  onReset: () => void;
  questionCount: number;
}

export const AIGenerationPanel: React.FC<AIGenerationPanelProps> = ({
  isGenerating,
  logs,
  onClearQuestions,
  onSave,
  onPreview,
  onReset,
  questionCount,
}) => {
  return (
    <div className="space-y-6">
      <Card className="border-emerald-100 bg-emerald-50/20">
        <CardHeader className="pb-3 border-b border-emerald-100">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <CardTitle className="text-emerald-900 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-emerald-500" />
                Tableau de Bord AI
              </CardTitle>
              <CardDescription className="text-emerald-700/70">
                Suivez la génération en temps réel et validez les résultats.
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="bg-[hsl(var(--background))] text-emerald-700 border-emerald-200">
                {questionCount} Questions
              </Badge>
              {isGenerating && (
                <Badge className="bg-emerald-600 animate-pulse">
                  <Loader2 className="w-3 h-3 mr-1.5 animate-spin" />
                  Génération...
                </Badge>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-6 space-y-4">
          {/* History / Logs */}
          <div className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-700 flex items-center gap-2">
                <History className="w-3 h-3" />
                Journal d'activité IA
              </span>
              {logs.length > 0 && (
                <button className="text-[10px] text-emerald-600 hover:underline">Vider le journal</button>
              )}
            </div>
            <ScrollArea className="h-[200px] w-full rounded-xl border border-emerald-200/50 bg-[hsl(var(--background))] p-4">
              {logs.length === 0 ? (
                <div className="h-full flex items-center justify-center text-slate-400 italic text-sm">
                  En attente du début de la génération...
                </div>
              ) : (
                <div className="space-y-2.5">
                  {logs.map((log, i) => (
                    <div key={i} className="text-xs font-medium text-slate-600 border-l-2 border-emerald-200 pl-3 py-0.5">
                      {log}
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-4">
            <Button 
              className="bg-emerald-600 hover:bg-emerald-700 shadow-emerald-200/50"
              onClick={onSave}
              disabled={isGenerating || questionCount === 0}
            >
              <Save className="w-4 h-4 mr-2" />
              Publier
            </Button>
            <Button 
              variant="outline" 
              className="border-emerald-200 text-emerald-700 hover:bg-emerald-50"
              onClick={onPreview}
              disabled={isGenerating || questionCount === 0}
            >
              <Eye className="w-4 h-4 mr-2" />
              Aperçu
            </Button>
            <Button 
              variant="outline" 
              className="border-red-100 text-[hsl(var(--destructive))] hover:bg-red-50 hover:border-red-200"
              onClick={onClearQuestions}
              disabled={isGenerating || questionCount === 0}
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Tout Effacer
            </Button>
            <Button 
              variant="ghost" 
              className="text-slate-500 hover:bg-slate-100"
              onClick={onReset}
              disabled={isGenerating}
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Reset Config
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
