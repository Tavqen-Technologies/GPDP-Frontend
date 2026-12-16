export type AppLocale = 'hi' | 'en';

export type AppEnvironment = 'development' | 'staging' | 'production';

export type SortDirection = 'asc' | 'desc';

export interface LocalizedText {
  hi: string;
  en: string;
}

export interface PaginationParams {
  page: number;
  limit: number;
}

export interface SortParams {
  sortBy?: string;
  sortOrder?: SortDirection;
}

export type FilterValue = string | number | boolean | undefined;

export type FilterParams = Record<string, FilterValue>;

export interface VillageContext {
  id: string;
  code: string;
  name: LocalizedText;
  district: LocalizedText;
  state: LocalizedText;
}

export type FeatureFlagKey =
  | 'complaints'
  | 'digitalNoticeBoard'
  | 'gramSabha'
  | 'governmentSchemes'
  | 'developmentWorks'
  | 'localServices'
  | 'notifications'
  | 'voiceInput'
  | 'textToSpeech'
  | 'businessRegistration';
