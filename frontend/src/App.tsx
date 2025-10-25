import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './auth/AuthContext';
import { ToastProvider } from './components/ui';
import Login from './pages/Login';
import EmpDashboard from './pages/employee/Dashboard';
import NewRequest from './pages/employee/NewRequest';
import MyRequests from './pages/employee/MyRequests';
import SupInbox from './pages/supervisor/Inbox';
import TeamCalendar from './pages/supervisor/TeamCalendar';
import HRPolicies from './pages/hr/Policies';
import HRHolidays from './pages/hr/Holidays';
import HRKPIs from './pages/hr/KPIs';
import AdminUsers from './pages/admin/Users';

function Protected({ roles }: { roles: string[] }) {
  const { token, role } = useAuth();
  if (!token) return <Navigate to="/login" replace />;
  if (roles.length && role && !roles.includes(role)) return <Navigate to="/" replace />;
  return <Outlet />;
}

function RoleBasedRedirect() {
  const { role } = useAuth();
  
  if (role === 'Empleado') return <Navigate to="/employee/dashboard" replace />;
  if (role === 'Supervisor') return <Navigate to="/supervisor/inbox" replace />;
  if (role === 'RRHH') return <Navigate to="/hr/kpis" replace />;
  if (role === 'Admin' || role === 'SuperAdmin') return <Navigate to="/admin/users" replace />;
  
  return <Navigate to="/login" replace />;
}

function Layout({ children }: { children: React.ReactNode }) {
  const { user, role, logout } = useAuth();
  
  const getMenuItems = () => {
    if (role === 'Empleado') {
      return [
        { label: 'Dashboard', path: '/employee/dashboard' },
        { label: 'Nueva Solicitud', path: '/employee/new' },
        { label: 'Mis Solicitudes', path: '/employee/requests' }
      ];
    }
    if (role === 'Supervisor') {
      return [
        { label: 'Inbox', path: '/supervisor/inbox' },
        { label: 'Calendario Equipo', path: '/supervisor/calendar' }
      ];
    }
    if (role === 'RRHH') {
      return [
        { label: 'KPIs', path: '/hr/kpis' },
        { label: 'Políticas', path: '/hr/policies' },
        { label: 'Feriados', path: '/hr/holidays' }
      ];
    }
    if (role === 'Admin' || role === 'SuperAdmin') {
      return [
        { label: 'Usuarios', path: '/admin/users' },
        { label: 'KPIs', path: '/hr/kpis' },
        { label: 'Políticas', path: '/hr/policies' },
        { label: 'Feriados', path: '/hr/holidays' }
      ];
    }
    return [];
  };
  
  return (
    <div className="min-h-screen bg-neutral-100">
      <header className="bg-gradient-to-r from-primary-600 to-primary-500 shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-accent-500 rounded-lg flex items-center justify-center">
                <span className="text-lg font-bold text-white">ST</span>
              </div>
              <h1 className="text-xl font-bold text-white">SynapTime</h1>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-sm text-white">
                <span className="font-medium">{user?.nombre}</span>
                <span className="ml-2 px-2 py-1 bg-white/20 rounded text-xs">{role}</span>
              </div>
              <button 
                className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors font-medium"
                onClick={logout}
              >
                Salir
              </button>
            </div>
          </div>
          <nav className="flex gap-2">
            {getMenuItems().map((item) => (
              <a
                key={item.path}
                href={item.path}
                className="px-4 py-2 text-white hover:bg-white/20 rounded-lg transition-colors text-sm font-medium"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </header>
      <main className="p-6 max-w-7xl mx-auto">{children}</main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <Routes>
        <Route path="/login" element={<Login />} />

        <Route element={<Protected roles={["Empleado", "Supervisor", "RRHH", "Admin", "SuperAdmin"]} />}>
          <Route path="/" element={<RoleBasedRedirect />} />
        </Route>

        <Route element={<Protected roles={["Empleado"]} />}>
          <Route path="/employee/dashboard" element={<Layout><EmpDashboard /></Layout>} />
          <Route path="/employee/new" element={<Layout><NewRequest /></Layout>} />
          <Route path="/employee/requests" element={<Layout><MyRequests /></Layout>} />
        </Route>

        <Route element={<Protected roles={["Supervisor"]} />}>
          <Route path="/supervisor/inbox" element={<Layout><SupInbox /></Layout>} />
          <Route path="/supervisor/calendar" element={<Layout><TeamCalendar /></Layout>} />
        </Route>

        <Route element={<Protected roles={["RRHH", "Admin", "SuperAdmin"]} />}>
          <Route path="/hr/policies" element={<Layout><HRPolicies /></Layout>} />
          <Route path="/hr/holidays" element={<Layout><HRHolidays /></Layout>} />
          <Route path="/hr/kpis" element={<Layout><HRKPIs /></Layout>} />
        </Route>

        <Route element={<Protected roles={["Admin", "SuperAdmin"]} />}>
          <Route path="/admin/users" element={<Layout><AdminUsers /></Layout>} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </ToastProvider>
    </AuthProvider>
  );
}
