export interface User {
  id: number;
  nombre: string;
  email: string;
  rol: 'Empleado' | 'Supervisor' | 'RRHH' | 'Admin' | 'SuperAdmin';
  departamento?: string | null;
  puesto?: string | null;
  supervisor_id?: number | null;
  activo: boolean;
}

export interface Area {
  id: number;
  nombre: string;
  descripcion?: string;
}

export type LeaveRequestStatus = 'Pendiente' | 'Aprobada' | 'Rechazada' | 'Cancelada';

export type LeaveType = 
  | 'Vacaciones'
  | 'Permiso Personal'
  | 'Licencia por Enfermedad'
  | 'Licencia por Maternidad'
  | 'Licencia por Paternidad'
  | 'Licencia por Luto'
  | 'Incapacidad Médica'
  | 'Cita Médica';

export interface LeaveRequest {
  id: number;
  usuario_id: number;
  tipo: LeaveType;
  fecha_inicio: string;
  fecha_fin: string;
  dias_habiles: number;
  estado: LeaveRequestStatus;
  motivo: string;
  documento_soporte?: string | null;
  documento_tipo?: string | null;
  aprobador_id?: number | null;
  comentario_aprobador?: string | null;
  created_at: string;
  updated_at: string;
  empleado?: User;
  aprobador?: User;
}

export interface Policy {
  id: number;
  nombre: string;
  tipo: string;
  dias_asignados: number;
  descripcion?: string;
  requiere_aprobacion: boolean;
  activo: boolean;
}

export interface Holiday {
  id: number;
  fecha: string;
  descripcion: string;
  recurrente: boolean;
  activo: boolean;
}

export interface Availability {
  conflictDays: string[];
  warningDays: string[];
  occupiedDays: Record<string, number>;
  totalEmployees: number;
  availabilityPercentage: number;
  alert: boolean;
  warning: boolean;
  message: string;
}

export interface Balance {
  id: number;
  usuario_id: number;
  politica_id: number;
  año: number;
  dias_disponibles: number;
  dias_usados: number;
  dias_pendientes: number;
  politica?: Policy;
}

export interface AuditLog {
  id: number;
  entity_type: string;
  entity_id: number;
  action: string;
  user_id: number;
  changes?: any;
  created_at: string;
  user?: User;
}

export interface RequestFilters {
  scope?: 'mine' | 'team' | 'all';
  tipo?: LeaveType;
  estado?: LeaveRequestStatus;
  fecha_inicio?: string;
  fecha_fin?: string;
  usuario_id?: number;
  page?: number;
  limit?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
