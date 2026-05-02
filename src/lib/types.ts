/* ============================================================
   SerMind Web — Core Domain Types
   ============================================================ */

export interface Sermon {
  id: string;
  title: string;
  theme: string;
  bibleReference: string;
  introduction: string;
  body: string;
  conclusion: string;
  notes: string;
  tags: string[];
  status: 'draft' | 'review' | 'ready' | 'preached';
  createdAt: string;
  updatedAt: string;
  preachedAt?: string;
  duration?: number; // estimated minutes
  archived: boolean;
}

export interface Idea {
  id: string;
  content: string;
  tags: string[];
  sermonId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Devotional {
  id: string;
  date: string;
  bibleReading: string;
  reflection: string;
  prayer: string;
  createdAt: string;
}

export interface UserProfile {
  name: string;
  role: string; // e.g., "Pastor", "Líder", "Ministro"
  church: string;
  avatar?: string;
  createdAt: string;
}

export interface AppStats {
  totalSermons: number;
  totalIdeas: number;
  totalDevotionals: number;
  sermonsThisMonth: number;
  streakDays: number;
}

export type ViewMode = 'dashboard' | 'sermons' | 'sermon-editor' | 'ideas' | 'pulpit' | 'devotional' | 'settings';

export type SermonStatus = Sermon['status'];

export const SERMON_STATUS_LABELS: Record<SermonStatus, string> = {
  draft: 'Rascunho',
  review: 'Em Revisão',
  ready: 'Pronto',
  preached: 'Pregado',
};

export const SERMON_STATUS_COLORS: Record<SermonStatus, string> = {
  draft: '#6B7280',
  review: '#FBBF24',
  ready: '#34D399',
  preached: '#60A5FA',
};
