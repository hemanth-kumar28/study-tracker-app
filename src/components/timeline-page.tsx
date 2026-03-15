'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { AppData, TimelineWeek, UndoAction } from '@/lib/types';
import { 
  ChevronLeft, 
  ChevronRight, 
  Calendar, 
  CheckCircle2, 
  Circle,
  Undo2,
  ArrowRight,
  ArrowLeft,
  AlertTriangle
} from 'lucide-react';

interface TimelinePageProps {
  data: AppData;
  onUpdateData: (updater: (prev: AppData) => AppData) => void;
  onPushUndo: (action: UndoAction) => void;
  undoStackLength: number;
  onUndo: () => void;
}

const monthThemes = [
  { month: 1, title: 'Foundation & Fast Wins', description: 'Build core skills with FastAPI, PostgreSQL, Redis, and Docker' },
  { month: 2, title: 'Hardening, Observability, ML Integration', description: 'Add logging, metrics, ML models, and deployment' },
  { month: 3, title: 'Interview Sprint: DSA + Project Polish', description: 'Practice DSA, finalize documentation, and prepare for interviews' },
];

const weekDetails: Record<number, { title: string; tasks: string[] }> = {
  1: {
    title: 'FastAPI Fundamentals',
    tasks: [
      'FastAPI fundamentals: routes, request/response, dependency injection, validation',
      'Build simple CRUD endpoints locally + unit tests',
      'Create basic README for project scaffold',
    ],
  },
  2: {
    title: 'Deep PostgreSQL & DB Integration',
    tasks: [
      'Deep PostgreSQL (EXPLAIN ANALYZE, indices, basic tuning)',
      'Integrate DB into app (migrations/connection pooling)',
      'Write integration tests for DB endpoints',
    ],
  },
  3: {
    title: 'Redis Caching & Background Jobs',
    tasks: [
      'Redis caching: implement cache-aside for a heavy read endpoint',
      'Background job pattern: implement a simple background worker',
      'Add idempotency pattern design notes for background tasks',
    ],
  },
  4: {
    title: 'Dockerize & Initial CI',
    tasks: [
      'Dockerize the app (multi-stage Dockerfile) with docker-compose',
      'Local end-to-end run with compose; resolve env/config issues',
      'Create initial GitHub Actions: run tests, build image locally',
    ],
  },
  5: {
    title: 'Logging & Prometheus Metrics',
    tasks: [
      'Add structured logging, correlation IDs across requests',
      'Instrument Prometheus metrics (request latency histogram, error counter)',
      'Create a basic Grafana dashboard with 3 panels',
    ],
  },
  6: {
    title: 'ML Model Training & /predict Endpoint',
    tasks: [
      'Train small model (scikit-learn or tiny PyTorch)',
      'Implement /predict endpoint: input validation, model loading',
      'Add caching for model predictions (cache by input signature)',
    ],
  },
  7: {
    title: 'Testing & Health Checks',
    tasks: [
      'Add retry/backoff and idempotency for MQ consumers',
      'Create integration tests for /predict (cached vs uncached)',
      'Add healthcheck and readiness probe endpoints',
    ],
  },
  8: {
    title: 'CI/CD Final & Deployment',
    tasks: [
      'Finalize CI/CD: GH Actions pipeline (tests → build → push)',
      'Deploy to cloud VM or managed container host',
      'Add 2–3 alerts (high error rate, latency spike, low disk)',
    ],
  },
  9: {
    title: 'DSA Intensive',
    tasks: [
      'DSA intensive: timed practice sessions (arrays, strings, recursion, basic trees)',
      'Quick OS & networking skim (graceful shutdown, TCP handshake)',
    ],
  },
  10: {
    title: 'DSA Continue & Performance Review',
    tasks: [
      'Continue DSA (graphs, DP basics) + mock interview practice',
      'Performance review of project: run load test, find bottleneck',
    ],
  },
  11: {
    title: 'Documentation & Demo',
    tasks: [
      'Finalize README and architecture diagram',
      'Create 3–5 minute demo video walking through the project',
      'Prepare 3 concise explanations for interview',
    ],
  },
  12: {
    title: 'Final Prep & Interviews',
    tasks: [
      'Continue DSA + live interviews / applications',
      'Polish CV, attach project link and demo',
      'Run final mock interviews',
    ],
  },
};

export function TimelinePage({
  data,
  onUpdateData,
  onPushUndo,
  undoStackLength,
  onUndo,
}: TimelinePageProps) {
  const [selectedWeek, setSelectedWeek] = useState<number | null>(null);
  const [showShiftDialog, setShowShiftDialog] = useState(false);
  const [shiftDirection, setShiftDirection] = useState<'forward' | 'backward'>('forward');

  const stats = useMemo(() => {
    const completedWeeks = data.timeline.weeks.filter((w) => w.completed).length;
    return {
      completedWeeks,
      totalWeeks: data.timeline.weeks.length,
      percentage: Math.round((completedWeeks / data.timeline.weeks.length) * 100),
    };
  }, [data.timeline.weeks]);

  const toggleWeek = (weekNumber: number) => {
    const week = data.timeline.weeks.find((w) => w.weekNumber === weekNumber);
    if (week) {
      onPushUndo({
        type: 'toggle_week',
        timestamp: new Date().toISOString(),
        data: { weekNumber, completed: week.completed },
      });
    }

    onUpdateData((prev) => ({
      ...prev,
      timeline: {
        ...prev.timeline,
        weeks: prev.timeline.weeks.map((w) =>
          w.weekNumber === weekNumber ? { ...w, completed: !w.completed } : w
        ),
      },
    }));
  };

  const markAllPreviousComplete = (upToWeek: number) => {
    const updates: { weekNumber: number; completed: boolean }[] = [];
    
    data.timeline.weeks.forEach((w) => {
      if (w.weekNumber < upToWeek && !w.completed) {
        updates.push({ weekNumber: w.weekNumber, completed: w.completed });
      }
    });

    if (updates.length > 0) {
      onPushUndo({
        type: 'bulk_complete',
        timestamp: new Date().toISOString(),
        data: { weeks: updates },
      });

      onUpdateData((prev) => ({
        ...prev,
        timeline: {
          ...prev.timeline,
          weeks: prev.timeline.weeks.map((w) =>
            w.weekNumber < upToWeek ? { ...w, completed: true } : w
          ),
        },
      }));
    }
  };

  const shiftTimeline = (direction: 'forward' | 'backward') => {
    onPushUndo({
      type: 'shift_timeline',
      timestamp: new Date().toISOString(),
      data: { 
        startDate: data.timeline.startDate,
        direction,
      },
    });

    const currentDate = new Date(data.timeline.startDate);
    const newDate = new Date(currentDate);
    
    if (direction === 'forward') {
      newDate.setDate(newDate.getDate() + 7);
    } else {
      newDate.setDate(newDate.getDate() - 7);
    }

    onUpdateData((prev) => ({
      ...prev,
      timeline: {
        ...prev.timeline,
        startDate: newDate.toISOString().split('T')[0],
      },
    }));
    
    setShowShiftDialog(false);
  };

  const getWeekStatus = (week: TimelineWeek) => {
    if (week.completed) return 'completed';
    const currentWeek = data.timeline.weeks.findIndex((w) => !w.completed) + 1;
    if (week.weekNumber === currentWeek) return 'current';
    return 'upcoming';
  };

  const formatDate = (weekNumber: number) => {
    const startDate = new Date(data.timeline.startDate);
    const weekStart = new Date(startDate);
    weekStart.setDate(weekStart.getDate() + (weekNumber - 1) * 7);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);
    
    const format = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    return `${format(weekStart)} - ${format(weekEnd)}`;
  };

  return (
    <div className="space-y-4 p-4 md:p-6">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 id="main-content" className="text-xl font-semibold">12-Week Timeline</h1>
        <div className="flex items-center gap-2">
          <Badge className="text-xs bg-primary/20 text-primary">
            {stats.completedWeeks}/{stats.totalWeeks} weeks
          </Badge>
          {undoStackLength > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={onUndo}
              className="h-7 text-xs"
              aria-label="Undo last action"
            >
              <Undo2 className="h-3 w-3 mr-1" aria-hidden="true" />
              Undo
            </Button>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      <Card className="compact-card">
        <CardContent className="p-0">
          <div className="flex items-center gap-3">
            <Progress value={stats.percentage} className="flex-1 h-2" aria-label={`${stats.percentage}% complete`} />
            <span className="text-xs text-muted-foreground w-10">{stats.percentage}%</span>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Started: {new Date(data.timeline.startDate).toLocaleDateString()}
          </p>
        </CardContent>
      </Card>

      {/* Timeline Shift Controls */}
      <Card className="compact-card">
        <CardHeader className="p-0 pb-2">
          <CardTitle className="text-sm">Timeline Adjustment</CardTitle>
          <CardDescription className="text-xs">Shift the entire timeline forward or backward</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setShiftDirection('backward');
                setShowShiftDialog(true);
              }}
              className="h-8 text-xs"
            >
              <ArrowLeft className="h-3 w-3 mr-1" aria-hidden="true" />
              -1 Week
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setShiftDirection('forward');
                setShowShiftDialog(true);
              }}
              className="h-8 text-xs"
            >
              +1 Week
              <ArrowRight className="h-3 w-3 ml-1" aria-hidden="true" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Month Sections */}
      {monthThemes.map((month) => (
        <div key={month.month} className="space-y-2">
          <div className="flex items-center gap-2 px-1">
            <Badge variant="outline" className="text-xs">Month {month.month}</Badge>
            <span className="text-sm font-medium">{month.title}</span>
          </div>
          <p className="text-xs text-muted-foreground px-1">{month.description}</p>
          
          <div className="grid gap-2">
            {data.timeline.weeks
              .filter((w) => w.month === month.month)
              .map((week) => {
                const status = getWeekStatus(week);
                const details = weekDetails[week.weekNumber];
                
                return (
                  <Card
                    key={week.weekNumber}
                    className={`compact-card cursor-pointer transition-all ${
                      status === 'completed' 
                        ? 'border-green-500/30 bg-green-500/5' 
                        : status === 'current'
                        ? 'border-primary/50 bg-primary/5'
                        : ''
                    }`}
                    onClick={() => setSelectedWeek(selectedWeek === week.weekNumber ? null : week.weekNumber)}
                    role="button"
                    aria-expanded={selectedWeek === week.weekNumber}
                    aria-label={`Week ${week.weekNumber}: ${week.theme}`}
                  >
                    <div className="flex items-start gap-3">
                      <div onClick={(e) => e.stopPropagation()}>
                        <Checkbox
                          checked={week.completed}
                          onCheckedChange={() => toggleWeek(week.weekNumber)}
                          className="mt-0.5"
                          aria-label={`Mark week ${week.weekNumber} as ${week.completed ? 'incomplete' : 'complete'}`}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-medium">Week {week.weekNumber}</span>
                          <span className="text-xs text-muted-foreground">•</span>
                          <span className="text-xs text-muted-foreground">
                            {formatDate(week.weekNumber)}
                          </span>
                          {status === 'current' && (
                            <Badge className="text-[10px] px-1.5 py-0 h-4 bg-primary/20 text-primary">
                              Current
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">{week.theme}</p>
                        
                        {selectedWeek === week.weekNumber && details && (
                          <div className="mt-3 pl-2 border-l-2 border-primary/30 space-y-1">
                            {details.tasks.map((task, idx) => (
                              <div key={idx} className="flex items-start gap-2 text-xs">
                                {week.completed ? (
                                  <CheckCircle2 className="h-3 w-3 text-green-500 mt-0.5 shrink-0" aria-hidden="true" />
                                ) : (
                                  <Circle className="h-3 w-3 text-muted-foreground mt-0.5 shrink-0" aria-hidden="true" />
                                )}
                                <span className={week.completed ? 'text-muted-foreground line-through' : ''}>
                                  {task}
                                </span>
                              </div>
                            ))}
                            {!week.completed && week.weekNumber > 1 && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  markAllPreviousComplete(week.weekNumber);
                                }}
                                className="h-6 text-[10px] mt-2"
                              >
                                Mark Previous Complete
                              </Button>
                            )}
                          </div>
                        )}
                      </div>
                      <div className="shrink-0">
                        {status === 'completed' ? (
                          <CheckCircle2 className="h-4 w-4 text-green-500" aria-hidden="true" />
                        ) : status === 'current' ? (
                          <Circle className="h-4 w-4 text-primary" aria-hidden="true" />
                        ) : (
                          <Circle className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                        )}
                      </div>
                    </div>
                  </Card>
                );
              })}
          </div>
        </div>
      ))}

      {/* Shift Confirmation Dialog */}
      <Dialog open={showShiftDialog} onOpenChange={setShowShiftDialog}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-lg flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-yellow-500" aria-hidden="true" />
              Shift Timeline
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to shift the timeline {shiftDirection} by 1 week? 
              This will adjust the start date.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setShowShiftDialog(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={() => shiftTimeline(shiftDirection)}>
              Shift {shiftDirection === 'forward' ? 'Forward' : 'Backward'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
