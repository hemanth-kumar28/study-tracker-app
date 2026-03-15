'use client';

import { useState, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { AppData, Settings, UndoAction } from '@/lib/types';
import {
  downloadFile,
  exportAsJSON,
  importFromJSON,
  exportChecklistAsCSV,
  exportTimelineAsCSV,
  clearAllData,
} from '@/lib/storage';
import { createInitialData } from '@/lib/seeded-data';
import { 
  Download, 
  Upload, 
  Trash2, 
  RotateCcw, 
  FileJson, 
  FileSpreadsheet,
  AlertTriangle,
  CheckCircle2,
  Settings as SettingsIcon,
  BarChart3
} from 'lucide-react';

interface SettingsPageProps {
  data: AppData;
  settings: Settings;
  onUpdateSettings: (settings: Settings) => void;
  onResetData: () => void;
  onImportData: (data: AppData) => void;
}

export function SettingsPage({
  data,
  settings,
  onUpdateSettings,
  onResetData,
  onImportData,
}: SettingsPageProps) {
  const [showResetDialog, setShowResetDialog] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [importSuccess, setImportSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExportJSON = () => {
    const jsonContent = exportAsJSON(data);
    const filename = `study-tracker-backup-${new Date().toISOString().split('T')[0]}.json`;
    downloadFile(jsonContent, filename, 'application/json');
  };

  const handleExportChecklistCSV = () => {
    const csvContent = exportChecklistAsCSV(data);
    const filename = `checklist-${new Date().toISOString().split('T')[0]}.csv`;
    downloadFile(csvContent, filename, 'text/csv');
  };

  const handleExportTimelineCSV = () => {
    const csvContent = exportTimelineAsCSV(data);
    const filename = `timeline-${new Date().toISOString().split('T')[0]}.csv`;
    downloadFile(csvContent, filename, 'text/csv');
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const importedData = importFromJSON(content);
        
        if (importedData) {
          onImportData(importedData);
          setImportSuccess(true);
          setImportError(null);
          setTimeout(() => setImportSuccess(false), 3000);
        } else {
          setImportError('Invalid file format. Please select a valid backup JSON file.');
        }
      } catch {
        setImportError('Failed to read the file. Please try again.');
      }
    };
    reader.readAsText(file);
    
    // Reset input
    event.target.value = '';
  };

  const handleReset = () => {
    onResetData();
    setShowResetDialog(false);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <div className="space-y-4 p-4 md:p-6">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <div className="flex items-center gap-2">
        <SettingsIcon className="h-5 w-5 text-primary" aria-hidden="true" />
        <h1 id="main-content" className="text-xl font-semibold">Settings</h1>
      </div>

      {/* Data Statistics */}
      <Card className="compact-card">
        <CardHeader className="p-0 pb-2">
          <CardTitle className="text-sm">Data Overview</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <span className="text-muted-foreground">Created:</span>
              <span className="ml-2">{formatDate(data.metadata.createdAt)}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Modified:</span>
              <span className="ml-2">{formatDate(data.metadata.lastModified)}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Checklist Items:</span>
              <span className="ml-2">{data.masterChecklist.length}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Timeline Weeks:</span>
              <span className="ml-2">{data.timeline.weeks.length}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Display Settings */}
      <Card className="compact-card">
        <CardHeader className="p-0 pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <BarChart3 className="h-4 w-4" aria-hidden="true" />
            Display Settings
          </CardTitle>
          <CardDescription className="text-xs">Customize your dashboard view</CardDescription>
        </CardHeader>
        <CardContent className="p-0 space-y-3">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="advanced-metrics" className="text-sm">Advanced Metrics</Label>
              <p className="text-xs text-muted-foreground">
                Show detailed analytics and burn-down charts
              </p>
            </div>
            <Switch
              id="advanced-metrics"
              checked={settings.showAdvancedMetrics}
              onCheckedChange={(checked) => 
                onUpdateSettings({ ...settings, showAdvancedMetrics: checked })
              }
              aria-label="Toggle advanced metrics display"
            />
          </div>
        </CardContent>
      </Card>

      {/* Export Section */}
      <Card className="compact-card">
        <CardHeader className="p-0 pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <Download className="h-4 w-4" aria-hidden="true" />
            Export Data
          </CardTitle>
          <CardDescription className="text-xs">
            Download your data for backup or external use
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="space-y-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportJSON}
              className="w-full justify-start h-8"
            >
              <FileJson className="h-4 w-4 mr-2" aria-hidden="true" />
              Export as JSON (Full Backup)
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportChecklistCSV}
              className="w-full justify-start h-8"
            >
              <FileSpreadsheet className="h-4 w-4 mr-2" aria-hidden="true" />
              Export Checklist as CSV
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportTimelineCSV}
              className="w-full justify-start h-8"
            >
              <FileSpreadsheet className="h-4 w-4 mr-2" aria-hidden="true" />
              Export Timeline as CSV
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Import Section */}
      <Card className="compact-card">
        <CardHeader className="p-0 pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <Upload className="h-4 w-4" aria-hidden="true" />
            Import Data
          </CardTitle>
          <CardDescription className="text-xs">
            Restore from a previous backup
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleFileChange}
            className="hidden"
            aria-label="Select backup file to import"
          />
          <Button
            variant="outline"
            size="sm"
            onClick={handleImportClick}
            className="w-full h-8"
          >
            <Upload className="h-4 w-4 mr-2" aria-hidden="true" />
            Import from JSON Backup
          </Button>
          
          {importError && (
            <div className="mt-2 p-2 rounded bg-destructive/10 text-destructive text-xs flex items-start gap-2">
              <AlertTriangle className="h-3 w-3 mt-0.5 shrink-0" aria-hidden="true" />
              <span>{importError}</span>
            </div>
          )}
          
          {importSuccess && (
            <div className="mt-2 p-2 rounded bg-green-500/10 text-green-500 text-xs flex items-start gap-2">
              <CheckCircle2 className="h-3 w-3 mt-0.5 shrink-0" aria-hidden="true" />
              <span>Data imported successfully!</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Reset Section */}
      <Card className="compact-card border-destructive/30">
        <CardHeader className="p-0 pb-2">
          <CardTitle className="text-sm flex items-center gap-2 text-destructive">
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Danger Zone
          </CardTitle>
          <CardDescription className="text-xs">
            Irreversible actions - proceed with caution
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <AlertDialog open={showResetDialog} onOpenChange={setShowResetDialog}>
            <AlertDialogTrigger asChild>
              <Button
                variant="destructive"
                size="sm"
                className="w-full h-8"
              >
                <RotateCcw className="h-4 w-4 mr-2" aria-hidden="true" />
                Reset to Default Plan
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-destructive" aria-hidden="true" />
                  Reset All Data?
                </AlertDialogTitle>
                <AlertDialogDescription>
                  <span className="block">
                    This will <strong>permanently delete</strong> all your progress, time tracking, 
                    and custom modifications.
                  </span>
                  <span className="block mt-2">
                    The app will be restored to the original seeded Master Checklist and 12-week timeline.
                  </span>
                  <span className="block mt-2 text-xs text-muted-foreground">
                    Consider exporting your data first if you want to keep a backup.
                  </span>
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleReset}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  Reset Everything
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardContent>
      </Card>

      {/* About Section */}
      <Card className="compact-card">
        <CardHeader className="p-0 pb-2">
          <CardTitle className="text-sm">About</CardTitle>
        </CardHeader>
        <CardContent className="p-0 text-xs text-muted-foreground space-y-1">
          <p>Study Tracker v{data.metadata.version}</p>
          <p>A compact, offline-first personal study and project checklist manager.</p>
          <p className="text-[10px] pt-2">
            All data is stored locally in your browser&apos;s localStorage. 
            No data is sent to any server.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
