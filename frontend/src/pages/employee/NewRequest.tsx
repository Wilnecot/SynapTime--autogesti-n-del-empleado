import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Input, Card, useToast } from '../../components/ui';
import { CalendarPicker } from '../../components/CalendarPicker';
import { requestService } from '../../services/requestService';
import { useAvailability } from '../../hooks/useAvailability';
import { useHolidays } from '../../hooks/useHolidays';
import { LeaveType, Balance } from '../../types';

const LEAVE_TYPES: LeaveType[] = [
  'Vacaciones',
  'Permiso Personal',
  'Licencia por Enfermedad',
  'Licencia por Maternidad',
  'Licencia por Paternidad',
  'Licencia por Luto',
  'Incapacidad Médica',
  'Cita Médica',
];

const AUTO_APPROVE_TYPES: LeaveType[] = [
  'Licencia por Maternidad',
  'Licencia por Paternidad',
  'Licencia por Luto',
];

const REQUIRES_DOCUMENT: LeaveType[] = [
  'Incapacidad Médica',
  'Cita Médica',
  'Licencia por Enfermedad',
];

export default function NewRequest() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [tipo, setTipo] = useState<LeaveType>('Vacaciones');
  const [inicio, setInicio] = useState('');
  const [fin, setFin] = useState('');
  const [motivo, setMotivo] = useState('');
  const [soporte, setSoporte] = useState<File | null>(null);
  const [dias, setDias] = useState(0);
  const [loading, setLoading] = useState(false);
  const [calculating, setCalculating] = useState(false);
  const [balances, setBalances] = useState<Balance[]>([]);
  const [uploadProgress, setUploadProgress] = useState(0);

  const { availability } = useAvailability(inicio, fin);
  const { holidays } = useHolidays();

  const requiresDocument = REQUIRES_DOCUMENT.includes(tipo);
  const isAutoApprove = AUTO_APPROVE_TYPES.includes(tipo);

  useEffect(() => {
    loadBalances();
  }, []);

  useEffect(() => {
    if (inicio && fin) {
      calculateDays();
    } else {
      setDias(0);
    }
  }, [inicio, fin]);

  async function loadBalances() {
    try {
      const data = await requestService.getUserBalances();
      setBalances(data);
    } catch (error) {
      console.error('Error al cargar saldos:', error);
    }
  }

  async function calculateDays() {
    if (!inicio || !fin) return;

    try {
      setCalculating(true);
      const businessDays = await requestService.calculateBusinessDays(inicio, fin);
      setDias(businessDays);
    } catch (error: any) {
      showToast('error', error?.response?.data?.error || 'Error al calcular días');
      setDias(0);
    } finally {
      setCalculating(false);
    }
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
    const maxSize = 5 * 1024 * 1024; // 5MB

    if (!validTypes.includes(file.type)) {
      showToast('error', 'Solo se permiten archivos PDF, JPG o PNG');
      return;
    }

    if (file.size > maxSize) {
      showToast('error', 'El archivo no debe superar 5MB');
      return;
    }

    setSoporte(file);
  }

  function validateForm(): boolean {
    if (!tipo || !inicio || !fin || !motivo.trim()) {
      showToast('error', 'Completa todos los campos requeridos');
      return false;
    }

    if (new Date(fin) < new Date(inicio)) {
      showToast('error', 'La fecha de fin debe ser posterior a la de inicio');
      return false;
    }

    if (requiresDocument && !soporte) {
      showToast('error', `El tipo "${tipo}" requiere adjuntar un documento de soporte`);
      if (fileInputRef.current) {
        fileInputRef.current.focus();
      }
      return false;
    }

    if (dias <= 0) {
      showToast('error', 'El rango de fechas debe incluir al menos un día hábil');
      return false;
    }

    // Validar saldo disponible
    const policyBalance = balances.find(b => b.politica?.tipo === tipo);
    if (policyBalance && policyBalance.dias_disponibles < dias) {
      showToast(
        'error',
        `Saldo insuficiente. Disponible: ${policyBalance.dias_disponibles} días, Solicitado: ${dias} días`
      );
      return false;
    }

    // Advertencia de solapamiento
    if (availability?.alert) {
      const confirmed = window.confirm(
        `⚠️ ${availability.message}\n\n¿Deseas continuar con la solicitud?`
      );
      if (!confirmed) return false;
    }

    return true;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      setLoading(true);
      setUploadProgress(0);

      const formData = new FormData();
      formData.append('tipo', tipo);
      formData.append('fecha_inicio', inicio);
      formData.append('fecha_fin', fin);
      formData.append('motivo', motivo);
      formData.append('dias_habiles', String(dias));

      if (soporte) {
        formData.append('documento', soporte);
      }

      await requestService.createRequest(formData);

      showToast('success', isAutoApprove 
        ? '✅ Solicitud creada y aprobada automáticamente'
        : '✅ Solicitud enviada exitosamente'
      );

      navigate('/employee/requests');
    } catch (error: any) {
      showToast('error', error?.response?.data?.error || 'Error al crear la solicitud');
    } finally {
      setLoading(false);
      setUploadProgress(0);
    }
  }

  const policyBalance = balances.find(b => b.politica?.tipo === tipo);

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-neutral-800">Nueva Solicitud de Ausencia</h1>
        <p className="text-neutral-600 mt-1">Complete el formulario para solicitar una ausencia</p>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Tipo de ausencia */}
          <div>
            <label htmlFor="tipo" className="block text-sm font-medium text-neutral-700 mb-2">
              Tipo de Ausencia <span className="text-red-500" aria-label="requerido">*</span>
            </label>
            <select
              id="tipo"
              value={tipo}
              onChange={(e) => setTipo(e.target.value as LeaveType)}
              className="w-full px-4 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              required
              aria-required="true"
            >
              {LEAVE_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          {/* Badge de aprobación automática */}
          {isAutoApprove && (
            <div 
              className="p-4 bg-blue-50 border border-blue-200 rounded-lg flex items-start gap-3"
              role="status"
              aria-live="polite"
            >
              <svg className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
              <div>
                <p className="font-semibold text-blue-900">Aprobación Automática</p>
                <p className="text-sm text-blue-700">Este tipo de solicitud se aprueba automáticamente al enviarla.</p>
              </div>
            </div>
          )}

          {/* Calendario */}
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-3">
              Selecciona las fechas en el calendario
            </label>
            <CalendarPicker
              onDateSelect={(start, end) => {
                setInicio(start);
                setFin(end);
              }}
              selectedStart={inicio}
              selectedEnd={fin}
            />
          </div>

          {/* Inputs de fecha */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Fecha de Inicio"
              type="date"
              value={inicio}
              onChange={(e) => setInicio(e.target.value)}
              required
              aria-required="true"
            />
            <Input
              label="Fecha de Fin"
              type="date"
              value={fin}
              onChange={(e) => setFin(e.target.value)}
              required
              min={inicio}
              aria-required="true"
            />
          </div>

          {/* Días calculados y saldo */}
          {inicio && fin && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <div>
                    <p className="text-sm text-green-700">Días hábiles</p>
                    <p className="text-2xl font-bold text-green-900">{calculating ? '...' : dias}</p>
                  </div>
                </div>
              </div>

              {policyBalance && (
                <div className={`p-4 border rounded-lg ${
                  policyBalance.dias_disponibles >= dias ? 'bg-blue-50 border-blue-200' : 'bg-red-50 border-red-200'
                }`}>
                  <div>
                    <p className={`text-sm ${policyBalance.dias_disponibles >= dias ? 'text-blue-700' : 'text-red-700'}`}>
                      Saldo disponible
                    </p>
                    <p className={`text-2xl font-bold ${policyBalance.dias_disponibles >= dias ? 'text-blue-900' : 'text-red-900'}`}>
                      {policyBalance.dias_disponibles} días
                    </p>
                    {policyBalance.dias_disponibles < dias && (
                      <p className="text-xs text-red-600 mt-1">⚠️ Saldo insuficiente</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Motivo */}
          <div>
            <label htmlFor="motivo" className="block text-sm font-medium text-neutral-700 mb-2">
              Motivo <span className="text-red-500" aria-label="requerido">*</span>
            </label>
            <textarea
              id="motivo"
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              rows={4}
              className="w-full px-4 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="Describa brevemente el motivo de su solicitud..."
              required
              aria-required="true"
            />
          </div>

          {/* Adjunto */}
          <div>
            <label htmlFor="documento" className="block text-sm font-medium text-neutral-700 mb-2">
              Documento de Soporte {requiresDocument && <span className="text-red-500" aria-label="requerido">*</span>}
            </label>
            <input
              ref={fileInputRef}
              id="documento"
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={handleFileChange}
              className="w-full px-4 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              required={requiresDocument}
              aria-required={requiresDocument}
              aria-describedby="file-help"
            />
            <p id="file-help" className="text-sm text-neutral-600 mt-1">
              {requiresDocument ? 'Requerido: ' : 'Opcional: '}
              PDF, JPG o PNG (máx. 5MB)
            </p>
            {soporte && (
              <p className="text-sm text-green-600 mt-2" role="status">
                ✓ Archivo seleccionado: {soporte.name}
              </p>
            )}
          </div>

          {/* Botones */}
          <div className="flex gap-4 pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate('/employee/requests')}
              className="flex-1"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              isLoading={loading}
              className="flex-1"
              aria-label="Enviar solicitud"
            >
              {loading ? 'Enviando...' : 'Enviar Solicitud'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
