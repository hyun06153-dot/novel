export type WorkId = "romance-fantasy" | "modern" | "wuxia";

export type Work = {
  id: WorkId;
  title: string;
  genre: string;
  description: string;
  totalDays: number;
  synopsis: string;
};

export type DayPrompt = {
  day: number;
  phase: string;
  phaseLabel: string;
  arcSummary?: string;
  loglineTopic: string;
  mainMaterial: string;
  writingTip: string;
  pov?: string;
  setting?: string;
  mood?: string;
  mustInclude?: string[];
  avoid?: string[];
  dialogueHint?: string;
};

export type DiaryEntry = {
  workId: WorkId;
  day: number;
  logline: string;
  mainContent: string;
  savedAt: string;
  charCount: number;
};

export type ExpressionAlternative = {
  original: string;
  alternatives: string[];
};

export type ReviewResult = {
  overallAdvice: string;
  deleteSuggestions: string[];
  addSuggestions: string[];
  expressionAlternatives: ExpressionAlternative[];
  additionalIdeas: string[];
  analyzedAt: string;
};

export type ReviewRecord = {
  workId: WorkId;
  day: number;
  result: ReviewResult;
};
