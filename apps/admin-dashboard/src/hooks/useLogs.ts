import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import type { LogMessage } from '@ride-share/shared';
import { LOGS_URL, POLL_INTERVAL_MS } from '@/lib/constants';

export type LogLevelFilter = 'all' | 'info' | 'warn' | 'error' | 'debug';

export function useLogs(levelFilter: LogLevelFilter = 'all') {
  const [logs, setLogs] = useState<LogMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get<LogMessage[]>(LOGS_URL);
      setLogs(res.data ?? []);
    } catch (err) {
      setError('Unable to load activity log.');
      setLogs([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLogs();
    const interval = setInterval(fetchLogs, POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [fetchLogs]);

  const filteredLogs =
    levelFilter === 'all'
      ? logs
      : logs.filter((log) => log.level === levelFilter);

  return { logs: filteredLogs, allLogs: logs, loading, error, refetch: fetchLogs };
}
