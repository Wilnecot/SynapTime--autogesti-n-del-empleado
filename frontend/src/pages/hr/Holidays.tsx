import { useState } from 'react';
import { Card, Table, Button, Modal, Input, useToast } from '../../components/ui';
import { formatDateShort } from '../../utils/dates';

interface Holiday {
  id: number;
  fecha: string;
  descripcion: string;
}

export default function HRHolidays() {
  const { showToast } = useToast();
  const [showModal, setShowModal] = useState(false);
  const [editingHoliday, setEditingHoliday] = useState<Holiday | null>(null);
  const [fecha, setFecha] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [loading, setLoading] = useState(false);

  const [holidays, setHolidays] = useState<Holiday[]>([
    { id: 1, fecha: '2025-12-25', descripcion: 'Navidad' },
    { id: 2, fecha: '2026-01-01', descripcion: 'Año Nuevo' },
    { id: 3, fecha: '2026-01-06', descripcion: 'Reyes Magos' },
    { id: 4, fecha: '2026-03-24', descripcion: 'Jueves Santo' },
    { id: 5, fecha: '2026-03-25', descripcion: 'Viernes Santo' },
    { id: 6, fecha: '2026-05-01', descripcion: 'Día del Trabajo' },
    { id: 7, fecha: '2026-07-20', descripcion: 'Día de la Independencia' },
    { id: 8, fecha: '2026-08-07', descripcion: 'Batalla de Boyacá' },
    { id: 9, fecha: '2026-12-08', descripcion: 'Inmaculada Concepción' }
  ]);

  function handleOpenModal(holiday?: Holiday) {
    if (holiday) {
      setEditingHoliday(holiday);
      setFecha(holiday.fecha);
      setDescripcion(holiday.descripcion);
    } else {
      setEditingHoliday(null);
      setFecha('');
      setDescripcion('');
    }
    setShowModal(true);
  }

  async function handleSave() {
    if (!fecha || !descripcion.trim()) {
      showToast('warning', 'Complete todos los campos');
      return;
    }

    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500));

      if (editingHoliday) {
        setHolidays(prev => prev.map(h => 
          h.id === editingHoliday.id ? { ...h, fecha, descripcion } : h
        ));
        showToast('success', 'Feriado actualizado');
      } else {
        const newHoliday = { id: Date.now(), fecha, descripcion };
        setHolidays(prev => [...prev, newHoliday].sort((a, b) => a.fecha.localeCompare(b.fecha)));
        showToast('success', 'Feriado agregado');
      }
      setShowModal(false);
    } catch (err) {
      showToast('error', 'Error al guardar');
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: number) {
    if (!confirm('¿Está seguro de eliminar este feriado?')) return;

    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      setHolidays(prev => prev.filter(h => h.id !== id));
      showToast('success', 'Feriado eliminado');
    } catch (err) {
      showToast('error', 'Error al eliminar');
    } finally {
      setLoading(false);
    }
  }

  const columns = [
    {
      key: 'fecha',
      header: 'Fecha',
      render: (h: Holiday) => (
        <div>
          <div className="font-bold text-primary-600 text-lg">{formatDateShort(h.fecha)}</div>
          <div className="text-xs text-neutral-500 capitalize">
            {new Date(h.fecha).toLocaleDateString('es-ES', { weekday: 'long' })}
          </div>
        </div>
      )
    },
    {
      key: 'descripcion',
      header: 'Descripción',
      render: (h: Holiday) => <span className="font-semibold text-neutral-800">{h.descripcion}</span>
    },
    {
      key: 'actions',
      header: 'Acciones',
      render: (h: Holiday) => (
        <div className="flex gap-2">
          <Button size="sm" variant="ghost" onClick={() => handleOpenModal(h)}>
            Editar
          </Button>
          <Button size="sm" variant="danger" onClick={() => handleDelete(h.id)}>
            Eliminar
          </Button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-primary-700">Gestión de Feriados</h2>
          <p className="text-neutral-600 mt-1">Configure los días festivos para el cálculo de ausencias</p>
        </div>
        <Button onClick={() => handleOpenModal()}>+ Agregar Feriado</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-primary-50 to-primary-100 border-l-4 border-primary-500">
          <div className="text-5xl font-bold text-primary-600">{holidays.length}</div>
          <p className="text-sm text-neutral-600 mt-2 font-medium">Feriados configurados</p>
        </Card>
        
        <Card className="bg-gradient-to-br from-accent-50 to-accent-100 border-l-4 border-accent-500">
          <div className="text-5xl font-bold text-accent-600">
            {holidays.filter(h => new Date(h.fecha) > new Date()).length}
          </div>
          <p className="text-sm text-neutral-600 mt-2 font-medium">Próximos feriados</p>
        </Card>
        
        <Card className="bg-gradient-to-br from-neutral-50 to-neutral-200 border-l-4 border-neutral-400">
          <div className="text-5xl font-bold text-neutral-700">
            {new Date().getFullYear()}
          </div>
          <p className="text-sm text-neutral-600 mt-2 font-medium">Año actual</p>
        </Card>
      </div>

      <Card>
        <Table
          columns={columns}
          data={holidays}
          keyExtractor={(h) => h.id}
          emptyMessage="No hay feriados configurados"
        />
      </Card>

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editingHoliday ? 'Editar Feriado' : 'Nuevo Feriado'}
      >
        <div className="space-y-4">
          <Input
            label="Fecha"
            type="date"
            value={fecha}
            onChange={(e) => setFecha(e.target.value)}
            required
          />
          
          <Input
            label="Descripción"
            type="text"
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            placeholder="Ej: Día de la Independencia"
            required
          />

          <div className="flex gap-3 pt-4">
            <Button onClick={handleSave} isLoading={loading} className="flex-1">
              {editingHoliday ? 'Actualizar' : 'Agregar'}
            </Button>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancelar
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
