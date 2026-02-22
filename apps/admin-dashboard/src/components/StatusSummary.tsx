import { Zap, Database, CheckCircle2, AlertTriangle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface StatusSummaryProps {
  healthyCount: number;
  totalCount: number;
  lastUpdated: Date | null;
  hasError?: boolean;
}

export function StatusSummary({
  healthyCount,
  totalCount,
  lastUpdated,
  hasError,
}: StatusSummaryProps) {
  const allHealthy = healthyCount === totalCount && totalCount > 0;
  const someDown = totalCount > 0 && healthyCount < totalCount;

  return (
    <div className="mb-8 flex flex-wrap items-center gap-4">
      <Card
        className={cn(
          'flex items-center gap-3 px-5 py-3 transition-colors',
          hasError && 'border-amber-200 bg-amber-50/50'
        )}
      >
        <Zap className="h-5 w-5 shrink-0 text-amber-500" />
        <span className="font-semibold">
          {hasError ? 'Connection issue' : 'Infrastructure: OK'}
        </span>
      </Card>
      <Card className="flex items-center gap-3 px-5 py-3">
        <Database className="h-5 w-5 shrink-0 text-blue-500" />
        <span className="font-semibold">Database: Connected</span>
      </Card>
      <Card
        className={cn(
          'flex items-center gap-3 px-5 py-3',
          allHealthy && 'border-emerald-200 bg-emerald-50/50',
          someDown && 'border-amber-200 bg-amber-50/50'
        )}
      >
        {allHealthy ? (
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
        ) : (
          <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600" />
        )}
        <span className="font-semibold">
          {totalCount === 0
            ? 'Checking...'
            : `${healthyCount} of ${totalCount} services running`}
        </span>
      </Card>
      {lastUpdated && (
        <span className="text-sm text-slate-500">
          Updated {lastUpdated.toLocaleTimeString()}
        </span>
      )}
    </div>
  );
}
