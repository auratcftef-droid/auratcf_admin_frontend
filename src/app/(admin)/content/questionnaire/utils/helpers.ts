
import { 
  Question, 
  WritingTaskType 
} from "../types";

// Deduplication function - checks if a question is too similar to existing ones
export const isDuplicateQuestion = (newQuestion: Question, existingQuestions: Question[]): boolean => {
  if (!newQuestion.question || newQuestion.question.trim().length < 10) {
    return false; // Empty or very short questions can't be duplicates
  }

  const newQuestionText = newQuestion.question.toLowerCase().trim();
  
  return existingQuestions.some(existing => {
    if (!existing.question || existing.question.trim().length < 10) {
      return false;
    }
    
    const existingText = existing.question.toLowerCase().trim();
    
    // Exact match
    if (newQuestionText === existingText) {
      return true;
    }
    
    // High similarity check (simple word overlap)
    const newWords = new Set(newQuestionText.split(/\s+/).filter(w => w.length > 3));
    const existingWords = new Set(existingText.split(/\s+/).filter(w => w.length > 3));
    
    if (newWords.size === 0 || existingWords.size === 0) {
      return false;
    }
    
    const intersection = new Set([...newWords].filter(w => existingWords.has(w)));
    const union = new Set([...newWords, ...existingWords]);
    
    // Jaccard similarity
    const similarity = intersection.size / union.size;
    
    // Consider duplicate if > 70% similar
    return similarity > 0.7;
  });
};

// Deduplicate a batch of new questions against both existing ones and within the batch itself
export const deduplicateBatch = (newBatch: Question[], existing: Question[]): Question[] => {
  const unique: Question[] = [];
  const seen: Set<string> = new Set();
  const normalize = (q: Question) => (q.question || "").toLowerCase().trim().replace(/\s+/g, " ");

  // Seed with existing questions to prevent duplicates
  existing.forEach(q => {
    const key = normalize(q);
    if (key.length > 5) seen.add(key);
  });

  for (const q of newBatch) {
    const key = normalize(q);
    if (key.length <= 5) {
      unique.push(q);
      continue;
    }
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(q);
  }
  return unique;
};

// Mapping function for subscription names (French to English)
export const mapSubscriptionToBackend = (frenchName: string): string => {
  const subscriptionMap: Record<string, string> = {
    "Gratuit": "FREE",
    "Essentiel": "ESSENTIAL",
    "Premium": "PREMIUM",
    "Pro": "PRO"
  };
  return subscriptionMap[frenchName] || frenchName;
};

// Mapping function for category names (frontend to backend enum)
export const mapCategoryToBackend = (category: string): string => {
  const categoryMap: Record<string, string> = {
    "expression_ecrite": "WRITING",  // Expression Écrite = Vocabulaire + Grammaire (combined)
    "listening": "LISTENING", 
    "reading": "READING",
    "oral": "ORAL"
  };
  return categoryMap[category] || "WRITING";
};

export const mapLevelToDifficulty = (level: string, defaultDifficulty: "easy" | "medium" | "hard" = "medium") => {
  switch (level) {
    case "B1":
      return "medium";
    case "B2":
    case "C1":
    case "C2":
      return "hard";
    default:
      return defaultDifficulty;
  }
};

export const mapWritingTypeToAI = (type: WritingTaskType): "essay" | "letter" | "article" => {
  switch (type) {
    case "letter_formelle":
    case "mail_professionnel":
      return "letter";
    case "texte_argumentatif":
    case "synthese_opinion":
    case "recit_personnel":
    default:
      return "essay";
  }
};

export const ensurePassage = (value?: string | null, fallback?: string | null) => {
  if (value && value.trim().length > 0) {
    return value.trim();
  }
  if (fallback && fallback.trim().length > 0) {
    return fallback.trim().substring(0, 800);
  }
  return "";
};
