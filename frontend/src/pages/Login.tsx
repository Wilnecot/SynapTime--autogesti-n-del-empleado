import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { Button, Input, Card } from '../components/ui';
import { useToast } from '../components/ui';

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const { showToast } = useToast();
  const [email, setEmail] = useState('superadmin@example.com');
  const [password, setPassword] = useState('ChangeMe123!');
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      showToast('success', 'Inicio de sesión exitoso');
      nav('/');
    } catch (err: any) {
      showToast('error', err?.response?.data?.error || 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-500 to-primary-700 p-4">
      <Card className="w-full max-w-md shadow-2xl">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-accent-500 rounded-full mb-4">
            <span className="text-3xl font-bold text-white">ST</span>
          </div>
          <h1 className="text-3xl font-bold text-primary-600 mb-2">SynapTime</h1>
          <p className="text-neutral-600">Sistema de Gestión de Ausencias</p>
        </div>
        
        <form onSubmit={onSubmit} className="space-y-4">
          <Input
            label="Correo electrónico"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="usuario@ejemplo.com"
          />
          
          <Input
            label="Contraseña"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="••••••••"
          />
          
          <Button type="submit" className="w-full" isLoading={loading}>
            {loading ? 'Iniciando sesión...' : 'Iniciar sesión'}
          </Button>
        </form>
        
        <div className="mt-6 p-4 bg-accent-50 border border-accent-200 rounded-lg text-sm">
          <p className="font-semibold text-accent-900 mb-2">Credenciales de prueba:</p>
          <p className="text-accent-800">Email: superadmin@example.com</p>
          <p className="text-accent-800">Contraseña: ChangeMe123!</p>
        </div>
      </Card>
    </div>
  );
}
