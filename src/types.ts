// Global Types for Oracle AI

export type ColorTheme = "vintage" | "amber" | "scholar" | "light";
export type LayoutType = "sidebar" | "classic";

export interface ChatMessage {
  id: string;
  sender: "user" | "mentor";
  content: string;
  timestamp: string;
}

export interface InterviewMessage {
  id: string;
  sender: "user" | "chairperson";
  content: string;
  timestamp: string;
}

export interface StudyPlanBook {
  name: string;
  purpose: string;
}

export interface StudyPlanScheduleItem {
  duration: string;
  topic: string;
  activity: string;
}

export interface StudyPlanMilestone {
  timeframe: string;
  focus: string;
  schedule: StudyPlanScheduleItem[];
  mentorTip: string;
}

export interface StudyPlan {
  title: string;
  overview: string;
  coreBooks: StudyPlanBook[];
  milestones: StudyPlanMilestone[];
}

export interface MCQQuestion {
  id: string;
  question: string;
  options: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  correctOption: "A" | "B" | "C" | "D";
  explanation: string;
}

export interface QuizSet {
  subject: string;
  questions: MCQQuestion[];
}

export interface CurrentAffairsArticle {
  id: string;
  title: string;
  date: string;
  source: string;
  period: "daily" | "weekly" | "monthly";
  gsPaper: string;
  relevance: string;
  summary: string;
  analysis: string;
  mockAssessment: string;
}

export interface MockInterviewFeedback {
  overallScore: number;
  verdict: string;
  scores: {
    knowledge: number;
    delivery: number;
    aptitude: number;
    composure: number;
  };
  strengths: string[];
  improvements: string[];
  contentCorrections: {
    issue: string;
    guidance: string;
  }[];
  deliveryAnalysis?: {
    speakingPace: string;
    toneCharacteristics: string;
    pausesFeedback: string;
    voiceImprovementTips: string[];
  };
  recommendedYTVideos: {
    title: string;
    focusMessage: string;
  }[];
}

export interface RecommendedYTVideo {
  id: string;
  title: string;
  url: string;
  tags: string[];
  embedId?: string;
  candidate?: string;
  rank?: string;
  keyObservations?: string;
  sampleQueries?: string[];
}
