// Types for the Study Tracker App

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Resource {
  title: string;
  url?: string;
  keyword?: string;
}

export interface ChecklistItem {
  id: string;
  title: string;
  description: string;
  notes: string;
  resources: Resource[];
  estimate: string; // e.g., "2h", "30m"
  completed: boolean;
  time_spent_seconds: number;
  subtasks: SubTask[];
  category: string;
  order: number;
}

export interface WeekTask {
  taskId: string;
  completed: boolean;
}

export interface TimelineWeek {
  weekNumber: number;
  tasks: WeekTask[];
  completed: boolean;
  month: number;
  theme: string;
}

export interface Timeline {
  weeks: TimelineWeek[];
  startDate: string; // ISO date string
}

export interface CompletionHistoryEntry {
  date: string;
  completedCount: number;
  totalCount: number;
}

export interface Analytics {
  total_time_spent: number;
  completion_history: CompletionHistoryEntry[];
}

export interface AppMetadata {
  version: string;
  createdAt: string;
  lastModified: string;
}

export interface AppData {
  metadata: AppMetadata;
  masterChecklist: ChecklistItem[];
  timeline: Timeline;
  analytics: Analytics;
}

export interface UndoAction {
  type: 'toggle_item' | 'toggle_subtask' | 'toggle_week' | 'bulk_complete' | 'reorder' | 'shift_timeline';
  timestamp: string;
  data: unknown;
}

export interface TimerState {
  taskId: string | null;
  startTime: number | null;
  isRunning: boolean;
}

export interface CookieConsent {
  necessary: boolean;
  analytics: boolean;
  timestamp: string;
}

export type PageType = 'dashboard' | 'checklist' | 'timeline' | 'resources' | 'settings';

export interface Settings {
  showAdvancedMetrics: boolean;
  timelineShiftWeeks: number;
}

export const DEFAULT_ESTIMATES: Record<string, string> = {
  'HTTP basics': '2h',
  'REST principles': '3h',
  'Auth & security': '4h',
  'Request lifecycle': '2h',
  'Performance': '2h',
  'Input validation': '1.5h',
  'Testing APIs': '3h',
  'Practical tasks (Backend)': '4h',
};
