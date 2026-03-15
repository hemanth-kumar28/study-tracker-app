'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { PageType, AppData, UndoAction, CookieConsent, Settings, TimerState } from '@/lib/types';
import {
  useAppData,
  useUndoStack,
  useTimer,
  useCookieConsent,
  useSettings,
  clearAllData,
} from '@/lib/storage';
import { createInitialData } from '@/lib/seeded-data';
import { Navigation } from '@/components/navigation';
import { Dashboard } from '@/components/dashboard-page';
import { ChecklistPage } from '@/components/checklist-page';
import { TimelinePage } from '@/components/timeline-page';
import { ResourcesPage } from '@/components/resources-page';
import { SettingsPage } from '@/components/settings-page';
import { ConsentBanner } from '@/components/consent-banner';
import { Toaster } from '@/components/ui/toaster';

export default function Home() {
  const [currentPage, setCurrentPage] = useState<PageType>('dashboard');
  const [isClient, setIsClient] = useState(false);
  
  // Use a ref to track if we've mounted
  const mountedRef = useRef(false);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize all hooks
  const [data, setData] = useAppData();
  const [undoStack, pushUndo, popUndo] = useUndoStack();
  const [timer, toggleTimer] = useTimer();
  const [consent, setConsent] = useCookieConsent();
  const [settings, setSettings] = useSettings();

  // Timer seconds derived from timer state
  const timerSeconds = useMemo(() => {
    if (timer.isRunning && timer.startTime) {
      return Math.floor((Date.now() - timer.startTime) / 1000);
    }
    return 0;
  }, [timer.isRunning, timer.startTime]);

  // Client-side hydration using useLayoutEffect pattern
  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      setIsClient(true);
    }
  }, []);

  // Timer tick effect
  useEffect(() => {
    if (timer.isRunning && timer.startTime) {
      timerIntervalRef.current = setInterval(() => {
        // Force re-render by updating a ref - this is a common pattern for timers
        const timerElement = document.querySelector('[data-timer-display]');
        if (timerElement) {
          const elapsed = Math.floor((Date.now() - timer.startTime!) / 1000);
          const hrs = Math.floor(elapsed / 3600);
          const mins = Math.floor((elapsed % 3600) / 60);
          const secs = elapsed % 60;
          const formatted = hrs > 0 
            ? `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
            : `${mins}:${secs.toString().padStart(2, '0')}`;
          timerElement.textContent = formatted;
        }
      }, 1000);
      return () => {
        if (timerIntervalRef.current) {
          clearInterval(timerIntervalRef.current);
          timerIntervalRef.current = null;
        }
      };
    }
    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }
    };
  }, [timer.isRunning, timer.startTime]);

  // Get active timer task title
  const activeTimerTask = timer.taskId
    ? data.masterChecklist.find((item) => item.id === timer.taskId)?.title
    : null;

  // Undo handler
  const handleUndo = useCallback(() => {
    const action = popUndo();
    if (!action) return;

    switch (action.type) {
      case 'toggle_item': {
        const { itemId, completed } = action.data as { itemId: string; completed: boolean };
        setData((prev) => ({
          ...prev,
          masterChecklist: prev.masterChecklist.map((item) =>
            item.id === itemId ? { ...item, completed } : item
          ),
        }));
        break;
      }
      case 'toggle_subtask': {
        const { itemId, subtaskId, completed } = action.data as {
          itemId: string;
          subtaskId: string;
          completed: boolean;
        };
        setData((prev) => ({
          ...prev,
          masterChecklist: prev.masterChecklist.map((item) =>
            item.id === itemId
              ? {
                  ...item,
                  subtasks: item.subtasks.map((st) =>
                    st.id === subtaskId ? { ...st, completed } : st
                  ),
                }
              : item
          ),
        }));
        break;
      }
      case 'toggle_week': {
        const { weekNumber, completed } = action.data as { weekNumber: number; completed: boolean };
        setData((prev) => ({
          ...prev,
          timeline: {
            ...prev.timeline,
            weeks: prev.timeline.weeks.map((w) =>
              w.weekNumber === weekNumber ? { ...w, completed } : w
            ),
          },
        }));
        break;
      }
      case 'bulk_complete': {
        const { itemIds, completed } = action.data as { itemIds: string[]; completed: boolean };
        setData((prev) => ({
          ...prev,
          masterChecklist: prev.masterChecklist.map((item) =>
            itemIds.includes(item.id) ? { ...item, completed } : item
          ),
        }));
        break;
      }
      case 'reorder': {
        const { items } = action.data as { items: { id: string; order: number }[] };
        const orderMap = new Map(items.map((i) => [i.id, i.order]));
        setData((prev) => ({
          ...prev,
          masterChecklist: prev.masterChecklist.map((item) => ({
            ...item,
            order: orderMap.get(item.id) ?? item.order,
          })),
        }));
        break;
      }
      case 'shift_timeline': {
        const { startDate } = action.data as { startDate: string };
        setData((prev) => ({
          ...prev,
          timeline: {
            ...prev.timeline,
            startDate,
          },
        }));
        break;
      }
    }
  }, [popUndo, setData]);

  // Reset data handler
  const handleResetData = useCallback(() => {
    clearAllData();
    setData(createInitialData());
    setSettings({ showAdvancedMetrics: false, timelineShiftWeeks: 0 });
  }, [setData, setSettings]);

  // Import data handler
  const handleImportData = useCallback(
    (importedData: AppData) => {
      setData({
        ...importedData,
        metadata: {
          ...importedData.metadata,
          lastModified: new Date().toISOString(),
        },
      });
    },
    [setData]
  );

  // Navigation handler
  const handleNavigate = useCallback((page: PageType) => {
    setCurrentPage(page);
    // Scroll to top on page change
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl/Cmd + Z for undo
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleUndo]);

  // Don't render until client-side hydrated
  if (!isClient) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-sm text-muted-foreground animate-pulse">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation
        currentPage={currentPage}
        onNavigate={handleNavigate}
        activeTimerTask={activeTimerTask}
        timerSeconds={timerSeconds}
      />

      <main className="pb-20">
        {currentPage === 'dashboard' && <Dashboard data={data} />}

        {currentPage === 'checklist' && (
          <ChecklistPage
            data={data}
            timerTaskId={timer.taskId}
            timerStartTime={timer.startTime}
            timerIsRunning={timer.isRunning}
            onUpdateData={setData}
            onPushUndo={pushUndo}
            onToggleTimer={toggleTimer}
            undoStackLength={undoStack.length}
            onUndo={handleUndo}
          />
        )}

        {currentPage === 'timeline' && (
          <TimelinePage
            data={data}
            onUpdateData={setData}
            onPushUndo={pushUndo}
            undoStackLength={undoStack.length}
            onUndo={handleUndo}
          />
        )}

        {currentPage === 'resources' && <ResourcesPage />}

        {currentPage === 'settings' && (
          <SettingsPage
            data={data}
            settings={settings}
            onUpdateSettings={setSettings}
            onResetData={handleResetData}
            onImportData={handleImportData}
          />
        )}
      </main>

      <ConsentBanner consent={consent} onAccept={setConsent} />
      <Toaster />
    </div>
  );
}
