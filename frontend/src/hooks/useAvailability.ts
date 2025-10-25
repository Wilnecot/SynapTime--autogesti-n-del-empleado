import { useState, useEffect } from 'react';
import { requestService } from '../services/requestService';
import { Availability } from '../types';

export function useAvailability(startDate?: string, endDate?: string) {
  const [data, setData] = useState<Availability | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!startDate || !endDate) {
      setData(null);
      return;
    }

    const fetchAvailability = async () => {
      try {
        setLoading(true);
        setError(null);
        const result = await requestService.getAreaAvailability(startDate, endDate);
        setData(result);
      } catch (err: any) {
        setError(err?.response?.data?.error || 'Error al verificar disponibilidad');
        setData(null);
      } finally {
        setLoading(false);
      }
    };

    fetchAvailability();
  }, [startDate, endDate]);

  return { availability: data, loading, error };
}
