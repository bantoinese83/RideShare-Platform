import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import type { HealthData } from '@ride-share/shared';
import { API_GATEWAY, POLL_INTERVAL_MS } from '@/lib/constants';

export function useHealth() {
  const [data, setData] = useState<HealthData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchHealth = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get<HealthData>(`${API_GATEWAY}/health/all`);
      setData(res.data);
      setLastUpdated(new Date());
    } catch (err) {
      setError('Unable to reach services. Please check your connection.');
      setData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHealth();
    const interval = setInterval(fetchHealth, POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [fetchHealth]);

  return { data, loading, error, lastUpdated, refetch: fetchHealth };
}
