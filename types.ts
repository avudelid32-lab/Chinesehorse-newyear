
export interface PromptItem {
  id: string;
  title: string;
  chinese: string;
  english: string;
  style: string;
  tags: string[];
}

export interface AnalysisResult {
  reversePrompt: string;
  keywords: string[];
  extendedPrompts: PromptItem[];
}

export enum AppSection {
  HOME = 'home',
  GENERATE = 'generate',
  REVERSE = 'reverse',
}
