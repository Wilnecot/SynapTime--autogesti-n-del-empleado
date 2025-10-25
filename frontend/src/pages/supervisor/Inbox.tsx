import { useState } from 'react';
import { Card, Table, Badge, Button, Modal, useToast } from '../../components/ui';
import { STATUS_VARIANTS } from '../../utils/constants';
import { formatDateShort } from '../../utils/dates';

interface Request {
  id: number;
  empleado: string;
  tipo: string;
  inicio: string;
  fin: string;
  dias: number;
  motivo: string;
  createdAt: string;
  edad: string;
}

export default function SupInbox() {
  const { showToast } = useToast();
  const [selectedRequest, setSelectedRequest] = useState<Request | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [comentario, setComentario] = useState('');
  const [loading, setLoading] = useState(false);

  // Mock data - será reemplazado con datos del API
  const [requests, setRequests] = useState<Request[]>([
    {
      id: 1,
      empleado: 'Carlos Rodríguez',
      tipo: 'Vacaciones',
      inicio: '2025-12-15',
      fin: '2025-12-20',
      dias: 4,
      motivo: 'Vacaciones de fin de año con familia',
      createdAt: '2025-11-01T10:00:00Z',
      edad: 'Hace 2 días'
    },
    {
      id: 2,
      empleado: 'Ana Martínez',
      tipo: 'Cita médica',
      inicio: '2025-11-25',
      fin: '2025-11-25',
      dias: 1,
      motivo: 'Control médico trimestral',
      createdAt: '2025-11-20T14:30:00Z',
      edad: 'Hace 1 hora'
    },
    {
      id: 3,
      empleado: 'Luis Fernández',
      tipo: 'Vacaciones',
      inicio: '2025-12-01',
      fin: '2025-12-10',
      dias: 8,
      motivo: 'Viaje familiar programado',
      createdAt: '2025-10-15T09:00:00Z',
      edad: 'Hace 1 semana'
    }
  ]);

  function handleOpenModal(request: Request) {
    setSelectedRequest(request);
    setComentario('');
    setShowModal(true);
  }

  async function handleApprove() {
    if (!selectedRequest) return;
    
    setLoading(true);
    try {
      // Aquí iría la llamada al API
      // await api.post(`/approvals/${selectedRequest.id}`, { action: 'APPROVE', comment: comentario });
      
      await new Promise(resolve => setTimeout(resolve, 800));
      
      setRequests(prev => prev.filter(r => r.id !== selectedRequest.id));
      showToast('success', `Solicitud de ${selectedRequest.empleado} aprobada`);
      setShowModal(false);
    } catch (err: any) {
      showToast('error', err?.response?.data?.error || 'Error al aprobar');
    } finally {
      setLoading(false);
    }
  }

  async function handleReject() {
    if (!selectedRequest) return;
    if (!comentario.trim()) {
      showToast('warning', 'Debe proporcionar un motivo de rechazo');
      return;
    }
    
    setLoading(true);
    try {
      // Aquí iría la llamada al API
      // await api.post(`/approvals/${selectedRequest.id}`, { action: 'REJECT', comment: comentario });
      
      await new Promise(resolve => setTimeout(resolve, 800));
      
      setRequests(prev => prev.filter(r => r.id !== selectedRequest.id));
      showToast('success', `Solicitud de ${selectedRequest.empleado} rechazada`);
      setShowModal(false);
    } catch (err: any) {
      showToast('error', err?.response?.data?.error || 'Error al rechazar');
    } finally {
      setLoading(false);
    }
  }

  const columns = [
    {
      key: 'empleado',
      header: 'Empleado',
      render: (req: Request) => (
        <div>
          <div className="font-semibold text-neutral-800">{req.empleado}</div>
          <div className="text-xs text-neutral-500">{req.edad}</div>
        </div>
      )
    },
    {
      key: 'tipo',
      header: 'Tipo',
      render: (req: Request) => <Badge variant="info">{req.tipo}</Badge>
    },
    {
      key: 'periodo',
      header: 'Período',
      render: (req: Request) => (
        <div className="text-sm">
          <div>{formatDateShort(req.inicio)}</div>
          <div className="text-gray-500">{formatDateShort(req.fin)}</div>
        </div>
      )
    },
    {
      key: 'dias',
      header: 'Días',
      render: (req: Request) => (
        <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-primary-100 text-primary-700 font-bold text-lg">
          {req.dias}
        </span>
      )
    },
    {
      key: 'motivo',
      header: 'Motivo',
      render: (req: Request) => (
        <span className="text-sm text-neutral-600 max-w-xs truncate block">
          {req.motivo}
        </span>
      )
    },
    {
      key: 'actions',
      header: 'Acciones',
      render: (req: Request) => (
        <Button size="sm" onClick={() => handleOpenModal(req)}>
          Revisar
        </Button>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-primary-700">Bandeja de Aprobaciones</h2>
        <p className="text-neutral-600 mt-1">Solicitudes pendientes de tu equipo</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-accent-50 to-accent-100 border-l-4 border-accent-500">
          <div className="text-5xl font-bold text-accent-600">{requests.length}</div>
          <p className="text-sm text-neutral-600 mt-2 font-medium">Pendientes de revisión</p>
        </Card>
        
        <Card className="bg-gradient-to-br from-primary-50 to-primary-100 border-l-4 border-primary-500">
          <div className="text-5xl font-bold text-primary-600">{requests.reduce((sum, r) => sum + r.dias, 0)}</div>
          <p className="text-sm text-neutral-600 mt-2 font-medium">Días totales solicitados</p>
        </Card>
        
        <Card className="bg-gradient-to-br from-neutral-50 to-neutral-200 border-l-4 border-neutral-400">
          <div className="text-5xl font-bold text-neutral-700">
            {new Set(requests.map(r => r.empleado)).size}
          </div>
          <p className="text-sm text-neutral-600 mt-2 font-medium">Empleados con solicitudes</p>
        </Card>
      </div>

      <Card>
        <Table
          columns={columns}
          data={requests}
          keyExtractor={(req) => req.id}
          emptyMessage="No hay solicitudes pendientes"
        />
      </Card>

      {/* Modal de revisión */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Revisar Solicitud"
        size="lg"
      >
        {selectedRequest && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4 p-4 bg-accent-50 border border-accent-200 rounded-lg">
              <div>
                <p className="text-sm text-neutral-600 font-medium">Empleado</p>
                <p className="font-semibold text-neutral-800">{selectedRequest.empleado}</p>
              </div>
              <div>
                <p className="text-sm text-neutral-600 font-medium">Tipo</p>
                <p className="font-semibold text-neutral-800">{selectedRequest.tipo}</p>
              </div>
              <div>
                <p className="text-sm text-neutral-600 font-medium">Período</p>
                <p className="font-semibold text-neutral-800">
                  {formatDateShort(selectedRequest.inicio)} - {formatDateShort(selectedRequest.fin)}
                </p>
              </div>
              <div>
                <p className="text-sm text-neutral-600 font-medium">Días hábiles</p>
                <p className="font-semibold text-primary-600 text-lg">{selectedRequest.dias} días</p>
              </div>
            </div>

            <div>
              <p className="text-sm font-semibold text-neutral-700 mb-2">Motivo:</p>
              <p className="text-neutral-800 p-4 bg-neutral-50 border border-neutral-200 rounded-lg">{selectedRequest.motivo}</p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-neutral-700 mb-2">
                Comentario {' '}
                <span className="text-neutral-500 font-normal">(opcional para aprobar, requerido para rechazar)</span>
              </label>
              <textarea
                value={comentario}
                onChange={(e) => setComentario(e.target.value)}
                rows={3}
                className="w-full px-4 py-3 border border-neutral-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                placeholder="Agrega un comentario sobre tu decisión..."
              />
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                variant="primary"
                onClick={handleApprove}
                isLoading={loading}
                className="flex-1"
              >
                Aprobar
              </Button>
              <Button
                variant="danger"
                onClick={handleReject}
                isLoading={loading}
                className="flex-1"
              >
                Rechazar
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
