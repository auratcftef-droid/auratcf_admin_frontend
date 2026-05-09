
import React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Trash2, Plus, GripVertical, HelpCircle, FileText, CheckCircle2, MessageSquare } from "lucide-react";
import { Question } from "../types";

interface QuestionManagerProps {
  questions: Question[];
  updateQuestion: (id: string, field: string, value: any) => void;
  deleteQuestion: (id: string) => void;
  addQuestion: (type: string, section?: string) => void;
  questionButtons: { type: string; label: string }[];
  sectionKeys: string[];
}

export const QuestionManager: React.FC<QuestionManagerProps> = ({
  questions,
  updateQuestion,
  deleteQuestion,
  addQuestion,
  questionButtons,
  sectionKeys,
}) => {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 pb-4 border-b">
        {questionButtons.map((btn) => (
          <Button
            key={btn.type}
            variant="outline"
            size="sm"
            onClick={() => addQuestion(btn.type)}
            className="h-9 px-4 rounded-lg border-slate-200 hover:border-blue-400 hover:bg-[hsl(var(--primary)/0.1)] transition-all"
          >
            <Plus className="w-4 h-4 mr-2 text-blue-500" />
            {btn.label}
          </Button>
        ))}
      </div>

      <div className="space-y-4">
        {questions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400 border-2 border-dashed rounded-2xl bg-slate-50/50">
            <HelpCircle className="w-12 h-12 mb-4 opacity-20" />
            <p className="text-lg font-medium">Aucune question générée pour le moment</p>
            <p className="text-sm">Utilisez les boutons ci-dessus pour en ajouter manuellement ou lancez la génération IA.</p>
          </div>
        ) : (
          questions.map((q, index) => (
            <Card key={q.id} className="group relative overflow-hidden transition-all hover:shadow-md border-slate-200 rounded-xl">
              <div className="absolute left-0 top-0 bottom-0 w-1 bg-slate-200 group-hover:bg-[hsl(var(--primary))] transition-all" />
              <CardContent className="p-0">
                <div className="flex items-center justify-between p-4 bg-slate-50/50 border-b">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-[var(--color-canvas)] border font-bold text-slate-600">
                      {index + 1}
                    </div>
                    <Badge variant="secondary" className="bg-[var(--color-canvas)] px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500 border">
                      {q.type}
                    </Badge>
                    {q.section && (
                      <Badge variant="outline" className="px-2 py-1 text-[10px] font-medium border-slate-200 bg-slate-100/50">
                        Section: {q.section}
                      </Badge>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => deleteQuestion(q.id)}
                    className="text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>

                <div className="p-5 space-y-6">
                  {/* Question Text */}
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-widest text-slate-400">Énoncé de la question</Label>
                    <Textarea
                      placeholder="Saisissez la question..."
                      value={q.question}
                      onChange={(e) => updateQuestion(q.id, "question", e.target.value)}
                      className="min-h-[80px] bg-slate-50/30 font-medium text-lg leading-relaxed focus:bg-[var(--color-canvas)] transition-all border-slate-200"
                    />
                  </div>

                  {/* Passage Support */}
                  {(q.type === "reading" || q.passage) && (
                    <div className="space-y-2">
                      <Label className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
                        <FileText className="w-3 h-3" />
                        Texte de support / Passage
                      </Label>
                      <Textarea
                        placeholder="Texte sur lequel s'appuie la question..."
                        value={q.passage || ""}
                        onChange={(e) => updateQuestion(q.id, "passage", e.target.value)}
                        className="bg-amber-50/20 border-amber-100 text-sm italic"
                      />
                    </div>
                  )}

                  {/* Options for MCQs */}
                  {q.type === "multiple-choice" && (
                    <div className="space-y-4 pt-2">
                      <Label className="text-xs font-bold uppercase tracking-widest text-slate-400">Options de réponse</Label>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {q.options.map((option, optIdx) => (
                          <div key={optIdx} className="flex items-center gap-3 p-3 rounded-lg border bg-slate-50/50 group/opt hover:border-blue-200 hover:bg-[var(--color-canvas)] transition-all">
                            <div className={`flex items-center justify-center w-6 h-6 rounded-full border text-xs font-bold transition-all ${
                              q.correctAnswer === optIdx 
                              ? "bg-emerald-500 border-emerald-500 text-white shadow-sm" 
                              : "bg-white text-slate-400 group-hover/opt:border-blue-300"
                            }`}>
                              {String.fromCharCode(65 + optIdx)}
                            </div>
                            <Input
                              placeholder={`Option ${optIdx + 1}`}
                              value={option}
                              onChange={(e) => {
                                const newOptions = [...q.options];
                                newOptions[optIdx] = e.target.value;
                                updateQuestion(q.id, "options", newOptions);
                              }}
                              className="border-none shadow-none bg-transparent p-0 h-auto focus-visible:ring-0"
                            />
                            <div 
                              className={`cursor-pointer p-1.5 rounded-md transition-all ${
                                q.correctAnswer === optIdx 
                                ? "text-emerald-500 bg-emerald-50" 
                                : "text-slate-300 hover:text-emerald-400 hover:bg-slate-100 opacity-0 group-hover/opt:opacity-100"
                              }`}
                              onClick={() => updateQuestion(q.id, "correctAnswer", optIdx)}
                            >
                              <CheckCircle2 className="w-4 h-4" />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* True / False */}
                  {q.type === "true-false" && (
                    <div className="flex items-center gap-4 pt-2">
                      <Label className="text-xs font-bold uppercase tracking-widest text-slate-400">Bonne réponse :</Label>
                      <div className="flex gap-2">
                        <Button
                          variant={q.correctAnswer === "true" ? "default" : "outline"}
                          size="sm"
                          className={q.correctAnswer === "true" ? "bg-emerald-500 hover:bg-emerald-600" : ""}
                          onClick={() => updateQuestion(q.id, "correctAnswer", "true")}
                        >
                          Vrai
                        </Button>
                        <Button
                          variant={q.correctAnswer === "false" ? "default" : "outline"}
                          size="sm"
                          className={q.correctAnswer === "false" ? "bg-emerald-500 hover:bg-emerald-600" : ""}
                          onClick={() => updateQuestion(q.id, "correctAnswer", "false")}
                        >
                          Faux
                        </Button>
                      </div>
                    </div>
                  )}

                  {/* Fill in the blank / Short answer */}
                  {(q.type === "fill-in-the-blank" || q.type === "short-answer") && (
                    <div className="space-y-2">
                      <Label className="text-xs font-bold uppercase tracking-widest text-slate-400">Réponse attendue (Correction IA)</Label>
                      <Input
                        placeholder="Mot ou phrase attendue..."
                        value={String(q.correctAnswer || "")}
                        onChange={(e) => updateQuestion(q.id, "correctAnswer", e.target.value)}
                        className="bg-blue-50/30 border-blue-100"
                      />
                    </div>
                  )}

                  {/* Explanation */}
                  <div className="space-y-2 pt-4 border-t">
                    <Label className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
                      <MessageSquare className="w-3 h-3 text-slate-400" />
                      Explication / Feedback pour l'étudiant
                    </Label>
                    <Textarea
                      placeholder="Pourquoi cette réponse est-elle correcte ?"
                      value={q.explanation}
                      onChange={(e) => updateQuestion(q.id, "explanation", e.target.value)}
                      className="text-xs border-dashed bg-slate-50/20 italic"
                      rows={2}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};
