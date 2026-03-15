'use client';

import { PageType } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { 
  LayoutDashboard, 
  CheckSquare, 
  Calendar, 
  BookOpen, 
  Settings,
  Clock
} from 'lucide-react';

interface NavigationProps {
  currentPage: PageType;
  onNavigate: (page: PageType) => void;
  activeTimerTask?: string | null;
  timerSeconds?: number;
}

const navItems: { page: PageType; label: string; icon: React.ElementType }[] = [
  { page: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { page: 'checklist', label: 'Checklist', icon: CheckSquare },
  { page: 'timeline', label: 'Timeline', icon: Calendar },
  { page: 'resources', label: 'Resources', icon: BookOpen },
  { page: 'settings', label: 'Settings', icon: Settings },
];

function formatTime(seconds: number): string {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  if (hrs > 0) {
    return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function Navigation({ currentPage, onNavigate, activeTimerTask, timerSeconds = 0 }: NavigationProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <nav className="flex h-14 items-center px-4" role="navigation" aria-label="Main navigation">
        <div className="flex items-center gap-1 mr-4">
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded bg-primary/20 flex items-center justify-center">
              <CheckSquare className="h-4 w-4 text-primary" aria-hidden="true" />
            </div>
            <span className="font-semibold text-sm hidden sm:inline">Study Tracker</span>
          </div>
        </div>
        
        <div className="flex flex-1 items-center justify-start gap-1 overflow-x-auto">
          {navItems.map(({ page, label, icon: Icon }) => (
            <Button
              key={page}
              variant={currentPage === page ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => onNavigate(page)}
              className="h-8 px-3 text-xs sm:text-sm shrink-0"
              aria-current={currentPage === page ? 'page' : undefined}
            >
              <Icon className="h-4 w-4 mr-1.5" aria-hidden="true" />
              <span className="hidden sm:inline">{label}</span>
            </Button>
          ))}
        </div>

        {activeTimerTask && (
          <div 
            className="flex items-center gap-2 ml-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs sm:text-sm animate-pulse"
            role="status"
            aria-live="polite"
          >
            <Clock className="h-3 w-3 sm:h-4 sm:w-4" aria-hidden="true" />
            <span className="font-mono">{formatTime(timerSeconds)}</span>
          </div>
        )}
      </nav>
    </header>
  );
}
