import { useState } from 'react';
import { Card, Table, Button, Modal, Input, Select, useToast } from '../../components/ui';

interface Policy {
  id: number;
  tipo: string;
  diasAnuales: number;
  acumulable: boolean;
  requiereSoporte: boolean;
}

export default function HRPolicies() {
  const { showToast } = useToast();
  const [showModal, setShowModal] = useState(false);
  const [editingPolicy, setEditingPolicy] = useState<Policy | null>(null);
  const [tipo, setTipo] = useState('');
  const [diasAnuales, setDiasAnuales] = useState('');
  const [acumulable, setAcumulable] = useState(false);
  const [requiereSoporte, setRequiereSoporte] = useState(false);
  const [loading, setLoading] = useState(false);

  const [policies, setPolicies] = useState<Policy[]>([
    { id: 1, tipo: 'Vacaciones', diasAnuales: 15, acumulable: true, requiereSoporte: false },
    { id: 2, tipo: 'Permisos Personales', diasAnuales: 5, acumulable: false, requiereSoporte: false },
    { id: 3, tipo: 'Días Médicos', diasAnuales: 10, acumulable: true, requiereSoporte: true },
    { id: 4, tipo: 'Maternidad', diasAnuales: 126, acumulable: false, requiereSoporte: true },
    { id: 5, tipo: 'Paternidad', diasAnuales: 8, acumulable: false, requiereSoporte: true },
    { id: 6, tipo: 'Luto', diasAnuales: 5, acumulable: false, requiereSoporte: false }
  ]);

  function handleOpenModal(policy?: Policy) {
    if (policy) {
      setEditingPolicy(policy);
      setTipo(policy.tipo);
      setDiasAnuales(policy.diasAnuales.toString());
      setAcumulable(policy.acumulable);
      setRequiereSoporte(policy.requiereSoporte);
    } else {
      setEditingPolicy(null);
      setTipo('');
      setDiasAnuales('');
      setAcumulable(false);
      setRequiereSoporte(false);
    }
    setShowModal(true);
  }

  async function handleSave() {
    if (!tipo || !diasAnuales) {
      showToast('warning', 'Complete todos los campos');
      return;
    }

    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500));

      if (editingPolicy) {
        setPolicies(prev => prev.map(p => 
          p.id === editingPolicy.id 
            ? { ...p, tipo, diasAnuales: parseInt(diasAnuales), acumulable, requiereSoporte } 
            : p
        ));
        showToast('success', 'Política actualizada');
      } else {
        const newPolicy = { 
          id: Date.now(), 
          tipo, 
          diasAnuales: parseInt(diasAnuales), 
          acumulable, 
          requiereSoporte 
        };
        setPolicies(prev => [...prev, newPolicy]);
        showToast('success', 'Política agregada');
      }
      setShowModal(false);
    } catch (err) {
      showToast('error', 'Error al guardar');
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: number) {
    if (!confirm('¿Está seguro de eliminar esta política?')) return;

    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      setPolicies(prev => prev.filter(p => p.id !== id));
      showToast('success', 'Política eliminada');
    } catch (err) {
      showToast('error', 'Error al eliminar');
    } finally {
      setLoading(false);
    }
  }

  const columns = [
    {
      key: 'tipo',
      header: 'Tipo de Ausencia',
      render: (p: Policy) => <span className="font-semibold text-neutral-800">{p.tipo}</span>
    },
    {
      key: 'diasAnuales',
      header: 'Días Anuales',
      render: (p: Policy) => (
        <span className="inline-flex items-center justify-center px-4 py-1.5 rounded-full bg-primary-100 text-primary-700 font-bold text-lg">
          {p.diasAnuales}
        </span>
      )
    },
    {
      key: 'acumulable',
      header: 'Acumulable',
      render: (p: Policy) => (
        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
          p.acumulable ? 'bg-success-100 text-success-700' : 'bg-neutral-100 text-neutral-600'
        }`}>
          {p.acumulable ? '✓ Sí' : '✗ No'}
        </span>
      )
    },
    {
      key: 'requiereSoporte',
      header: 'Requiere Soporte',
      render: (p: Policy) => (
        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
          p.requiereSoporte ? 'bg-accent-100 text-accent-700' : 'bg-neutral-100 text-neutral-600'
        }`}>
          {p.requiereSoporte ? '✓ Sí' : '✗ No'}
        </span>
      )
    },
    {
      key: 'actions',
      header: 'Acciones',
      render: (p: Policy) => (
        <div className="flex gap-2">
          <Button size="sm" variant="ghost" onClick={() => handleOpenModal(p)}>
            Editar
          </Button>
          <Button size="sm" variant="danger" onClick={() => handleDelete(p.id)}>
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
          <h2 className="text-3xl font-bold text-primary-700">Gestión de Políticas</h2>
          <p className="text-neutral-600 mt-1">Configure las políticas de ausencias y días disponibles</p>
        </div>
        <Button onClick={() => handleOpenModal()}>+ Nueva Política</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-primary-50 to-primary-100 border-l-4 border-primary-500">
          <div className="text-5xl font-bold text-primary-600">{policies.length}</div>
          <p className="text-sm text-neutral-600 mt-2 font-medium">Políticas configuradas</p>
        </Card>
        
        <Card className="bg-gradient-to-br from-accent-50 to-accent-100 border-l-4 border-accent-500">
          <div className="text-5xl font-bold text-accent-600">
            {policies.reduce((sum, p) => sum + p.diasAnuales, 0)}
          </div>
          <p className="text-sm text-neutral-600 mt-2 font-medium">Días totales anuales</p>
        </Card>
        
        <Card className="bg-gradient-to-br from-success-50 to-success-100 border-l-4 border-success-500">
          <div className="text-5xl font-bold text-success-600">
            {policies.filter(p => p.acumulable).length}
          </div>
          <p className="text-sm text-neutral-600 mt-2 font-medium">Políticas acumulables</p>
        </Card>
      </div>

      <Card>
        <Table
          columns={columns}
          data={policies}
          keyExtractor={(p) => p.id}
          emptyMessage="No hay políticas configuradas"
        />
      </Card>

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editingPolicy ? 'Editar Política' : 'Nueva Política'}
      >
        <div className="space-y-4">
          <Input
            label="Tipo de Ausencia"
            type="text"
            value={tipo}
            onChange={(e) => setTipo(e.target.value)}
            placeholder="Ej: Vacaciones"
            required
          />
          
          <Input
            label="Días Anuales"
            type="number"
            value={diasAnuales}
            onChange={(e) => setDiasAnuales(e.target.value)}
            placeholder="15"
            required
            min="0"
          />

          <div className="space-y-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={acumulable}
                onChange={(e) => setAcumulable(e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-neutral-700">
                Los días no utilizados se acumulan para el próximo año
              </span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={requiereSoporte}
                onChange={(e) => setRequiereSoporte(e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-neutral-700">
                Requiere adjuntar soporte documental (médico, legal, etc.)
              </span>
            </label>
          </div>

          <div className="flex gap-3 pt-4">
            <Button onClick={handleSave} isLoading={loading} className="flex-1">
              {editingPolicy ? 'Actualizar' : 'Agregar'}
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
