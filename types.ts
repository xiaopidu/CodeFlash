export enum SupportedLanguage {
  PYTHON = 'python',
  JAVASCRIPT = 'javascript'
}

export enum CardType {
  QA = '问答题',
  BOOLEAN = '判断题',
  CODE_PREDICT = '代码预测'
}

export interface Flashcard {
  id: string;
  type: CardType;
  question: string;
  answer: string;
  explanation: string;
  topic: string;
  language: SupportedLanguage;
  codeSnippet?: string; // Optional code block for the question
  isMistake?: boolean; // Used for tracking if it's in the mistake bank
}

export enum AppMode {
  LEARN = 'learn',
  REVIEW_MISTAKES = 'review'
}

export interface LearningStats {
  totalReviewed: number;
  correctCount: number;
  mistakeCount: number;
  streak: number;
}