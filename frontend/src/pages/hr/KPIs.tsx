import { useState } from 'react';
import { Card, Button, Select, Badge } from '../../components/ui';

export default function HRKPIs() {
  const [periodo, setPeriodo] = useState('mes');
  const [area, setArea] = useState('todas');

  // Mock data - será reemplazado con datos del API
  const kpis = {
    totalSolicitudes: 156,
    aprobadas: 132,
    rechazadas: 18,
    pendientes: 6,
    diasTotales: 1248,
    promedioAprobacion: 2.3,
    tasaAprobacion: 84.6
  };

  const porTipo = [
    { tipo: 'Vacaciones', cantidad: 89, dias: 712, porcentaje: 57 },
    { tipo: 'Cita médica', cantidad: 34, dias: 34, porcentaje: 22 },
    { tipo: 'Incapacidad', cantidad: 18, dias: 216, porcentaje: 12 },
    { tipo: 'Luto', cantidad: 8, dias: 24, porcentaje: 5 },
    { tipo: 'Maternidad', cantidad: 5, dias: 210, porcentaje: 3 },
    { tipo: 'Paternidad', cantidad: 2, dias: 52, porcentaje: 1 }
  ];

  const porArea = [
    { area: 'Tecnología', solicitudes: 45, dias: 360, empleados: 12 },
    { area: 'Ventas', solicitudes: 38, dias: 304, empleados: 10 },
    { area: 'Operaciones', solicitudes: 32, dias: 256, empleados: 8 },
    { area: 'Administración', solicitudes: 25, dias: 200, empleados: 6 },
    { area: 'Marketing', solicitudes: 16, dias: 128, empleados: 4 }
  ];

  const topEmpleados = [
    { nombre: 'Carlos Rodríguez', solicitudes: 8, dias: 64, area: 'Tecnología' },
    { nombre: 'Ana Martínez', solicitudes: 7, dias: 56, area: 'Ventas' },
    { nombre: 'Luis Fernández', solicitudes: 6, dias: 48, area: 'Operaciones' },
    { nombre: 'María González', solicitudes: 6, dias: 48, area: 'Tecnología' },
    { nombre: 'Pedro Sánchez', solicitudes: 5, dias: 40, area: 'Ventas' }
  ];

  function handleExportCSV() {
    // Simular export CSV
    const csvContent = [
      ['Tipo', 'Cantidad', 'Días', 'Porcentaje'],
      ...porTipo.map(item => [item.tipo, item.cantidad, item.dias, `${item.porcentaje}%`])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reporte-ausencias-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-primary-700">Panel de KPIs</h2>
          <p className="text-neutral-600 mt-1">Análisis y métricas de ausencias</p>
        </div>
        <Button onClick={handleExportCSV}>
          📊 Exportar CSV
        </Button>
      </div>

      {/* Filtros */}
      <Card>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Select
            label="Período"
            value={periodo}
            onChange={(e) => setPeriodo(e.target.value)}
            options={[
              { value: 'semana', label: 'Última semana' },
              { value: 'mes', label: 'Último mes' },
              { value: 'trimestre', label: 'Último trimestre' },
              { value: 'año', label: 'Último año' }
            ]}
          />
          <Select
            label="Área"
            value={area}
            onChange={(e) => setArea(e.target.value)}
            options={[
              { value: 'todas', label: 'Todas las áreas' },
              { value: 'tecnologia', label: 'Tecnología' },
              { value: 'ventas', label: 'Ventas' },
              { value: 'operaciones', label: 'Operaciones' },
              { value: 'admin', label: 'Administración' },
              { value: 'marketing', label: 'Marketing' }
            ]}
          />
        </div>
      </Card>

      {/* KPIs principales */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-primary-50 to-primary-100 border-l-4 border-primary-500">
          <div className="text-4xl font-bold text-primary-600">{kpis.totalSolicitudes}</div>
          <p className="text-sm text-neutral-600 mt-2 font-medium">Total Solicitudes</p>
        </Card>
        
        <Card className="bg-gradient-to-br from-success-50 to-success-100 border-l-4 border-success-500">
          <div className="text-4xl font-bold text-success-600">{kpis.tasaAprobacion}%</div>
          <p className="text-sm text-neutral-600 mt-2 font-medium">Tasa de Aprobación</p>
        </Card>
        
        <Card className="bg-gradient-to-br from-accent-50 to-accent-100 border-l-4 border-accent-500">
          <div className="text-4xl font-bold text-accent-600">{kpis.diasTotales}</div>
          <p className="text-sm text-neutral-600 mt-2 font-medium">Días Totales</p>
        </Card>
        
        <Card className="bg-gradient-to-br from-neutral-50 to-neutral-200 border-l-4 border-neutral-400">
          <div className="text-4xl font-bold text-neutral-700">{kpis.promedioAprobacion}</div>
          <p className="text-sm text-neutral-600 mt-2 font-medium">Días Promedio Aprobación</p>
        </Card>
      </div>

      {/* Distribución de estados */}
      <Card title="Distribución por Estado">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-success-50 border border-success-200 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-neutral-700">Aprobadas</span>
              <Badge variant="success">{kpis.aprobadas}</Badge>
            </div>
            <div className="mt-3 bg-success-200 rounded-full h-3">
              <div 
                className="bg-success-600 h-3 rounded-full transition-all" 
                style={{ width: `${(kpis.aprobadas / kpis.totalSolicitudes) * 100}%` }}
              />
            </div>
          </div>
          
          <div className="p-4 bg-danger-50 border border-danger-200 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-neutral-700">Rechazadas</span>
              <Badge variant="danger">{kpis.rechazadas}</Badge>
            </div>
            <div className="mt-3 bg-danger-200 rounded-full h-3">
              <div 
                className="bg-danger-600 h-3 rounded-full transition-all" 
                style={{ width: `${(kpis.rechazadas / kpis.totalSolicitudes) * 100}%` }}
              />
            </div>
          </div>
          
          <div className="p-4 bg-accent-50 border border-accent-200 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-neutral-700">Pendientes</span>
              <Badge variant="warning">{kpis.pendientes}</Badge>
            </div>
            <div className="mt-3 bg-accent-200 rounded-full h-3">
              <div 
                className="bg-accent-600 h-3 rounded-full transition-all" 
                style={{ width: `${(kpis.pendientes / kpis.totalSolicitudes) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </Card>

      {/* Solicitudes por tipo */}
      <Card title="Solicitudes por Tipo">
        <div className="space-y-3">
          {porTipo.map((item) => (
            <div key={item.tipo} className="flex items-center gap-4 p-3 bg-neutral-50 rounded-lg hover:bg-accent-50 transition-colors">
              <div className="w-36 text-sm font-semibold text-neutral-800">{item.tipo}</div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-neutral-600 font-medium">{item.cantidad} solicitudes</span>
                  <span className="text-xs text-neutral-600 font-medium">{item.dias} días</span>
                </div>
                <div className="bg-neutral-200 rounded-full h-3">
                  <div 
                    className="bg-primary-600 h-3 rounded-full transition-all shadow-sm" 
                    style={{ width: `${item.porcentaje}%` }}
                  />
                </div>
              </div>
              <div className="w-16 text-right text-base font-bold text-primary-600">
                {item.porcentaje}%
              </div>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Por área */}
        <Card title="Solicitudes por Área">
          <div className="space-y-3">
            {porArea.map((item) => (
              <div key={item.area} className="p-4 bg-accent-50 border border-accent-200 rounded-lg hover:bg-accent-100 transition-colors">
                <div className="flex items-center justify-between mb-3">
                  <span className="font-semibold text-neutral-800">{item.area}</span>
                  <Badge variant="primary">{item.empleados} empleados</Badge>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-neutral-600 font-medium">Solicitudes:</span>
                    <span className="ml-2 font-bold text-primary-600">{item.solicitudes}</span>
                  </div>
                  <div>
                    <span className="text-neutral-600 font-medium">Días:</span>
                    <span className="ml-2 font-bold text-primary-600">{item.dias}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Top empleados */}
        <Card title="Top Empleados (Más Solicitudes)">
          <div className="space-y-3">
            {topEmpleados.map((emp, idx) => (
              <div key={emp.nombre} className="flex items-center gap-3 p-4 bg-accent-50 border border-accent-200 rounded-lg hover:bg-accent-100 transition-colors">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center font-bold text-primary-700 text-lg">
                  {idx + 1}
                </div>
                <div className="flex-1">
                  <div className="font-semibold text-neutral-800">{emp.nombre}</div>
                  <div className="text-xs text-neutral-500 mt-1">{emp.area}</div>
                </div>
                <div className="text-right">
                  <div className="text-base font-bold text-primary-600">{emp.solicitudes}</div>
                  <div className="text-xs text-neutral-500">{emp.dias} días</div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
