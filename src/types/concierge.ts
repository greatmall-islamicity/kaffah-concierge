export type ConciergeMode = 'single' | 'thread' | 'refine';

export type LanguageChoice = 'auto' | 'id' | 'en';

export type ActiveView = 'konsultasi' | 'tinjau-draf' | 'prinsip' | 'panduan';

export interface ConciergeHistoryItem {
  role: 'user' | 'assistant';
  text: string;
}

export interface ConciergeResponseData {
  posts: string[];
  pillarsApplied: string[];
  needsScholarlyReferral: boolean;
  clarifyingQuestion: string | null;
  adabNote: string;
  detectedLanguage: string;
}

export interface ConversationTurn {
  id: string;
  timestamp: string;
  mode: ConciergeMode;
  replyHandle?: string;
  userPrompt: string;
  response?: ConciergeResponseData;
  error?: string;
  isLoading?: boolean;
}

export interface ScenarioPrompt {
  id: string;
  category: string;
  title: string;
  prompt: string;
  handle: string;
  mode: ConciergeMode;
}
