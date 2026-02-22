import { Activity } from 'lucide-react';
import type { HealthService } from '@ride-share/shared';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

function ServiceCardSkeleton() {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex flex-row items-center gap-3 pb-2">
        <Skeleton className="h-6 w-6 rounded" />
        <Skeleton className="h-4 w-32" />
      </CardHeader>
      <CardContent className="flex items-center justify-between pt-0">
        <Skeleton className="h-5 w-14 rounded-full" />
        <Skeleton className="h-4 w-16" />
      </CardContent>
    </Card>
  );
}

interface HealthGridProps {
  services: HealthService[] | undefined;
  loading: boolean;
  error: string | null;
}

export function HealthGrid({ services, loading, error }: HealthGridProps) {
  if (error) {
    return (
      <Card className="border-amber-200 bg-amber-50/30 p-12 text-center">
        <p className="text-amber-800">
          {error}
        </p>
        <p className="mt-2 text-sm text-amber-700">
          Make sure the platform is running and try again.
        </p>
      </Card>
    );
  }

  if (loading && !services?.length) {
    return (
      <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-5">
        {Array.from({ length: 8 }).map((_, i) => (
          <ServiceCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (!services?.length) {
    return (
      <Card className="p-12 text-center">
        <p className="text-slate-500">No services to display.</p>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-5">
      {services.map((service) => (
        <Card
          key={service.name}
          className={cn(
            'transition-all duration-200 hover:shadow-md',
            service.status === 'DOWN' && 'border-red-200 bg-red-50/50'
          )}
        >
          <CardHeader className="flex flex-row items-center gap-3 pb-2">
            <Activity
              className="h-6 w-6 shrink-0"
              color={service.status === 'UP' ? '#16a34a' : '#dc2626'}
            />
            <h3 className="text-sm font-bold uppercase tracking-wide text-slate-600">
              {service.name.replace(/-/g, ' ')}
            </h3>
          </CardHeader>
          <CardContent className="flex items-center justify-between pt-0">
            <Badge
              variant={service.status === 'UP' ? 'default' : 'destructive'}
              className="capitalize"
            >
              {service.status}
            </Badge>
            <span className="font-mono text-xs text-slate-400">
              {service.latency}
            </span>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
