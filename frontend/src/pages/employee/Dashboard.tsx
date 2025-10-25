import { Link } from 'react-router-dom';
import { Card, Button, Badge } from '../../components/ui';

export default function EmpDashboard() {
  // Mock data - será reemplazado con datos reales del API
  const balance = {
    vacaciones: 10,
    personal: 3,
    medical: 5
  };

  const upcomingHolidays = [
    { id: 1, date: '2025-12-25', description: 'Navidad' },
    { id: 2, date: '2026-01-01', description: 'Año Nuevo' },
    { id: 3, date: '2026-01-06', description: 'Reyes Magos' }
  ];

  const recentRequests = [
    { id: 1, tipo: 'Vacaciones', inicio: '2025-11-15', fin: '2025-11-20', estado: 'PENDIENTE', dias: 4 },
    { id: 2, tipo: 'Cita médica', inicio: '2025-10-10', fin: '2025-10-10', estado: 'APROBADA', dias: 1 }
  ];

  const statusVariants: Record<string, 'success' | 'warning' | 'danger' | 'default'> = {
    PENDIENTE: 'warning',
    APROBADA: 'success',
    RECHAZADA: 'danger',
    CANCELADA: 'default'
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-primary-700">Dashboard</h2>
        <Link to="/employee/new">
          <Button>+ Nueva Solicitud</Button>
        </Link>
      </div>

      {/* Saldo de días */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card title="Vacaciones" className="bg-gradient-to-br from-primary-50 to-primary-100 border-l-4 border-primary-500">
          <div className="text-5xl font-bold text-primary-600">{balance.vacaciones}</div>
          <p className="text-sm text-neutral-600 mt-2 font-medium">días disponibles</p>
        </Card>
        
        <Card title="Permisos Personales" className="bg-gradient-to-br from-accent-50 to-accent-100 border-l-4 border-accent-500">
          <div className="text-5xl font-bold text-accent-600">{balance.personal}</div>
          <p className="text-sm text-neutral-600 mt-2 font-medium">días disponibles</p>
        </Card>
        
        <Card title="Días Médicos" className="bg-gradient-to-br from-neutral-50 to-neutral-200 border-l-4 border-neutral-400">
          <div className="text-5xl font-bold text-neutral-700">{balance.medical}</div>
          <p className="text-sm text-neutral-600 mt-2 font-medium">días disponibles</p>
        </Card>
      </div>

      {/* Próximos feriados */}
      <Card title="Próximos Feriados" actions={<Link to="/hr/holidays" className="text-sm text-primary-600 hover:text-primary-700 font-medium">Ver todos →</Link>}>
        <div className="space-y-2">
          {upcomingHolidays.map((holiday) => (
            <div key={holiday.id} className="flex items-center justify-between p-3 bg-accent-50 border border-accent-200 rounded-lg hover:bg-accent-100 transition-colors">
              <span className="font-semibold text-neutral-800">{holiday.description}</span>
              <span className="text-sm text-accent-700 font-medium">{new Date(holiday.date).toLocaleDateString('es-ES', { day: 'numeric', month: 'long' })}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Solicitudes recientes */}
      <Card title="Solicitudes Recientes" actions={<Link to="/employee/requests" className="text-sm text-primary-600 hover:text-primary-700 font-medium">Ver todas →</Link>}>
        <div className="space-y-3">
          {recentRequests.map((req) => (
            <div key={req.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-gray-900">{req.tipo}</span>
                  <Badge variant={statusVariants[req.estado]}>{req.estado}</Badge>
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  {new Date(req.inicio).toLocaleDateString('es-ES')} - {new Date(req.fin).toLocaleDateString('es-ES')}
                </p>
              </div>
              <div className="text-right">
                <div className="text-lg font-semibold text-gray-900">{req.dias}</div>
                <div className="text-xs text-gray-500">días</div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
