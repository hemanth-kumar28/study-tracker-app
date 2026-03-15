'use client';

import { Button } from '@/components/ui/button';
import { Play, Square, Clock } from 'lucide-react';
import { useEffect, useState, useRef, useMemo } from 'react';

interface TaskTimerProps {
  taskId: string;
  taskTitle: string;
  isRunning: boolean;
  startTime: number | null;
  currentSpent: number;
  onStart: () => void;
  onStop: (elapsedSeconds: number) => void;
}

function formatDuration(seconds: number): string {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  
  if (hrs > 0) {
    return `${hrs}h ${mins}m ${secs}s`;
  }
  if (mins > 0) {
    return `${mins}m ${secs}s`;
  }
  return `${secs}s`;
}

export function TaskTimer({ 
  taskId, 
  taskTitle, 
  isRunning, 
  startTime, 
  currentSpent,
  onStart, 
  onStop 
}: TaskTimerProps) {
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const mountedRef = useRef(false);

  // Use initial elapsed value based on timer state
  const initialElapsed = useMemo(() => {
    if (isRunning && startTime) {
      return Math.floor((Date.now() - startTime) / 1000);
    }
    return 0;
  }, [isRunning, startTime]);

  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      setElapsed(initialElapsed);
    }
  }, [initialElapsed]);

  useEffect(() => {
    if (isRunning && startTime) {
      intervalRef.current = setInterval(() => {
        setElapsed(Math.floor((Date.now() - startTime) / 1000));
      }, 1000);
      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
      };
    }
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isRunning, startTime]);

  const handleToggle = () => {
    if (isRunning) {
      onStop(elapsed);
      setElapsed(0);
    } else {
      onStart();
    }
  };

  return (
    <div className="flex items-center gap-2">
      <Button
        variant={isRunning ? 'destructive' : 'outline'}
        size="sm"
        onClick={handleToggle}
        className="h-7 px-2"
        aria-label={isRunning ? `Stop timer for ${taskTitle}` : `Start timer for ${taskTitle}`}
      >
        {isRunning ? (
          <Square className="h-3 w-3" aria-hidden="true" />
        ) : (
          <Play className="h-3 w-3" aria-hidden="true" />
        )}
      </Button>
      <div className="flex items-center gap-1 text-xs text-muted-foreground">
        <Clock className="h-3 w-3" aria-hidden="true" />
        <span className="font-mono">
          {isRunning ? formatDuration(elapsed) : formatDuration(currentSpent)}
        </span>
      </div>
    </div>
  );
}
