export const LEAVE_TYPES = [
  { value: 'Vacaciones', label: 'Vacaciones' },
  { value: 'Maternidad', label: 'Maternidad' },
  { value: 'Paternidad', label: 'Paternidad' },
  { value: 'Luto', label: 'Luto' },
  { value: 'Incapacidad', label: 'Incapacidad' },
  { value: 'Cita médica', label: 'Cita médica' }
];

export const LEAVE_STATUS = {
  PENDIENTE: 'PENDIENTE',
  APROBADA: 'APROBADA',
  RECHAZADA: 'RECHAZADA',
  CANCELADA: 'CANCELADA'
} as const;

export const STATUS_LABELS = {
  PENDIENTE: 'Pendiente',
  APROBADA: 'Aprobada',
  RECHAZADA: 'Rechazada',
  CANCELADA: 'Cancelada'
};

export const STATUS_VARIANTS = {
  PENDIENTE: 'warning' as const,
  APROBADA: 'success' as const,
  RECHAZADA: 'danger' as const,
  CANCELADA: 'default' as const
};

export const ROLES = {
  EMPLEADO: 'Empleado',
  SUPERVISOR: 'Supervisor',
  RRHH: 'RRHH',
  ADMIN: 'Admin',
  SUPERADMIN: 'SuperAdmin'
} as const;

export const MEDICAL_LEAVE_TYPES = ['Incapacidad', 'Cita médica'];
export const AUTO_APPROVE_TYPES = ['Maternidad', 'Paternidad', 'Luto'];
