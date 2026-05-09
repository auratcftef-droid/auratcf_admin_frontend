
import React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Upload, X, FileText, CheckCircle } from "lucide-react";
import { SectionConfig } from "../types";

interface SectionConfigPanelProps {
  sectionKey: string;
  config: SectionConfig;
  updateConfig: (key: string, updates: Partial<SectionConfig>) => void;
  onFileUpload: (key: string, file: File) => void;
  onGenerate: (key: string) => void;
  isGenerating: boolean;
  isProcessingFile: boolean;
}

export const SectionConfigPanel: React.FC<SectionConfigPanelProps> = ({
  sectionKey,
  config,
  updateConfig,
  onFileUpload,
  onGenerate,
  isGenerating,
  isProcessingFile,
}) => {
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileUpload(sectionKey, file);
    }
  };

  return (
    <Card className={`overflow-hidden transition-all border-l-4 ${
      config.uploadedFile || config.extractedContent ? "border-l-emerald-500" : "border-l-slate-200"
    }`}>
      <CardHeader className="bg-slate-50/50 pb-4">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">{config.name}</CardTitle>
            <CardDescription>Source de contenu et paramètres de l'IA</CardDescription>
          </div>
          {config.extractedContent && (
            <div className="flex items-center gap-1.5 px-2 py-1 bg-emerald-100 text-emerald-700 rounded-md text-xs font-medium">
              <CheckCircle className="w-3 h-3" />
              Contenu prêt
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="pt-6 space-y-6">
        {/* Source Selection & Upload */}
        <div className="space-y-3">
          <Label className="text-sm font-semibold flex items-center gap-2">
            <Upload className="w-4 h-4 text-slate-500" />
            Source du contenu
          </Label>
          <div className="grid grid-cols-1 gap-4">
            <div 
              className={`flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-xl transition-all cursor-pointer ${
                config.uploadedFile 
                  ? "border-emerald-200 bg-emerald-50/30" 
                  : "border-slate-200 hover:border-blue-300 hover:bg-slate-50"
              }`}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                type="file"
                className="hidden"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept={config.uploadType === 'audio' ? "audio/*" : ".pdf,.docx,.txt"}
              />
              {isProcessingFile ? (
                <div className="flex flex-col items-center gap-2">
                  <div className="w-8 h-8 border-4 border-[hsl(var(--primary))] border-t-transparent rounded-full animate-spin" />
                  <span className="text-sm font-medium text-slate-600">Traitement du fichier...</span>
                </div>
              ) : config.uploadedFile ? (
                <div className="flex flex-col items-center gap-2 text-center">
                  <div className="p-3 bg-emerald-100 rounded-full">
                    <FileText className="w-6 h-6 text-emerald-600" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-slate-900 truncate max-w-[200px]">{config.uploadedFile.name}</p>
                    <p className="text-xs text-emerald-600 font-medium">Fichier chargé avec succès</p>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="mt-2 h-7 text-xs text-slate-500 hover:text-[hsl(var(--destructive))]"
                    onClick={(e) => {
                      e.stopPropagation();
                      updateConfig(sectionKey, { uploadedFile: null, extractedContent: "" });
                    }}
                  >
                    <X className="w-3 h-3 mr-1" /> Changer de fichier
                  </Button>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2 text-center">
                  <div className="p-3 bg-slate-100 rounded-full">
                    <Upload className="w-6 h-6 text-slate-400" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-slate-700">
                      Cliquez pour uploader un {config.uploadType === 'audio' ? "audio" : "PDF/Document"}
                    </p>
                    <p className="text-xs text-slate-400">Pour extraire les thèmes et générer les questions</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Parameters */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Nombre de questions</Label>
            <Input
              type="number"
              min={1}
              max={30}
              value={config.questionCount}
              onChange={(e) => updateConfig(sectionKey, { questionCount: parseInt(e.target.value) || 0 })}
            />
          </div>
          <div className="space-y-2">
            <Label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Difficulté</Label>
            <Select 
              value={config.difficulty} 
              onValueChange={(val: any) => updateConfig(sectionKey, { difficulty: val })}
            >
              <SelectTrigger>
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

        {/* Action Button */}
        <Button 
          className="w-full bg-slate-900 hover:bg-[hsl(var(--background))] text-white py-6 rounded-xl shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
          onClick={() => onGenerate(sectionKey)}
          disabled={isGenerating || (!config.uploadedFile && !config.extractedContent)}
        >
          {isGenerating ? (
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Génération en cours...
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4" />
              Générer les questions pour cette section
            </div>
          )}
        </Button>
      </CardContent>
    </Card>
  );
};
