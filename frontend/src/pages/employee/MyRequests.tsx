import { useState, useEffect } from 'react';
import { Card, Table, Badge, Button, Modal, useToast } from '../../components/ui';
import { useRequests } from '../../hooks/useRequests';
import { requestService } from '../../services/requestService';
import { LeaveRequest, LeaveRequestStatus, LeaveType, RequestFilters } from '../../types';

const STATUS_VARIANTS: Record<LeaveRequestStatus, 'success' | 'info' | 'warning' | 'danger'> = {
  'Aprobada': 'success',
  'Pendiente': 'warning',
  'Rechazada': 'danger',
  'Cancelada': 'info',
};

export default function MyRequests() {
  const { showToast } = useToast();
  const [filters, setFilters] = useState<RequestFilters>({ scope: 'mine', page: 1, limit: 10 });
  const { requests, total, page, totalPages, loading, error, refetch } = useRequests(filters);
  const [cancelingId, setCancelingId] = useState<number | null>(null);
  const [showCancelModal, setShowCancelModal] = useState(false);

  function handleFilterChange(key: keyof RequestFilters, value: any) {
    setFilters(prev => ({ ...prev, [key]: value, page: 1 }));
  }

  function handlePageChange(newPage: number) {
    setFilters(prev => ({ ...prev, page: newPage }));
  }

  async function handleCancelRequest() {
    if (!cancelingId) return;

    try {
      await requestService.cancelRequest(cancelingId);
      showToast('success', 'Solicitud cancelada exitosamente');
      setShowCancelModal(false);
      setCancelingId(null);
      refetch();
    } catch (error: any) {
      showToast('error', error?.response?.data?.error || 'Error al cancelar la solicitud');
    }
  }

  function openCancelModal(id: number) {
    setCancelingId(id);
    setShowCancelModal(true);
  }

  function downloadDocument(filename: string) {
    const url = requestService.getDocumentUrl(filename);
    window.open(url, '_blank');
  }

  const columns = [
    {
      key: 'tipo',
      header: 'Tipo',
      render: (req: LeaveRequest) => (
        <div>
          <div className="font-semibold text-neutral-800">{req.tipo}</div>
          <div className="text-xs text-neutral-500">
            {new Date(req.created_at).toLocaleDateString('es-ES')}
          </div>
        </div>
      )
    },
    {
      key: 'rango',
      header: 'Rango de Fechas',
      render: (req: LeaveRequest) => (
        <div className="text-sm">
          <div>{new Date(req.fecha_inicio).toLocaleDateString('es-ES')}</div>
          <div className="text-neutral-500">hasta</div>
          <div>{new Date(req.fecha_fin).toLocaleDateString('es-ES')}</div>
        </div>
      )
    },
    {
      key: 'dias',
      header: 'Días',
      render: (req: LeaveRequest) => (
        <div className="text-center">
          <span className="text-lg font-bold text-neutral-800">{req.dias_habiles}</span>
          <div className="text-xs text-neutral-500">días hábiles</div>
        </div>
      )
    },
    {
      key: 'estado',
      header: 'Estado',
      render: (req: LeaveRequest) => (
        <div>
          <Badge variant={STATUS_VARIANTS[req.estado]}>{req.estado}</Badge>
          {req.aprobador && (
            <div className="text-xs text-neutral-500 mt-1">
              por {req.aprobador.nombre}
            </div>
          )}
        </div>
      )
    },
    {
      key: 'acciones',
      header: 'Acciones',
      render: (req: LeaveRequest) => (
        <div className="flex gap-2">
          {req.documento_soporte && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => downloadDocument(req.documento_soporte!)}
              title="Descargar documento"
              aria-label={`Descargar documento de ${req.tipo}`}
            >
              📄
            </Button>
          )}
          {req.estado === 'Pendiente' && (
            <Button
              size="sm"
              variant="danger"
              onClick={() => openCancelModal(req.id)}
              aria-label={`Cancelar solicitud de ${req.tipo}`}
            >
              Cancelar
            </Button>
          )}
        </div>
      )
    }
  ];

  if (error) {
    return (
      <div className="max-w-6xl mx-auto">
        <Card>
          <div className="text-center py-12">
            <div className="text-red-600 text-lg mb-4">⚠️ Error al cargar solicitudes</div>
            <p className="text-neutral-600 mb-4">{error}</p>
            <Button onClick={refetch}>Reintentar</Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-neutral-800">Mis Solicitudes</h1>
        <p className="text-neutral-600 mt-1">Historial y gestión de tus solicitudes de ausencia</p>
      </div>

      {/* Filtros */}
      <Card className="mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="filter-tipo" className="block text-sm font-medium text-neutral-700 mb-2">
              Tipo
            </label>
            <select
              id="filter-tipo"
              value={filters.tipo || ''}
              onChange={(e) => handleFilterChange('tipo', e.target.value || undefined)}
              className="w-full px-4 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            >
              <option value="">Todos</option>
              <option value="Vacaciones">Vacaciones</option>
              <option value="Permiso Personal">Permiso Personal</option>
              <option value="Incapacidad Médica">Incapacidad Médica</option>
              <option value="Licencia por Maternidad">Maternidad</option>
              <option value="Licencia por Luto">Luto</option>
            </select>
          </div>

          <div>
            <label htmlFor="filter-estado" className="block text-sm font-medium text-neutral-700 mb-2">
              Estado
            </label>
            <select
              id="filter-estado"
              value={filters.estado || ''}
              onChange={(e) => handleFilterChange('estado', e.target.value || undefined)}
              className="w-full px-4 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            >
              <option value="">Todos</option>
              <option value="Pendiente">Pendiente</option>
              <option value="Aprobada">Aprobada</option>
              <option value="Rechazada">Rechazada</option>
              <option value="Cancelada">Cancelada</option>
            </select>
          </div>

          <div className="flex items-end">
            <Button
              variant="secondary"
              onClick={() => setFilters({ scope: 'mine', page: 1, limit: 10 })}
              className="w-full"
            >
              Limpiar Filtros
            </Button>
          </div>
        </div>
      </Card>

      {/* Tabla */}
      <Card>
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500" role="status" aria-label="Cargando">
              <span className="sr-only">Cargando...</span>
            </div>
            <p className="text-neutral-600 mt-4">Cargando solicitudes...</p>
          </div>
        ) : requests.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📋</div>
            <h3 className="text-xl font-semibold text-neutral-800 mb-2">Aún no tienes solicitudes</h3>
            <p className="text-neutral-600 mb-6">Crea tu primera solicitud de ausencia</p>
            <Button onClick={() => window.location.href = '/employee/new'}>
              Nueva Solicitud
            </Button>
          </div>
        ) : (
          <>
            <Table
              columns={columns}
              data={requests}
              keyExtractor={(req) => req.id}
              emptyMessage="No se encontraron solicitudes"
            />

            {/* Paginación */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between mt-6 pt-6 border-t">
                <div className="text-sm text-neutral-600">
                  Mostrando {requests.length} de {total} solicitudes
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => handlePageChange(page - 1)}
                    disabled={page === 1}
                    aria-label="Página anterior"
                  >
                    ← Anterior
                  </Button>
                  <div className="flex items-center gap-2">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                      <button
                        key={p}
                        onClick={() => handlePageChange(p)}
                        className={`px-3 py-1 rounded ${
                          p === page
                            ? 'bg-primary-500 text-white'
                            : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                        }`}
                        aria-label={`Página ${p}`}
                        aria-current={p === page ? 'page' : undefined}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => handlePageChange(page + 1)}
                    disabled={page === totalPages}
                    aria-label="Página siguiente"
                  >
                    Siguiente →
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </Card>

      {/* Modal de confirmación de cancelación */}
      <Modal
        isOpen={showCancelModal}
        onClose={() => setShowCancelModal(false)}
        title="Confirmar Cancelación"
      >
        <div className="space-y-4">
          <p className="text-neutral-700">
            ¿Estás seguro de que deseas cancelar esta solicitud? Esta acción no se puede deshacer.
          </p>
          <div className="flex gap-3">
            <Button
              variant="secondary"
              onClick={() => setShowCancelModal(false)}
              className="flex-1"
            >
              No, mantener
            </Button>
            <Button
              variant="danger"
              onClick={handleCancelRequest}
              className="flex-1"
            >
              Sí, cancelar solicitud
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
