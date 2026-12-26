import { ParsedResume, SkillLevel } from './resumen.model';

export type AIFeature =
  'improve-summary' | 'improve-experience' | 'suggest-skills' | 'ats-analysis' | 'extract-cv';

export type AIFeatureKey = 'improveProfile' | 'improveExperience' | 'suggestSkills' | 'atsAnalysis';

export interface AiSuggestRequest {
  feature: AIFeature;
  data:
    | ImproveSummaryData
    | ImproveExperienceData
    | SuggestSkillsData
    | AtsAnalysisData
    | ExtractCvData;
}

export interface ImproveSummaryData {
  currentSummary: string;
  profession: string;
  context?: string;
}

export interface ImproveExperienceData {
  company: string;
  position: string;
  currentDescription: string;
  context?: string;
}

export interface SuggestSkillsData {
  profession: string;
  experiences: Array<{
    company: string;
    position: string;
    description: string;
  }>;
  education: Array<{
    degree: string;
    field: string;
  }>;
  currentSkills?: string[];
}

export interface AtsAnalysisData {
  resumeText: string;
  jobDescription?: string;
}


export interface ExtractCvData {
  resumeText: string;
}

export interface AiSuggestResponse {
  success: boolean;
  original: string;
  improved: string;
  suggestions?: string[];
  score?: number;
  feedback?: string;
  error?: string;
  
  suggestedSkills?: SuggestedSkill[];
  
  ats?: AtsScore;
  
  parsedCv?: ParsedResume;
  
  errorCode?: AiErrorCode;
}


export interface SuggestedSkill {
  name: string;
  level: SkillLevel;
  category?: string;
  
  reason?: string;
}


export type AiAvailability =
  | 'checking'
  | 'unavailable'
  | 'downloadable'
  | 'downloading'
  | 'available';


export type AiErrorCode =
  | 'unsupported'
  | 'quota'
  | 'cancelled'
  | 'invalid-json'
  | 'unknown';


export type AiApplied =
  | { kind: 'text'; text: string }
  | { kind: 'skills'; skills: SuggestedSkill[] };

export interface AtsScore {
  overall: number;
  keywords: string[];
  missingKeywords: string[];
  formatScore: number;
  contentScore: number;
  suggestions: string[];
}

export interface AiStatus {
  isProcessing: boolean;
  currentFeature: AIFeature | null;
  error: string | null;
  
  availability: AiAvailability;
  
  downloadProgress: number | null;
}
