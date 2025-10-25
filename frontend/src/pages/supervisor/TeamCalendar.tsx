import { useState, useEffect } from 'react';
import { Card, Badge, Button, Modal } from '../../components/ui';
import { useRequests } from '../../hooks/useRequests';
import { LeaveRequest, LeaveType } from '../../types';

const TYPE_COLORS: Record<string, string> = {
  'Vacaciones': 'bg-blue-500',
  'Permiso Personal': 'bg-purple-500',
  'Licencia por Enfermedad': 'bg-yellow-500',
  'Licencia por Maternidad': 'bg-pink-500',
  'Licencia por Paternidad': 'bg-indigo-500',
  'Licencia por Luto': 'bg-gray-700',
  'Incapacidad Médica': 'bg-red-500',
  'Cita Médica': 'bg-orange-500',
};

export default function TeamCalendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<'month' | 'week'>('month');
  const [selectedRequest, setSelectedRequest] = useState<LeaveRequest | null>(null);
  const [filterType, setFilterType] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<string>('');

  const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);

  const { requests, loading } = useRequests({
    scope: 'team',
    estado: filterStatus || undefined,
    tipo: filterType as LeaveType || undefined,
  });

  function getDaysInMonth() {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days: (Date | null)[] = [];
    
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }
    
    return days;
  }

  function getRequestsForDay(date: Date): LeaveRequest[] {
    const dateStr = date.toISOString().split('T')[0];
    return requests.filter(req => {
      const start = new Date(req.fecha_inicio).toISOString().split('T')[0];
      const end = new Date(req.fecha_fin).toISOString().split('T')[0];
      return dateStr >= start && dateStr <= end;
    });
  }

  function getOccupancyPercentage(date: Date): number {
    const dayRequests = getRequestsForDay(date);
    // Asumiendo un equipo de 10 personas (esto debería venir del backend)
    const teamSize = 10;
    return (dayRequests.length / teamSize) * 100;
  }

  function getDayStyle(date: Date): string {
    const occupancy = getOccupancyPercentage(date);
    const today = new Date().toISOString().split('T')[0];
    const dateStr = date.toISOString().split('T')[0];
    const isToday = dateStr === today;

    let bgColor = 'bg-white';
    if (occupancy >= 50) {
      bgColor = 'bg-red-100 border-red-300';
    } else if (occupancy >= 30) {
      bgColor = 'bg-yellow-100 border-yellow-300';
    }

    return `${bgColor} ${isToday ? 'ring-2 ring-primary-500' : ''} border rounded-lg p-2 min-h-[100px] hover:shadow-md transition-shadow`;
  }

  function exportToCSV() {
    const headers = ['Empleado', 'Tipo', 'Inicio', 'Fin', 'Días', 'Estado'];
    const rows = requests.map(req => [
      req.empleado?.nombre || '',
      req.tipo,
      new Date(req.fecha_inicio).toLocaleDateString('es-ES'),
      new Date(req.fecha_fin).toLocaleDateString('es-ES'),
      req.dias_habiles,
      req.estado,
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `calendario-equipo-${currentDate.toISOString().split('T')[0]}.csv`;
    a.click();
  }

  const days = getDaysInMonth();
  const monthName = currentDate.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-neutral-800">Calendario del Equipo</h1>
          <p className="text-neutral-600 mt-1">Visualiza las ausencias de tu equipo</p>
        </div>
        <Button onClick={exportToCSV} variant="secondary">
          📊 Exportar CSV
        </Button>
      </div>

      {/* Controles */}
      <Card className="mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label htmlFor="filter-type" className="block text-sm font-medium text-neutral-700 mb-2">
              Tipo
            </label>
            <select
              id="filter-type"
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="w-full px-4 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            >
              <option value="">Todos</option>
              {Object.keys(TYPE_COLORS).map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-status" className="block text-sm font-medium text-neutral-700 mb-2">
              Estado
            </label>
            <select
              id="filter-status"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full px-4 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            >
              <option value="">Todos</option>
              <option value="Pendiente">Pendiente</option>
              <option value="Aprobada">Aprobada</option>
            </select>
          </div>

          <div className="flex items-end gap-2">
            <Button
              variant="secondary"
              onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1))}
              aria-label="Mes anterior"
            >
              ←
            </Button>
            <div className="flex-1 text-center font-semibold capitalize">
              {monthName}
            </div>
            <Button
              variant="secondary"
              onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1))}
              aria-label="Mes siguiente"
            >
              →
            </Button>
          </div>

          <div className="flex items-end">
            <Button
              variant="secondary"
              onClick={() => setCurrentDate(new Date())}
              className="w-full"
            >
              Hoy
            </Button>
          </div>
        </div>
      </Card>

      {/* Leyenda */}
      <Card className="mb-6">
        <div className="flex flex-wrap gap-4 text-sm">
          {Object.entries(TYPE_COLORS).map(([type, color]) => (
            <div key={type} className="flex items-center gap-2">
              <div className={`w-4 h-4 ${color} rounded`} />
              <span>{type}</span>
            </div>
          ))}
        </div>
        <div className="flex gap-4 mt-4 pt-4 border-t text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-red-100 border-2 border-red-300 rounded" />
            <span>Alta ocupación (&gt;50%)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-yellow-100 border-2 border-yellow-300 rounded" />
            <span>Ocupación moderada (30-50%)</span>
          </div>
        </div>
      </Card>

      {/* Calendario */}
      <Card>
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500" />
            <p className="text-neutral-600 mt-4">Cargando calendario...</p>
          </div>
        ) : (
          <>
            {/* Días de la semana */}
            <div className="grid grid-cols-7 gap-2 mb-2">
              {['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map(day => (
                <div key={day} className="text-center font-semibold text-neutral-600 text-sm">
                  {day}
                </div>
              ))}
            </div>

            {/* Grid de días */}
            <div className="grid grid-cols-7 gap-2">
              {days.map((day, index) => (
                <div key={index}>
                  {day ? (
                    <div className={getDayStyle(day)}>
                      <div className="font-semibold text-neutral-800 mb-1">
                        {day.getDate()}
                      </div>
                      {getRequestsForDay(day).map(req => (
                        <button
                          key={req.id}
                          onClick={() => setSelectedRequest(req)}
                          className={`w-full text-left px-2 py-1 rounded text-xs text-white mb-1 ${TYPE_COLORS[req.tipo]} hover:opacity-80 transition-opacity`}
                          title={`${req.empleado?.nombre} - ${req.tipo}`}
                        >
                          {req.empleado?.nombre?.split(' ')[0]}
                        </button>
                      ))}
                      {getOccupancyPercentage(day) >= 30 && (
                        <div className="text-xs text-neutral-600 mt-1">
                          {Math.round(getOccupancyPercentage(day))}% ocupado
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="min-h-[100px]" />
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </Card>

      {/* Modal de detalle */}
      <Modal
        isOpen={!!selectedRequest}
        onClose={() => setSelectedRequest(null)}
        title="Detalle de Solicitud"
      >
        {selectedRequest && (
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-neutral-600">Empleado</label>
              <p className="text-lg font-semibold">{selectedRequest.empleado?.nombre}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-neutral-600">Tipo</label>
              <p className="text-lg">{selectedRequest.tipo}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-neutral-600">Inicio</label>
                <p>{new Date(selectedRequest.fecha_inicio).toLocaleDateString('es-ES')}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-neutral-600">Fin</label>
                <p>{new Date(selectedRequest.fecha_fin).toLocaleDateString('es-ES')}</p>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-neutral-600">Días hábiles</label>
              <p className="text-2xl font-bold text-primary-600">{selectedRequest.dias_habiles}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-neutral-600">Estado</label>
              <div className="mt-1">
                <Badge variant={selectedRequest.estado === 'Aprobada' ? 'success' : 'warning'}>
                  {selectedRequest.estado}
                </Badge>
              </div>
            </div>
            {selectedRequest.motivo && (
              <div>
                <label className="text-sm font-medium text-neutral-600">Motivo</label>
                <p className="text-neutral-800">{selectedRequest.motivo}</p>
              </div>
            )}
            {selectedRequest.comentario_aprobador && (
              <div>
                <label className="text-sm font-medium text-neutral-600">Comentario del aprobador</label>
                <p className="text-neutral-800">{selectedRequest.comentario_aprobador}</p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
