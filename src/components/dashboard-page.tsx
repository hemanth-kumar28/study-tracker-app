'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { ChecklistItem, TimelineWeek, AppData } from '@/lib/types';
import { 
  CheckCircle2, 
  Clock, 
  TrendingUp, 
  Target,
  AlertCircle,
  BarChart3
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts';
import { useMemo } from 'react';

interface DashboardProps {
  data: AppData;
}

function formatDuration(seconds: number): string {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  if (hrs > 0) {
    return `${hrs}h ${mins}m`;
  }
  return `${mins}m`;
}

function getCategoryStats(items: ChecklistItem[]) {
  const stats: Record<string, { total: number; completed: number; timeSpent: number }> = {};
  
  items.forEach((item) => {
    if (!stats[item.category]) {
      stats[item.category] = { total: 0, completed: 0, timeSpent: 0 };
    }
    stats[item.category].total++;
    if (item.completed) {
      stats[item.category].completed++;
    }
    stats[item.category].timeSpent += item.time_spent_seconds;
  });
  
  return Object.entries(stats).map(([category, stats]) => ({
    category,
    total: stats.total,
    completed: stats.completed,
    percentage: Math.round((stats.completed / stats.total) * 100),
    timeSpent: stats.timeSpent,
  }));
}

export function Dashboard({ data }: DashboardProps) {
  const stats = useMemo(() => {
    const totalItems = data.masterChecklist.length;
    const completedItems = data.masterChecklist.filter((i) => i.completed).length;
    const completionPercentage = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;
    const totalTimeSpent = data.masterChecklist.reduce((sum, item) => sum + item.time_spent_seconds, 0);
    
    const totalSubtasks = data.masterChecklist.reduce((sum, item) => sum + item.subtasks.length, 0);
    const completedSubtasks = data.masterChecklist.reduce(
      (sum, item) => sum + item.subtasks.filter((s) => s.completed).length,
      0
    );
    
    const completedWeeks = data.timeline.weeks.filter((w) => w.completed).length;
    
    const categoryStats = getCategoryStats(data.masterChecklist);
    
    // Calculate burn-down data
    const weeksRemaining = data.timeline.weeks.length - completedWeeks;
    const tasksRemaining = totalItems - completedItems;
    
    const burnDownData = data.timeline.weeks.map((week, index) => {
      const weeksLeft = data.timeline.weeks.length - index;
      const idealRemaining = Math.max(0, totalItems - (totalItems / data.timeline.weeks.length) * (index + 1));
      return {
        week: `W${week.weekNumber}`,
        ideal: Math.round(idealRemaining),
        actual: index < completedWeeks ? 0 : tasksRemaining,
      };
    });

    // Weekly progress data
    const weeklyProgressData = data.timeline.weeks.map((week) => ({
      week: `W${week.weekNumber}`,
      progress: week.completed ? 100 : 0,
    }));

    return {
      totalItems,
      completedItems,
      completionPercentage,
      totalTimeSpent,
      totalSubtasks,
      completedSubtasks,
      completedWeeks,
      totalWeeks: data.timeline.weeks.length,
      categoryStats,
      burnDownData,
      weeklyProgressData,
      weeksRemaining,
      tasksRemaining,
    };
  }, [data]);

  return (
    <div className="space-y-4 p-4 md:p-6">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      
      <div className="flex items-center justify-between">
        <h1 id="main-content" className="text-xl font-semibold">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Last updated: {new Date(data.metadata.lastModified).toLocaleDateString()}
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3" role="region" aria-label="Progress summary">
        <Card className="compact-card">
          <CardHeader className="p-0 pb-2">
            <CardDescription className="text-xs">Overall Progress</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-500" aria-hidden="true" />
              <span className="text-2xl font-bold">{stats.completionPercentage}%</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {stats.completedItems} of {stats.totalItems} tasks
            </p>
          </CardContent>
        </Card>

        <Card className="compact-card">
          <CardHeader className="p-0 pb-2">
            <CardDescription className="text-xs">Time Spent</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-blue-500" aria-hidden="true" />
              <span className="text-2xl font-bold">{formatDuration(stats.totalTimeSpent)}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Total tracked time
            </p>
          </CardContent>
        </Card>

        <Card className="compact-card">
          <CardHeader className="p-0 pb-2">
            <CardDescription className="text-xs">Subtasks</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-yellow-500" aria-hidden="true" />
              <span className="text-2xl font-bold">{stats.completedSubtasks}/{stats.totalSubtasks}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Subtasks completed
            </p>
          </CardContent>
        </Card>

        <Card className="compact-card">
          <CardHeader className="p-0 pb-2">
            <CardDescription className="text-xs">Timeline</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-purple-500" aria-hidden="true" />
              <span className="text-2xl font-bold">{stats.completedWeeks}/{stats.totalWeeks}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Weeks completed
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Progress Bar */}
      <Card className="compact-card">
        <CardHeader className="p-0 pb-2">
          <CardTitle className="text-sm">Overall Completion</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Progress value={stats.completionPercentage} className="h-2" aria-label={`${stats.completionPercentage}% complete`} />
          <p className="text-xs text-muted-foreground mt-2">
            {stats.tasksRemaining} tasks remaining across {stats.weeksRemaining} weeks
          </p>
        </CardContent>
      </Card>

      {/* Charts */}
      <div className="grid md:grid-cols-2 gap-4">
        {/* Burn-down Chart */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <BarChart3 className="h-4 w-4" aria-hidden="true" />
              Burn-down Chart
            </CardTitle>
            <CardDescription className="text-xs">Tasks remaining vs weeks</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stats.burnDownData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(1 0 0 / 10%)" />
                  <XAxis 
                    dataKey="week" 
                    tick={{ fontSize: 10, fill: 'oklch(0.65 0.01 260)' }}
                    stroke="oklch(1 0 0 / 20%)"
                  />
                  <YAxis 
                    tick={{ fontSize: 10, fill: 'oklch(0.65 0.01 260)' }}
                    stroke="oklch(1 0 0 / 20%)"
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'oklch(0.16 0.01 260)',
                      border: '1px solid oklch(1 0 0 / 20%)',
                      borderRadius: '4px',
                      fontSize: '12px'
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="ideal" 
                    stroke="oklch(0.65 0.01 260)" 
                    strokeDasharray="5 5"
                    dot={false}
                    name="Ideal"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="actual" 
                    stroke="oklch(0.7 0.15 200)" 
                    dot={{ r: 3 }}
                    name="Actual"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Category Progress */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Progress by Category</CardTitle>
            <CardDescription className="text-xs">Completion rate per topic</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.categoryStats.slice(0, 8)} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(1 0 0 / 10%)" />
                  <XAxis 
                    type="number" 
                    domain={[0, 100]}
                    tick={{ fontSize: 10, fill: 'oklch(0.65 0.01 260)' }}
                    stroke="oklch(1 0 0 / 20%)"
                  />
                  <YAxis 
                    type="category" 
                    dataKey="category" 
                    width={80}
                    tick={{ fontSize: 9, fill: 'oklch(0.65 0.01 260)' }}
                    stroke="oklch(1 0 0 / 20%)"
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'oklch(0.16 0.01 260)',
                      border: '1px solid oklch(1 0 0 / 20%)',
                      borderRadius: '4px',
                      fontSize: '12px'
                    }}
                    formatter={(value: number) => [`${value}%`, 'Progress']}
                  />
                  <Bar 
                    dataKey="percentage" 
                    fill="oklch(0.7 0.15 200)" 
                    radius={[0, 4, 4, 0]}
                    name="Progress"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Category Details */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Category Details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="max-h-64 overflow-y-auto">
            <table className="w-full text-sm" role="table" aria-label="Category details">
              <thead className="sticky top-0 bg-card">
                <tr className="border-b border-border/50">
                  <th className="text-left py-2 text-xs font-medium text-muted-foreground">Category</th>
                  <th className="text-center py-2 text-xs font-medium text-muted-foreground">Progress</th>
                  <th className="text-center py-2 text-xs font-medium text-muted-foreground">Time</th>
                </tr>
              </thead>
              <tbody>
                {stats.categoryStats.map((cat) => (
                  <tr key={cat.category} className="border-b border-border/30">
                    <td className="py-2 text-xs">{cat.category}</td>
                    <td className="py-2 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <Progress value={cat.percentage} className="w-16 h-1.5" aria-label={`${cat.percentage}% complete`} />
                        <span className="text-xs text-muted-foreground w-8">{cat.percentage}%</span>
                      </div>
                    </td>
                    <td className="py-2 text-center text-xs text-muted-foreground">
                      {formatDuration(cat.timeSpent)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Quick Stats */}
      {stats.tasksRemaining > 0 && (
        <Card className="border-yellow-500/30 bg-yellow-500/5">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-4 w-4 text-yellow-500 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-sm font-medium">Keep Going!</p>
                <p className="text-xs text-muted-foreground">
                  You have {stats.tasksRemaining} tasks remaining. Focus on completing items in categories with lower progress rates.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {stats.completionPercentage === 100 && (
        <Card className="border-green-500/30 bg-green-500/5">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-sm font-medium">Congratulations!</p>
                <p className="text-xs text-muted-foreground">
                  You&apos;ve completed all tasks in your checklist. Great work on your learning journey!
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
