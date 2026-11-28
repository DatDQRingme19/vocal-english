export interface VocabWord {
  id: string;
  date: string; // YYYY-MM-DD
  english: string;
  vietnamese: string;
  pronunciation: string;
  note: string;
  createdAt: string; // ISO string
}

export type StudyDirection = 'en-to-vi' | 'vi-to-en';

export type DateFilterMode = 'single' | 'multiple' | 'range';

export interface SupabaseConfig {
  url: string;
  anonKey: string;
}

export type AppTab = 'add' | 'study';
