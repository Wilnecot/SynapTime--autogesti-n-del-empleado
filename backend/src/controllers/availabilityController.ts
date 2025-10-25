import { Response } from 'express';
import { Op } from 'sequelize';
import { AuthRequest } from '../middleware/auth';
import Solicitud from '../models/Solicitud';
import Usuario from '../models/Usuario';

export const getAreaAvailability = async (req: AuthRequest, res: Response) => {
  try {
    const { startDate, endDate } = req.query;
    const userId = req.user!.id;

    if (!startDate || !endDate) {
      return res.status(400).json({ error: 'Se requieren startDate y endDate' });
    }

    // Obtener información del usuario autenticado
    const currentUser = await Usuario.findByPk(userId);
    if (!currentUser || !currentUser.departamento) {
      return res.status(400).json({ error: 'Usuario sin departamento asignado' });
    }

    const departamento = currentUser.departamento;

    // Contar total de empleados en el departamento
    const totalEmployees = await Usuario.count({
      where: {
        departamento,
        activo: true,
        rol: { [Op.in]: ['Empleado', 'Supervisor'] }
      }
    });

    // Obtener todas las solicitudes del área en el rango de fechas
    const solicitudes = await Solicitud.findAll({
      include: [{
        model: Usuario,
        as: 'empleado',
        where: {
          departamento,
          activo: true
        },
        attributes: ['id', 'nombre', 'departamento']
      }],
      where: {
        estado: { [Op.in]: ['Pendiente', 'Aprobada'] },
        [Op.or]: [
          {
            fecha_inicio: {
              [Op.between]: [startDate, endDate]
            }
          },
          {
            fecha_fin: {
              [Op.between]: [startDate, endDate]
            }
          },
          {
            [Op.and]: [
              { fecha_inicio: { [Op.lte]: startDate } },
              { fecha_fin: { [Op.gte]: endDate } }
            ]
          }
        ]
      }
    });

    // Generar mapa de días ocupados
    const occupiedDays: Record<string, number> = {};
    const start = new Date(startDate as string);
    const end = new Date(endDate as string);

    // Inicializar todos los días con 0
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const dateStr = d.toISOString().split('T')[0];
      occupiedDays[dateStr] = 0;
    }

    // Contar personas ausentes por día
    solicitudes.forEach(solicitud => {
      const solStart = new Date(solicitud.fecha_inicio);
      const solEnd = new Date(solicitud.fecha_fin);

      for (let d = new Date(Math.max(solStart.getTime(), start.getTime())); 
           d <= new Date(Math.min(solEnd.getTime(), end.getTime())); 
           d.setDate(d.getDate() + 1)) {
        const dateStr = d.toISOString().split('T')[0];
        if (occupiedDays[dateStr] !== undefined) {
          occupiedDays[dateStr]++;
        }
      }
    });

    // Calcular días con alta ocupación (>50% del equipo ausente)
    const maxOverlapRatio = 0.5; // 50%
    const conflictDays: string[] = [];
    const warningDays: string[] = [];
    
    Object.entries(occupiedDays).forEach(([day, count]) => {
      const occupancyRatio = count / totalEmployees;
      if (occupancyRatio >= maxOverlapRatio) {
        conflictDays.push(day);
      } else if (occupancyRatio >= 0.3) {
        warningDays.push(day);
      }
    });

    // Calcular porcentaje promedio de ocupación
    const avgOccupancy = Object.values(occupiedDays).reduce((a, b) => a + b, 0) / 
                         (Object.keys(occupiedDays).length * totalEmployees);
    const availabilityPercentage = Math.round((1 - avgOccupancy) * 100);

    const hasAlert = conflictDays.length > 0;
    const hasWarning = warningDays.length > 0;

    res.json({
      success: true,
      data: {
        conflictDays,
        warningDays,
        occupiedDays,
        totalEmployees,
        availabilityPercentage,
        alert: hasAlert,
        warning: hasWarning,
        message: hasAlert 
          ? `Alta ocupación en ${departamento} (${Math.round((1 - availabilityPercentage / 100) * 100)}% del equipo ausente)`
          : hasWarning
          ? `Ocupación moderada en ${departamento}`
          : `Buena disponibilidad en ${departamento}`
      }
    });
  } catch (error) {
    console.error('Error al obtener disponibilidad:', error);
    res.status(500).json({ error: 'Error al obtener disponibilidad del área' });
  }
};
