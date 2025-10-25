import { useState, useEffect } from 'react';
import { api } from '../api/client';

interface CalendarPickerProps {
  onDateSelect: (startDate: string, endDate: string) => void;
  selectedStart?: string;
  selectedEnd?: string;
}

interface AvailabilityData {
  conflictDays: string[];
  warningDays: string[];
  occupiedDays: Record<string, number>;
  totalEmployees: number;
  availabilityPercentage: number;
  alert: boolean;
  warning: boolean;
  message: string;
}

export function CalendarPicker({ onDateSelect, selectedStart, selectedEnd }: CalendarPickerProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectingStart, setSelectingStart] = useState(true);
  const [tempStart, setTempStart] = useState<string | null>(selectedStart || null);
  const [tempEnd, setTempEnd] = useState<string | null>(selectedEnd || null);
  const [availability, setAvailability] = useState<AvailabilityData | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (tempStart && tempEnd) {
      checkAvailability(tempStart, tempEnd);
    }
  }, [tempStart, tempEnd]);

  async function checkAvailability(start: string, end: string) {
    try {
      setLoading(true);
      const res = await api.get(`/api/availability/area?startDate=${start}&endDate=${end}`);
      setAvailability(res.data.data);
    } catch (error) {
      console.error('Error al verificar disponibilidad:', error);
    } finally {
      setLoading(false);
    }
  }

  function getDaysInMonth(date: Date) {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days: (Date | null)[] = [];
    
    // Días vacíos al inicio
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    
    // Días del mes
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }
    
    return days;
  }

  function handleDayClick(date: Date) {
    const dateStr = date.toISOString().split('T')[0];
    
    if (selectingStart) {
      setTempStart(dateStr);
      setTempEnd(null);
      setSelectingStart(false);
    } else {
      if (tempStart && dateStr < tempStart) {
        setTempEnd(tempStart);
        setTempStart(dateStr);
      } else {
        setTempEnd(dateStr);
      }
      setSelectingStart(true);
      
      if (tempStart) {
        onDateSelect(tempStart, dateStr);
      }
    }
  }

  function getDayStyle(date: Date): string {
    const dateStr = date.toISOString().split('T')[0];
    const today = new Date().toISOString().split('T')[0];
    const isPast = dateStr < today;
    
    if (isPast) {
      return 'bg-neutral-100 text-neutral-400 cursor-not-allowed';
    }
    
    // Verificar si está en el rango seleccionado
    const isSelected = tempStart && tempEnd && dateStr >= tempStart && dateStr <= tempEnd;
    const isStart = dateStr === tempStart;
    const isEnd = dateStr === tempEnd;
    
    // Verificar conflictos
    const isConflict = availability?.conflictDays.includes(dateStr);
    const isWarning = availability?.warningDays.includes(dateStr);
    
    if (isConflict) {
      return `bg-red-500 text-white hover:bg-red-600 cursor-pointer font-semibold ${
        isStart || isEnd ? 'ring-2 ring-red-700' : ''
      }`;
    }
    
    if (isWarning) {
      return `bg-yellow-400 text-neutral-900 hover:bg-yellow-500 cursor-pointer ${
        isStart || isEnd ? 'ring-2 ring-yellow-600' : ''
      }`;
    }
    
    if (isSelected) {
      return 'bg-primary-500 text-white hover:bg-primary-600 cursor-pointer';
    }
    
    return 'bg-white hover:bg-primary-50 cursor-pointer text-neutral-700';
  }

  function getTooltip(date: Date): string {
    const dateStr = date.toISOString().split('T')[0];
    const occupied = availability?.occupiedDays[dateStr];
    
    if (availability?.conflictDays.includes(dateStr)) {
      return `⚠️ Alta ocupación — ${occupied}/${availability.totalEmployees} personas ausentes`;
    }
    
    if (availability?.warningDays.includes(dateStr)) {
      return `⚡ Ocupación moderada — ${occupied}/${availability.totalEmployees} personas ausentes`;
    }
    
    if (occupied && occupied > 0) {
      return `${occupied}/${availability?.totalEmployees} personas ausentes`;
    }
    
    return 'Disponible';
  }

  const days = getDaysInMonth(currentMonth);
  const monthName = currentMonth.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });

  return (
    <div className="space-y-4">
      {/* Header del calendario */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}
          className="px-3 py-1 rounded hover:bg-neutral-100"
        >
          ←
        </button>
        <h3 className="text-lg font-semibold capitalize">{monthName}</h3>
        <button
          onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}
          className="px-3 py-1 rounded hover:bg-neutral-100"
        >
          →
        </button>
      </div>

      {/* Indicador de disponibilidad */}
      {availability && (
        <div className="p-4 rounded-lg border" style={{
          backgroundColor: availability.alert ? '#fee2e2' : availability.warning ? '#fef3c7' : '#dcfce7',
          borderColor: availability.alert ? '#ef4444' : availability.warning ? '#f59e0b' : '#22c55e'
        }}>
          <div className="flex items-center justify-between mb-2">
            <span className="font-semibold text-sm">
              {availability.message}
            </span>
            <span className="text-sm font-bold">
              {availability.availabilityPercentage}% disponible
            </span>
          </div>
          <div className="w-full bg-neutral-200 rounded-full h-2">
            <div
              className="h-2 rounded-full transition-all"
              style={{
                width: `${availability.availabilityPercentage}%`,
                backgroundColor: availability.availabilityPercentage < 30 ? '#ef4444' : 
                               availability.availabilityPercentage < 60 ? '#f59e0b' : '#22c55e'
              }}
            />
          </div>
        </div>
      )}

      {/* Días de la semana */}
      <div className="grid grid-cols-7 gap-1 text-center text-sm font-semibold text-neutral-600">
        <div>Dom</div>
        <div>Lun</div>
        <div>Mar</div>
        <div>Mié</div>
        <div>Jue</div>
        <div>Vie</div>
        <div>Sáb</div>
      </div>

      {/* Grid de días */}
      <div className="grid grid-cols-7 gap-1">
        {days.map((day, index) => (
          <div key={index} className="aspect-square">
            {day ? (
              <button
                onClick={() => handleDayClick(day)}
                className={`w-full h-full rounded-lg text-sm transition-colors ${getDayStyle(day)}`}
                title={getTooltip(day)}
                disabled={day < new Date(new Date().setHours(0, 0, 0, 0))}
              >
                {day.getDate()}
              </button>
            ) : (
              <div />
            )}
          </div>
        ))}
      </div>

      {/* Leyenda */}
      <div className="flex flex-wrap gap-4 text-xs text-neutral-600">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-primary-500 rounded" />
          <span>Seleccionado</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-yellow-400 rounded" />
          <span>Ocupación moderada</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-red-500 rounded" />
          <span>Alta ocupación</span>
        </div>
      </div>

      {/* Instrucciones */}
      <p className="text-sm text-neutral-600 text-center">
        {selectingStart ? 'Selecciona la fecha de inicio' : 'Selecciona la fecha de fin'}
      </p>
    </div>
  );
}
