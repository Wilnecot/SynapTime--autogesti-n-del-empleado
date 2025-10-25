import { useState, useEffect } from 'react';
import { requestService } from '../services/requestService';
import { Holiday } from '../types';

export function useHolidays() {
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchHolidays = async () => {
      try {
        setLoading(true);
        setError(null);
        const result = await requestService.getHolidays();
        setHolidays(result);
      } catch (err: any) {
        setError(err?.response?.data?.error || 'Error al cargar feriados');
      } finally {
        setLoading(false);
      }
    };

    fetchHolidays();
  }, []);

  return { holidays, loading, error };
}
