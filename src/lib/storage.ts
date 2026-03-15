import { useState, useEffect, useCallback } from 'react';
import { AppData, UndoAction, CookieConsent, Settings, TimerState } from './types';
import { createInitialData } from './seeded-data';

const STORAGE_KEY = 'study-tracker-data';
const UNDO_STACK_KEY = 'study-tracker-undo';
const TIMER_KEY = 'study-tracker-timer';
const CONSENT_KEY = 'study-tracker-consent';
const SETTINGS_KEY = 'study-tracker-settings';

// Cookie utilities
export const setCookie = (name: string, value: string, days: number = 365) => {
  if (typeof document === 'undefined') return;
  const expires = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toUTCString();
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Lax`;
};

export const getCookie = (name: string): string | null => {
  if (typeof document === 'undefined') return null;
  const cookies = document.cookie.split(';');
  for (const cookie of cookies) {
    const [cookieName, cookieValue] = cookie.trim().split('=');
    if (cookieName === name) {
      return decodeURIComponent(cookieValue);
    }
  }
  return null;
};

export const deleteCookie = (name: string) => {
  if (typeof document === 'undefined') return;
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
};

// LocalStorage utilities
export const getStorageData = <T>(key: string, defaultValue: T): T => {
  if (typeof window === 'undefined') return defaultValue;
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error(`Error reading ${key} from localStorage:`, error);
    return defaultValue;
  }
};

export const setStorageData = <T>(key: string, value: T): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Error writing ${key} to localStorage:`, error);
  }
};

export const clearStorageData = (key: string): void => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(key);
};

// Custom hook for localStorage
export function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T | ((prev: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    return getStorageData(key, initialValue);
  });

  const setValue = useCallback((value: T | ((prev: T) => T)) => {
    setStoredValue((prev) => {
      const newValue = value instanceof Function ? value(prev) : value;
      setStorageData(key, newValue);
      return newValue;
    });
  }, [key]);

  return [storedValue, setValue];
}

// App data hook
export function useAppData(): [AppData, (value: AppData | ((prev: AppData) => AppData)) => void] {
  const [data, setData] = useLocalStorage<AppData>(STORAGE_KEY, createInitialData());
  
  // Initialize data if empty
  useEffect(() => {
    if (!data || !data.metadata) {
      setData(createInitialData());
    }
  }, []);

  const updateData = useCallback((value: AppData | ((prev: AppData) => AppData)) => {
    setData((prev) => {
      const newValue = value instanceof Function ? value(prev) : value;
      return {
        ...newValue,
        metadata: {
          ...newValue.metadata,
          lastModified: new Date().toISOString(),
        },
      };
    });
  }, [setData]);

  return [data, updateData];
}

// Undo stack hook
export function useUndoStack(): [UndoAction[], (action: UndoAction) => void, () => UndoAction | null] {
  const [stack, setStack] = useLocalStorage<UndoAction[]>(UNDO_STACK_KEY, []);

  const pushAction = useCallback((action: UndoAction) => {
    setStack((prev) => [...prev.slice(-49), action]); // Keep last 50 actions
  }, [setStack]);

  const popAction = useCallback((): UndoAction | null => {
    let poppedAction: UndoAction | null = null;
    setStack((prev) => {
      if (prev.length === 0) return prev;
      poppedAction = prev[prev.length - 1];
      return prev.slice(0, -1);
    });
    return poppedAction;
  }, [setStack]);

  return [stack, pushAction, popAction];
}

// Timer hook
export function useTimer(): [TimerState, (taskId: string | null) => void] {
  const [timer, setTimer] = useLocalStorage<TimerState>(TIMER_KEY, {
    taskId: null,
    startTime: null,
    isRunning: false,
  });

  const toggleTimer = useCallback((taskId: string | null) => {
    setTimer((prev) => {
      if (taskId === null || (prev.isRunning && prev.taskId === taskId)) {
        return { taskId: null, startTime: null, isRunning: false };
      }
      return { taskId, startTime: Date.now(), isRunning: true };
    });
  }, [setTimer]);

  return [timer, toggleTimer];
}

// Cookie consent hook
export function useCookieConsent(): [CookieConsent | null, (consent: CookieConsent) => void] {
  const [consent, setConsentState] = useState<CookieConsent | null>(() => {
    const cookieValue = getCookie(CONSENT_KEY);
    return cookieValue ? JSON.parse(cookieValue) : null;
  });

  const setConsent = useCallback((newConsent: CookieConsent) => {
    setCookie(CONSENT_KEY, JSON.stringify(newConsent));
    setConsentState(newConsent);
  }, []);

  return [consent, setConsent];
}

// Settings hook
export function useSettings(): [Settings, (settings: Settings) => void] {
  const [settings, setSettings] = useLocalStorage<Settings>(SETTINGS_KEY, {
    showAdvancedMetrics: false,
    timelineShiftWeeks: 0,
  });

  return [settings, setSettings];
}

// Export/Import utilities
export const exportAsJSON = (data: AppData): string => {
  return JSON.stringify(data, null, 2);
};

export const importFromJSON = (jsonString: string): AppData | null => {
  try {
    const data = JSON.parse(jsonString);
    if (data.metadata && data.masterChecklist && data.timeline) {
      return data;
    }
    return null;
  } catch {
    return null;
  }
};

export const exportChecklistAsCSV = (data: AppData): string => {
  const headers = ['ID', 'Title', 'Description', 'Category', 'Estimate', 'Completed', 'Time Spent (seconds)', 'Notes'];
  const rows = data.masterChecklist.map((item) => [
    item.id,
    `"${item.title.replace(/"/g, '""')}"`,
    `"${item.description.replace(/"/g, '""')}"`,
    item.category,
    item.estimate,
    item.completed ? 'Yes' : 'No',
    item.time_spent_seconds.toString(),
    `"${item.notes.replace(/"/g, '""')}"`,
  ]);
  return [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
};

export const exportTimelineAsCSV = (data: AppData): string => {
  const headers = ['Week', 'Month', 'Theme', 'Completed'];
  const rows = data.timeline.weeks.map((week) => [
    week.weekNumber.toString(),
    week.month.toString(),
    `"${week.theme.replace(/"/g, '""')}"`,
    week.completed ? 'Yes' : 'No',
  ]);
  return [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
};

// Download helper
export const downloadFile = (content: string, filename: string, mimeType: string = 'text/plain') => {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

// Clear all data
export const clearAllData = (): void => {
  clearStorageData(STORAGE_KEY);
  clearStorageData(UNDO_STACK_KEY);
  clearStorageData(TIMER_KEY);
  clearStorageData(SETTINGS_KEY);
  deleteCookie(CONSENT_KEY);
};
