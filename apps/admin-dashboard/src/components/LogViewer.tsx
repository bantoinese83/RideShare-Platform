import { Clock, Terminal } from 'lucide-react';
import type { LogMessage } from '@ride-share/shared';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { LogLevelFilter } from '@/hooks/useLogs';
import { cn } from '@/lib/utils';

interface LogViewerProps {
  logs: LogMessage[];
  loading: boolean;
  error: string | null;
  levelFilter: LogLevelFilter;
  onLevelFilterChange: (level: LogLevelFilter) => void;
}

export function LogViewer({
  logs,
  loading,
  error,
  levelFilter,
  onLevelFilterChange,
}: LogViewerProps) {

  if (error) {
    return (
      <Card className="overflow-hidden border-amber-200 bg-amber-50/30 p-12 text-center">
        <p className="text-amber-800">{error}</p>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden bg-slate-900 shadow-xl">
      <div className="flex items-center justify-between gap-4 border-b border-slate-700 bg-slate-800 px-5 py-3">
        <div className="flex items-center gap-2">
          <Terminal className="h-4 w-4 text-slate-400" />
          <span className="text-sm text-slate-400">
            {loading ? 'Loading...' : 'Live activity stream'}
          </span>
        </div>
        <Select value={levelFilter} onValueChange={onLevelFilterChange}>
          <SelectTrigger className="h-8 w-[120px] border-slate-600 bg-slate-700 text-slate-200">
            <SelectValue placeholder="Filter" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All levels</SelectItem>
            <SelectItem value="error">Errors</SelectItem>
            <SelectItem value="warn">Warnings</SelectItem>
            <SelectItem value="info">Info</SelectItem>
            <SelectItem value="debug">Debug</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <ScrollArea className="h-[60vh]">
        <div className="flex flex-col gap-0.5 p-3 font-mono text-sm">
          {logs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-slate-500">
              <Terminal className="mb-3 h-12 w-12 opacity-50" />
              <p>No activity yet</p>
              <p className="mt-1 text-xs">
                Events will appear here as they occur
              </p>
            </div>
          ) : (
            logs.map((log, index) => (
              <div
                key={`${log.timestamp ?? index}-${index}`}
                className={cn(
                  'rounded-md px-3 py-2 transition-colors hover:bg-slate-800',
                  log.level === 'error' && 'text-red-300',
                  log.level === 'warn' && 'text-amber-300',
                  log.level === 'info' && 'text-slate-200',
                  log.level === 'debug' && 'text-slate-400'
                )}
              >
                <div className="mb-1 flex flex-wrap items-center gap-2 text-xs">
                  <Clock className="h-3 w-3 shrink-0" />
                  <span className="text-slate-500">
                    {log.timestamp
                      ? new Date(log.timestamp).toLocaleTimeString()
                      : '—'}
                  </span>
                  <span className="font-semibold text-sky-400">
                    [{log.service}]
                  </span>
                  <Badge
                    variant={
                      log.level === 'error'
                        ? 'destructive'
                        : log.level === 'warn'
                          ? 'secondary'
                          : 'outline'
                    }
                    className="text-[10px] capitalize"
                  >
                    {log.level}
                  </Badge>
                </div>
                <div className="break-words pl-5">{log.message}</div>
              </div>
            ))
          )}
        </div>
      </ScrollArea>
    </Card>
  );
}
