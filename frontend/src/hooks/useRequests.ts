import { useState, useEffect } from 'react';
import { requestService } from '../services/requestService';
import { LeaveRequest, RequestFilters, PaginatedResponse } from '../types';

export function useRequests(filters: RequestFilters = {}) {
  const [data, setData] = useState<PaginatedResponse<LeaveRequest> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await requestService.getRequests(filters);
      setData(result);
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Error al cargar solicitudes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [JSON.stringify(filters)]);

  return {
    requests: data?.data || [],
    total: data?.total || 0,
    page: data?.page || 1,
    totalPages: data?.totalPages || 1,
    loading,
    error,
    refetch: fetchRequests,
  };
}
