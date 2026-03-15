'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ChecklistItem, SubTask, AppData, UndoAction } from '@/lib/types';
import { TaskTimer } from './task-timer';
import { 
  ChevronDown, 
  ChevronRight, 
  Search, 
  ExternalLink, 
  Undo2, 
  Check,
  X,
  Clock,
  Edit,
  ChevronUp,
  ChevronDown as ChevronDownIcon
} from 'lucide-react';
import { generateId } from '@/lib/seeded-data';

interface ChecklistPageProps {
  data: AppData;
  timerTaskId: string | null;
  timerStartTime: number | null;
  timerIsRunning: boolean;
  onUpdateData: (updater: (prev: AppData) => AppData) => void;
  onPushUndo: (action: UndoAction) => void;
  onToggleTimer: (taskId: string | null) => void;
  undoStackLength: number;
  onUndo: () => void;
}

function formatDuration(seconds: number): string {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  if (hrs > 0) return `${hrs}h ${mins}m`;
  if (mins > 0) return `${mins}m`;
  return '0m';
}

export function ChecklistPage({ 
  data, 
  timerTaskId, 
  timerStartTime, 
  timerIsRunning,
  onUpdateData, 
  onPushUndo,
  onToggleTimer,
  undoStackLength,
  onUndo
}: ChecklistPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  const [editingItem, setEditingItem] = useState<ChecklistItem | null>(null);
  const [showCompleted, setShowCompleted] = useState(true);

  const categories = useMemo(() => {
    const cats = new Set(data.masterChecklist.map((item) => item.category));
    return Array.from(cats);
  }, [data.masterChecklist]);

  const filteredItems = useMemo(() => {
    return data.masterChecklist.filter((item) => {
      const matchesSearch = 
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.category.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory = categoryFilter === 'all' || item.category === categoryFilter;
      const matchesStatus = 
        statusFilter === 'all' || 
        (statusFilter === 'completed' && item.completed) ||
        (statusFilter === 'pending' && !item.completed);
      
      return matchesSearch && matchesCategory && matchesStatus;
    }).sort((a, b) => a.order - b.order);
  }, [data.masterChecklist, searchQuery, categoryFilter, statusFilter]);

  const stats = useMemo(() => {
    const total = filteredItems.length;
    const completed = filteredItems.filter((i) => i.completed).length;
    return { total, completed, percentage: total > 0 ? Math.round((completed / total) * 100) : 0 };
  }, [filteredItems]);

  const toggleItem = (itemId: string) => {
    const item = data.masterChecklist.find((i) => i.id === itemId);
    if (item) {
      onPushUndo({
        type: 'toggle_item',
        timestamp: new Date().toISOString(),
        data: { itemId, completed: item.completed },
      });
    }
    
    onUpdateData((prev) => ({
      ...prev,
      masterChecklist: prev.masterChecklist.map((item) =>
        item.id === itemId ? { ...item, completed: !item.completed } : item
      ),
    }));
  };

  const toggleSubtask = (itemId: string, subtaskId: string) => {
    const item = data.masterChecklist.find((i) => i.id === itemId);
    const subtask = item?.subtasks.find((s) => s.id === subtaskId);
    if (subtask) {
      onPushUndo({
        type: 'toggle_subtask',
        timestamp: new Date().toISOString(),
        data: { itemId, subtaskId, completed: subtask.completed },
      });
    }

    onUpdateData((prev) => ({
      ...prev,
      masterChecklist: prev.masterChecklist.map((item) =>
        item.id === itemId
          ? {
              ...item,
              subtasks: item.subtasks.map((st) =>
                st.id === subtaskId ? { ...st, completed: !st.completed } : st
              ),
            }
          : item
      ),
    }));
  };

  const handleStartTimer = (taskId: string) => {
    onToggleTimer(taskId);
  };

  const handleStopTimer = (taskId: string, elapsedSeconds: number) => {
    onToggleTimer(null);
    onUpdateData((prev) => ({
      ...prev,
      masterChecklist: prev.masterChecklist.map((item) =>
        item.id === taskId
          ? { ...item, time_spent_seconds: item.time_spent_seconds + elapsedSeconds }
          : item
      ),
    }));
  };

  const toggleExpand = (itemId: string) => {
    setExpandedItems((prev) => {
      const next = new Set(prev);
      if (next.has(itemId)) {
        next.delete(itemId);
      } else {
        next.add(itemId);
      }
      return next;
    });
  };

  const moveItem = (itemId: string, direction: 'up' | 'down') => {
    const items = [...data.masterChecklist].sort((a, b) => a.order - b.order);
    const index = items.findIndex((i) => i.id === itemId);
    
    if (direction === 'up' && index > 0) {
      [items[index], items[index - 1]] = [items[index - 1], items[index]];
    } else if (direction === 'down' && index < items.length - 1) {
      [items[index], items[index + 1]] = [items[index + 1], items[index]];
    }
    
    onPushUndo({
      type: 'reorder',
      timestamp: new Date().toISOString(),
      data: { items: data.masterChecklist.map((i) => ({ id: i.id, order: i.order })) },
    });
    
    onUpdateData((prev) => ({
      ...prev,
      masterChecklist: items.map((item, idx) => ({ ...item, order: idx })),
    }));
  };

  const handleEditSave = (updatedItem: ChecklistItem) => {
    onUpdateData((prev) => ({
      ...prev,
      masterChecklist: prev.masterChecklist.map((item) =>
        item.id === updatedItem.id ? updatedItem : item
      ),
    }));
    setEditingItem(null);
  };

  const bulkComplete = (itemIds: string[]) => {
    onPushUndo({
      type: 'bulk_complete',
      timestamp: new Date().toISOString(),
      data: { itemIds, completed: false },
    });
    
    onUpdateData((prev) => ({
      ...prev,
      masterChecklist: prev.masterChecklist.map((item) =>
        itemIds.includes(item.id) ? { ...item, completed: true } : item
      ),
    }));
  };

  const markAllComplete = () => {
    const pendingIds = filteredItems.filter((i) => !i.completed).map((i) => i.id);
    if (pendingIds.length > 0) {
      bulkComplete(pendingIds);
    }
  };

  return (
    <div className="space-y-4 p-4 md:p-6">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 id="main-content" className="text-xl font-semibold">Master Checklist</h1>
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="text-xs">
            {stats.completed}/{stats.total} completed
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

      {/* Filters */}
      <Card className="compact-card">
        <CardContent className="p-0">
          <div className="flex flex-wrap gap-2">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input
                placeholder="Search tasks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-8 pl-8 text-sm"
                aria-label="Search tasks"
              />
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-[160px] h-8 text-sm" aria-label="Filter by category">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[120px] h-8 text-sm" aria-label="Filter by status">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
              </SelectContent>
            </Select>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setShowCompleted(!showCompleted)}
              className="h-8 text-sm"
            >
              {showCompleted ? 'Hide' : 'Show'} Completed
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Progress */}
      <div className="flex items-center gap-3">
        <Progress value={stats.percentage} className="flex-1 h-1.5" aria-label={`${stats.percentage}% complete`} />
        <span className="text-xs text-muted-foreground w-10">{stats.percentage}%</span>
        <Button
          variant="outline"
          size="sm"
          onClick={markAllComplete}
          className="h-7 text-xs"
          disabled={filteredItems.filter((i) => !i.completed).length === 0}
        >
          <Check className="h-3 w-3 mr-1" aria-hidden="true" />
          Complete All
        </Button>
      </div>

      {/* Checklist Items */}
      <ScrollArea className="h-[calc(100vh-320px)]">
        <div className="space-y-1" role="list" aria-label="Checklist items">
          {filteredItems
            .filter((item) => showCompleted || !item.completed)
            .map((item) => {
              const isExpanded = expandedItems.has(item.id);
              const subtaskProgress = item.subtasks.length > 0
                ? Math.round((item.subtasks.filter((s) => s.completed).length / item.subtasks.length) * 100)
                : null;

              return (
                <Card 
                  key={item.id} 
                  className={`compact-card transition-all ${item.completed ? 'opacity-60' : ''}`}
                  role="listitem"
                >
                  <Collapsible open={isExpanded} onOpenChange={() => toggleExpand(item.id)}>
                    <div className="flex items-start gap-2">
                      <Checkbox
                        checked={item.completed}
                        onCheckedChange={() => toggleItem(item.id)}
                        className="mt-0.5"
                        aria-label={`Mark ${item.title} as ${item.completed ? 'incomplete' : 'complete'}`}
                      />
                      <div className="flex-1 min-w-0">
                        <CollapsibleTrigger className="flex items-start gap-1 w-full text-left">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className={`text-sm font-medium ${item.completed ? 'line-through text-muted-foreground' : ''}`}>
                                {item.title}
                              </span>
                              <Badge variant="outline" className="text-[10px] px-1 py-0 h-4">
                                {item.category}
                              </Badge>
                              {subtaskProgress !== null && (
                                <Badge variant="secondary" className="text-[10px] px-1 py-0 h-4">
                                  {subtaskProgress}%
                                </Badge>
                              )}
                            </div>
                            {item.estimate && (
                              <div className="flex items-center gap-2 mt-0.5 text-xs text-muted-foreground">
                                <Clock className="h-3 w-3" aria-hidden="true" />
                                Est: {item.estimate}
                                {item.time_spent_seconds > 0 && (
                                  <span className="text-primary">
                                    • Tracked: {formatDuration(item.time_spent_seconds)}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                          {isExpanded ? (
                            <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" aria-hidden="true" />
                          )}
                        </CollapsibleTrigger>
                      </div>
                      
                      {/* Actions */}
                      <div className="flex items-center gap-1 shrink-0">
                        <TaskTimer
                          taskId={item.id}
                          taskTitle={item.title}
                          isRunning={timerIsRunning && timerTaskId === item.id}
                          startTime={timerStartTime}
                          currentSpent={item.time_spent_seconds}
                          onStart={() => handleStartTimer(item.id)}
                          onStop={(elapsed) => handleStopTimer(item.id, elapsed)}
                        />
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 w-7 p-0"
                          onClick={() => setEditingItem(item)}
                          aria-label={`Edit ${item.title}`}
                        >
                          <Edit className="h-3 w-3" aria-hidden="true" />
                        </Button>
                        <div className="flex flex-col">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-4 w-6 p-0"
                            onClick={() => moveItem(item.id, 'up')}
                            aria-label={`Move ${item.title} up`}
                          >
                            <ChevronUp className="h-3 w-3" aria-hidden="true" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-4 w-6 p-0"
                            onClick={() => moveItem(item.id, 'down')}
                            aria-label={`Move ${item.title} down`}
                          >
                            <ChevronDownIcon className="h-3 w-3" aria-hidden="true" />
                          </Button>
                        </div>
                      </div>
                    </div>

                    <CollapsibleContent>
                      <div className="mt-3 pl-6 space-y-2">
                        {item.description && (
                          <p className="text-xs text-muted-foreground">{item.description}</p>
                        )}
                        
                        {/* Subtasks */}
                        {item.subtasks.length > 0 && (
                          <div className="space-y-1">
                            <p className="text-xs font-medium">Subtasks:</p>
                            {item.subtasks.map((subtask) => (
                              <div key={subtask.id} className="flex items-center gap-2">
                                <Checkbox
                                  checked={subtask.completed}
                                  onCheckedChange={() => toggleSubtask(item.id, subtask.id)}
                                  className="h-3.5 w-3.5"
                                  aria-label={`Mark subtask ${subtask.title} as ${subtask.completed ? 'incomplete' : 'complete'}`}
                                />
                                <span className={`text-xs ${subtask.completed ? 'line-through text-muted-foreground' : ''}`}>
                                  {subtask.title}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Resources */}
                        {item.resources.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {item.resources.map((resource, idx) => (
                              <Badge 
                                key={idx} 
                                variant="secondary" 
                                className="text-[10px] px-1.5 py-0.5 cursor-pointer hover:bg-secondary/80"
                                onClick={() => {
                                  const query = encodeURIComponent(resource.keyword || resource.title);
                                  window.open(`https://www.youtube.com/results?search_query=${query}`, '_blank');
                                }}
                              >
                                <ExternalLink className="h-2.5 w-2.5 mr-1" aria-hidden="true" />
                                {resource.title}
                              </Badge>
                            ))}
                          </div>
                        )}

                        {/* Notes */}
                        {item.notes && (
                          <div className="bg-muted/50 rounded p-2">
                            <p className="text-xs font-medium">Notes:</p>
                            <p className="text-xs text-muted-foreground">{item.notes}</p>
                          </div>
                        )}
                      </div>
                    </CollapsibleContent>
                  </Collapsible>
                </Card>
              );
            })}
        </div>
      </ScrollArea>

      {/* Edit Dialog */}
      <Dialog open={!!editingItem} onOpenChange={(open) => !open && setEditingItem(null)}>
        <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-lg">Edit Task</DialogTitle>
            <DialogDescription>Update task details</DialogDescription>
          </DialogHeader>
          {editingItem && (
            <EditTaskForm 
              item={editingItem} 
              onSave={handleEditSave} 
              onCancel={() => setEditingItem(null)} 
            />
          )}
        </DialogContent>
      </Dialog>

      {filteredItems.length === 0 && (
        <div className="text-center py-8 text-muted-foreground text-sm">
          No tasks found matching your filters.
        </div>
      )}
    </div>
  );
}

// Edit Task Form Component
function EditTaskForm({ 
  item, 
  onSave, 
  onCancel 
}: { 
  item: ChecklistItem; 
  onSave: (item: ChecklistItem) => void; 
  onCancel: () => void;
}) {
  const [title, setTitle] = useState(item.title);
  const [description, setDescription] = useState(item.description);
  const [notes, setNotes] = useState(item.notes);
  const [estimate, setEstimate] = useState(item.estimate);
  const [category, setCategory] = useState(item.category);
  const [subtasks, setSubtasks] = useState<SubTask[]>(item.subtasks);
  const [newSubtask, setNewSubtask] = useState('');

  const handleSave = () => {
    onSave({
      ...item,
      title,
      description,
      notes,
      estimate,
      category,
      subtasks,
    });
  };

  const addSubtask = () => {
    if (newSubtask.trim()) {
      setSubtasks([...subtasks, { id: generateId(), title: newSubtask.trim(), completed: false }]);
      setNewSubtask('');
    }
  };

  const removeSubtask = (id: string) => {
    setSubtasks(subtasks.filter((s) => s.id !== id));
  };

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="edit-title" className="text-xs font-medium">Title</label>
        <Input
          id="edit-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="mt-1 h-8"
        />
      </div>
      <div>
        <label htmlFor="edit-category" className="text-xs font-medium">Category</label>
        <Input
          id="edit-category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="mt-1 h-8"
        />
      </div>
      <div>
        <label htmlFor="edit-description" className="text-xs font-medium">Description</label>
        <Textarea
          id="edit-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="mt-1 text-sm"
          rows={2}
        />
      </div>
      <div>
        <label htmlFor="edit-estimate" className="text-xs font-medium">Estimate</label>
        <Input
          id="edit-estimate"
          value={estimate}
          onChange={(e) => setEstimate(e.target.value)}
          className="mt-1 h-8"
          placeholder="e.g., 2h, 30m"
        />
      </div>
      <div>
        <label htmlFor="edit-notes" className="text-xs font-medium">Notes</label>
        <Textarea
          id="edit-notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="mt-1 text-sm"
          rows={2}
        />
      </div>
      <div>
        <label className="text-xs font-medium">Subtasks</label>
        <div className="space-y-1 mt-1">
          {subtasks.map((st) => (
            <div key={st.id} className="flex items-center gap-2">
              <span className="text-xs flex-1">{st.title}</span>
              <Button 
                variant="ghost" 
                size="sm" 
                className="h-6 w-6 p-0"
                onClick={() => removeSubtask(st.id)}
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </Button>
            </div>
          ))}
          <div className="flex gap-2">
            <Input
              value={newSubtask}
              onChange={(e) => setNewSubtask(e.target.value)}
              placeholder="Add subtask..."
              className="h-7 text-sm"
              onKeyDown={(e) => e.key === 'Enter' && addSubtask()}
            />
            <Button variant="outline" size="sm" onClick={addSubtask} className="h-7">
              Add
            </Button>
          </div>
        </div>
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <Button variant="outline" size="sm" onClick={onCancel}>
          Cancel
        </Button>
        <Button size="sm" onClick={handleSave}>
          Save Changes
        </Button>
      </div>
    </div>
  );
}
