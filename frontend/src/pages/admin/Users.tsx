import { useState, useEffect } from 'react';
import { Card, Table, Badge, Button, Modal, Input, useToast } from '../../components/ui';
import { api } from '../../api/client';

interface User {
  id: number;
  nombre: string;
  email: string;
  rol: 'Empleado' | 'Supervisor' | 'RRHH' | 'Admin' | 'SuperAdmin';
  departamento?: string | null;
  puesto?: string | null;
  supervisor_id?: number | null;
  activo: boolean;
  created_at: string;
}

export default function AdminUsers() {
  const { showToast } = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    password: '',
    rol: 'Empleado' as User['rol'],
    departamento: '',
    puesto: '',
    supervisor_id: ''
  });

  useEffect(() => {
    loadUsers();
  }, []);

  async function loadUsers() {
    try {
      setLoading(true);
      const res = await api.get('/api/admin/users');
      setUsers(res.data.data);
    } catch (error: any) {
      showToast('error', error?.response?.data?.error || 'Error al cargar usuarios');
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...formData,
        supervisor_id: formData.supervisor_id ? parseInt(formData.supervisor_id) : null,
        departamento: formData.departamento || null,
        puesto: formData.puesto || null
      };
      
      if (editingUser) {
        await api.put(`/api/admin/users/${editingUser.id}`, payload);
        showToast('success', 'Usuario actualizado exitosamente');
      } else {
        await api.post('/api/admin/users', payload);
        showToast('success', 'Usuario creado exitosamente');
      }
      setShowModal(false);
      resetForm();
      loadUsers();
    } catch (error: any) {
      showToast('error', error?.response?.data?.error || 'Error al guardar usuario');
    } finally {
      setLoading(false);
    }
  }

  async function handleToggleStatus(user: User) {
    if (!confirm(`¿Estás seguro de ${user.activo ? 'suspender' : 'activar'} a ${user.nombre}?`)) {
      return;
    }
    
    try {
      setLoading(true);
      await api.patch(`/api/admin/users/${user.id}/toggle-status`);
      showToast('success', `Usuario ${user.activo ? 'suspendido' : 'activado'} exitosamente`);
      loadUsers();
    } catch (error: any) {
      showToast('error', error?.response?.data?.error || 'Error al cambiar estado del usuario');
    } finally {
      setLoading(false);
    }
  }

  function openCreateModal() {
    resetForm();
    setEditingUser(null);
    setShowModal(true);
  }

  function openEditModal(user: User) {
    setEditingUser(user);
    setFormData({
      nombre: user.nombre,
      email: user.email,
      password: '',
      rol: user.rol,
      departamento: user.departamento || '',
      puesto: user.puesto || '',
      supervisor_id: user.supervisor_id?.toString() || ''
    });
    setShowModal(true);
  }

  function resetForm() {
    setFormData({
      nombre: '',
      email: '',
      password: '',
      rol: 'Empleado',
      departamento: '',
      puesto: '',
      supervisor_id: ''
    });
  }

  const columns = [
    {
      key: 'nombre',
      header: 'Nombre',
      render: (user: User) => (
        <div>
          <div className="font-semibold text-neutral-800">{user.nombre}</div>
          <div className="text-xs text-neutral-500">{user.email}</div>
        </div>
      )
    },
    {
      key: 'departamento',
      header: 'Departamento / Puesto',
      render: (user: User) => (
        <div>
          <div className="text-sm text-neutral-800">{user.departamento || '-'}</div>
          <div className="text-xs text-neutral-500">{user.puesto || '-'}</div>
        </div>
      )
    },
    {
      key: 'rol',
      header: 'Rol',
      render: (user: User) => {
        const variants: Record<string, 'success' | 'info' | 'warning' | 'danger'> = {
          SuperAdmin: 'danger',
          Admin: 'danger',
          RRHH: 'warning',
          Supervisor: 'info',
          Empleado: 'success'
        };
        return <Badge variant={variants[user.rol] || 'default'}>{user.rol}</Badge>;
      }
    },
    {
      key: 'estado',
      header: 'Estado',
      render: (user: User) => (
        <Badge variant={user.activo ? 'success' : 'danger'}>
          {user.activo ? 'Activo' : 'Suspendido'}
        </Badge>
      )
    },
    {
      key: 'acciones',
      header: 'Acciones',
      render: (user: User) => (
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => openEditModal(user)}
          >
            Editar
          </Button>
          <Button
            size="sm"
            variant={user.activo ? 'danger' : 'primary'}
            onClick={() => handleToggleStatus(user)}
          >
            {user.activo ? 'Suspender' : 'Activar'}
          </Button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-neutral-800">Gestión de Usuarios</h1>
          <p className="text-neutral-600 mt-1">Administra las cuentas de usuario del sistema</p>
        </div>
        <Button onClick={openCreateModal}>
          + Crear Usuario
        </Button>
      </div>

      <Card>
        <Table
          columns={columns}
          data={users}
          keyExtractor={(user) => user.id}
          emptyMessage="No hay usuarios registrados"
        />
      </Card>

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editingUser ? 'Editar Usuario' : 'Crear Nuevo Usuario'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Nombre completo"
            value={formData.nombre}
            onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
            required
            placeholder="Ej: Juan Pérez"
          />

          <Input
            label="Email"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            required
            placeholder="usuario@ejemplo.com"
          />

          <Input
            label={editingUser ? 'Nueva Contraseña (dejar vacío para no cambiar)' : 'Contraseña'}
            type="password"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            required={!editingUser}
            placeholder="Mínimo 8 caracteres"
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Departamento"
              value={formData.departamento}
              onChange={(e) => setFormData({ ...formData, departamento: e.target.value })}
              placeholder="Ej: Ventas, IT, RRHH"
            />
            <Input
              label="Puesto"
              value={formData.puesto}
              onChange={(e) => setFormData({ ...formData, puesto: e.target.value })}
              placeholder="Ej: Analista, Gerente"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              Rol
            </label>
            <select
              value={formData.rol}
              onChange={(e) => setFormData({ ...formData, rol: e.target.value as User['rol'] })}
              className="w-full px-4 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              required
            >
              <option value="Empleado">Empleado</option>
              <option value="Supervisor">Supervisor</option>
              <option value="RRHH">RRHH</option>
              <option value="Admin">Admin</option>
              <option value="SuperAdmin">SuperAdmin</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              Supervisor (opcional)
            </label>
            <select
              value={formData.supervisor_id}
              onChange={(e) => setFormData({ ...formData, supervisor_id: e.target.value })}
              className="w-full px-4 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="">Sin supervisor</option>
              {users.filter(u => u.rol === 'Supervisor' || u.rol === 'Admin' || u.rol === 'SuperAdmin').map(supervisor => (
                <option key={supervisor.id} value={supervisor.id}>
                  {supervisor.nombre} ({supervisor.rol})
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setShowModal(false)}
              className="flex-1"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              isLoading={loading}
              className="flex-1"
            >
              {editingUser ? 'Actualizar' : 'Crear'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
