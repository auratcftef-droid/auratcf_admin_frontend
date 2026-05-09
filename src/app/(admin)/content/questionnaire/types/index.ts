
export type WritingTaskType = "letter_formelle" | "mail_professionnel" | "texte_argumentatif" | "synthese_opinion" | "recit_personnel";

export interface Question {
  id: string;
  type: string;
  question: string;
  options: string[];
  correctAnswer: number | string;
  explanation: string;
  passage?: string | null;
  fileUrl?: string | null;
  minWords?: number | null;
  maxWords?: number | null;
  writingType?: string | null;
  points: number;
  section?: string;
  category?: string;
  level?: string;
}

export interface SectionConfig {
  name: string;
  duration: number;
  questionCount: number;
  difficulty: "easy" | "medium" | "hard";
  uploadType: "text" | "audio" | "pdf";
  uploadedFile: File | null;
  extractedContent: string;
  minWords?: number;
  maxWords?: number;
  writingType?: "article" | "essay" | "letter";
}

export interface ExpressionWritingTaskConfig {
  id: string;
  label: string;
  type: WritingTaskType;
  level: "B1" | "B2" | "C1";
  minWords: number;
  maxWords: number;
  enabled: boolean;
}

export interface QuestionnaireMetadata {
  title: string;
  description: string;
  level: string;
  subscription: string;
  duration: string;
  category: string;
  instructions: string;
}
