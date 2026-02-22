import React, { useState } from 'react';
import {
  ShieldCheck,
  RefreshCw,
  Bell,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { useHealth } from '@/hooks/useHealth';
import { useLogs, type LogLevelFilter } from '@/hooks/useLogs';
import { StatusSummary } from '@/components/StatusSummary';
import { HealthGrid } from '@/components/HealthGrid';
import { LogViewer } from '@/components/LogViewer';

function App() {
  const [activeTab, setActiveTab] = useState<'health' | 'logs'>('health');
  const [logLevelFilter, setLogLevelFilter] = useState<LogLevelFilter>('all');

  const { data: healthData, loading: healthLoading, error: healthError, lastUpdated, refetch: refetchHealth } = useHealth();
  const { logs, allLogs, loading: logsLoading, error: logsError, refetch: refetchLogs } = useLogs(logLevelFilter);

  const errorCount = allLogs.filter((l) => l.level === 'error').length;
  const healthyCount = healthData?.services.filter((s) => s.status === 'UP').length ?? 0;
  const totalCount = healthData?.services.length ?? 0;

  const handleRefresh = () => {
    refetchHealth();
    refetchLogs();
  };

  return (
    <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'health' | 'logs')}>
    <div className="min-h-screen bg-slate-50/95">
      <header className="sticky top-0 z-10 border-b border-slate-200/80 bg-white/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100">
              <ShieldCheck className="h-5 w-5 text-emerald-600" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-800">
                RideShare Admin
              </h1>
              <p className="text-xs text-slate-500">Service health & activity</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <TabsList className="h-9 bg-slate-100 p-1">
              <TabsTrigger value="health" className="px-4">Health</TabsTrigger>
              <TabsTrigger value="logs" className="px-4">Activity</TabsTrigger>
            </TabsList>

            <div className="flex items-center gap-3">
              <div className="relative">
                <Bell
                  className={cn(
                    'h-5 w-5 text-slate-400 transition-colors',
                    errorCount > 0 && 'text-red-500'
                  )}
                />
                {errorCount > 0 && (
                  <Badge
                    variant="destructive"
                    className="absolute -top-1.5 -right-1.5 h-5 min-w-5 px-1.5 text-xs"
                  >
                    {errorCount}
                  </Badge>
                )}
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={handleRefresh}
                disabled={healthLoading}
                className="gap-2"
              >
                <RefreshCw className={cn('h-4 w-4', healthLoading && 'animate-spin')} />
                Refresh
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
          <TabsContent value="health" className="mt-0">
            <StatusSummary
              healthyCount={healthyCount}
              totalCount={totalCount}
              lastUpdated={lastUpdated ?? null}
              hasError={!!healthError}
            />
            <HealthGrid
              services={healthData?.services}
              loading={healthLoading}
              error={healthError}
            />
          </TabsContent>

          <TabsContent value="logs" className="mt-0">
            <LogViewer
              logs={logs}
              loading={logsLoading}
              error={logsError}
              levelFilter={logLevelFilter}
              onLevelFilterChange={setLogLevelFilter}
            />
          </TabsContent>
      </main>
    </div>
    </Tabs>
  );
}

export default App;
