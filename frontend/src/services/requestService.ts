import { api } from '../api/client';
import { LeaveRequest, RequestFilters, PaginatedResponse, Availability, Holiday, Balance } from '../types';

export const requestService = {
  // Crear solicitud
  async createRequest(data: FormData): Promise<LeaveRequest> {
    const res = await api.post('/api/solicitudes', data, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return res.data.data;
  },

  // Obtener solicitudes
  async getRequests(filters: RequestFilters = {}): Promise<PaginatedResponse<LeaveRequest>> {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        params.append(key, String(value));
      }
    });
    
    const res = await api.get(`/api/solicitudes?${params.toString()}`);
    return res.data;
  },

  // Obtener solicitud por ID
  async getRequestById(id: number): Promise<LeaveRequest> {
    const res = await api.get(`/api/solicitudes/${id}`);
    return res.data.data;
  },

  // Actualizar solicitud (cancelar, aprobar, rechazar)
  async updateRequest(id: number, data: { estado?: string; comentario?: string }): Promise<LeaveRequest> {
    const res = await api.patch(`/api/solicitudes/${id}`, data);
    return res.data.data;
  },

  // Cancelar solicitud
  async cancelRequest(id: number): Promise<LeaveRequest> {
    return this.updateRequest(id, { estado: 'Cancelada' });
  },

  // Calcular días hábiles
  async calculateBusinessDays(startDate: string, endDate: string): Promise<number> {
    const res = await api.post('/api/solicitudes/calculate-days', {
      fecha_inicio: startDate,
      fecha_fin: endDate,
    });
    return res.data.data.dias_habiles;
  },

  // Obtener disponibilidad del área
  async getAreaAvailability(startDate: string, endDate: string): Promise<Availability> {
    const res = await api.get(`/api/availability/area?startDate=${startDate}&endDate=${endDate}`);
    return res.data.data;
  },

  // Obtener feriados
  async getHolidays(): Promise<Holiday[]> {
    const res = await api.get('/api/rrhh/feriados');
    return res.data.data;
  },

  // Obtener saldos del usuario
  async getUserBalances(): Promise<Balance[]> {
    const res = await api.get('/api/solicitudes/saldos');
    return res.data.data;
  },

  // Descargar documento soporte
  getDocumentUrl(filename: string): string {
    return `${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/uploads/${filename}`;
  },
};
