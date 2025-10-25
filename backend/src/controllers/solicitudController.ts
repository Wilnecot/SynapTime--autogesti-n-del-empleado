import { Response } from 'express';
import { Op } from 'sequelize';
import Solicitud from '../models/Solicitud';
import Usuario from '../models/Usuario';
import Saldo from '../models/Saldo';
import Politica from '../models/Politica';
import Auditoria from '../models/Auditoria';
import Feriado from '../models/Feriado';
import { AuthRequest } from '../middleware/auth';

// Función para calcular días hábiles
function calculateBusinessDays(startDate: Date, endDate: Date, holidays: Date[]): number {
  let count = 0;
  const current = new Date(startDate);
  
  while (current <= endDate) {
    const dayOfWeek = current.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const isHoliday = holidays.some(h => 
      h.toISOString().split('T')[0] === current.toISOString().split('T')[0]
    );
    
    if (!isWeekend && !isHoliday) {
      count++;
    }
    
    current.setDate(current.getDate() + 1);
  }
  
  return count;
}

export const crearSolicitud = async (req: AuthRequest, res: Response) => {
  try {
    const { tipo, fecha_inicio, fecha_fin, dias_habiles, motivo } = req.body;
    const usuario_id = req.user!.id;
    const file = req.file;

    // Verificar saldo disponible
    const año = new Date().getFullYear();
    const politica = await Politica.findOne({ where: { tipo } });
    
    if (!politica) {
      return res.status(400).json({ error: 'Tipo de solicitud no válido' });
    }

    const saldo = await Saldo.findOne({
      where: { usuario_id, politica_id: politica.id, año }
    });

    if (!saldo) {
      return res.status(400).json({ error: 'No se encontró saldo para este tipo' });
    }

    const diasDisponibles = saldo.dias_disponibles - saldo.dias_usados - saldo.dias_pendientes;
    
    if (dias_habiles > diasDisponibles) {
      return res.status(400).json({ 
        error: `No tienes suficientes días disponibles. Disponibles: ${diasDisponibles}, Solicitados: ${dias_habiles}` 
      });
    }

    // Verificar solapamiento de fechas
    const solapamiento = await Solicitud.findOne({
      where: {
        usuario_id,
        estado: { [Op.in]: ['PENDIENTE', 'APROBADA'] },
        [Op.or]: [
          {
            fecha_inicio: { [Op.between]: [fecha_inicio, fecha_fin] }
          },
          {
            fecha_fin: { [Op.between]: [fecha_inicio, fecha_fin] }
          },
          {
            [Op.and]: [
              { fecha_inicio: { [Op.lte]: fecha_inicio } },
              { fecha_fin: { [Op.gte]: fecha_fin } }
            ]
          }
        ]
      }
    });

    if (solapamiento) {
      return res.status(400).json({ error: 'Ya tienes una solicitud en estas fechas' });
    }

    // Crear solicitud
    const solicitud = await Solicitud.create({
      usuario_id,
      tipo,
      fecha_inicio,
      fecha_fin,
      dias_habiles: parseInt(dias_habiles),
      motivo,
      documento_soporte: file ? file.filename : null,
      documento_tipo: file ? file.mimetype : null,
      estado: 'Pendiente'
    });

    // Actualizar saldo (días pendientes)
    saldo.dias_pendientes += parseInt(dias_habiles);
    await saldo.save();

    // Auditoría
    await Auditoria.create({
      usuario_id,
      accion: 'CREAR',
      entidad: 'solicitud',
      entidad_id: solicitud.id,
      datos_nuevos: JSON.stringify(solicitud),
      ip: req.ip
    });

    res.status(201).json({
      success: true,
      data: solicitud
    });
  } catch (error) {
    console.error('Error al crear solicitud:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
};

export const obtenerMisSolicitudes = async (req: AuthRequest, res: Response) => {
  try {
    const usuario_id = req.user!.id;
    const { estado, tipo, desde, hasta, scope, page = '1', limit = '10' } = req.query;

    const where: any = scope === 'team' ? {} : { usuario_id };

    if (estado) where.estado = estado;
    if (tipo) where.tipo = tipo;
    if (desde && hasta) {
      where.fecha_inicio = { [Op.between]: [desde, hasta] };
    }

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const offset = (pageNum - 1) * limitNum;

    const { count, rows } = await Solicitud.findAndCountAll({
      where,
      include: [
        { model: Usuario, as: 'empleado', attributes: ['id', 'nombre', 'email', 'departamento'] },
        { model: Usuario, as: 'aprobador', attributes: ['id', 'nombre', 'email'] }
      ],
      order: [['created_at', 'DESC']],
      limit: limitNum,
      offset
    });

    res.json({
      success: true,
      data: rows,
      total: count,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(count / limitNum)
    });
  } catch (error) {
    console.error('Error al obtener solicitudes:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
};

export const obtenerSolicitudesPendientes = async (req: AuthRequest, res: Response) => {
  try {
    const supervisor_id = req.user!.id;

    // Obtener subordinados
    const subordinados = await Usuario.findAll({
      where: { supervisor_id },
      attributes: ['id']
    });

    const subordinadosIds = subordinados.map(s => s.id);

    const solicitudes = await Solicitud.findAll({
      where: {
        usuario_id: { [Op.in]: subordinadosIds },
        estado: 'PENDIENTE'
      },
      include: [
        {
          model: Usuario,
          as: 'usuario',
          attributes: ['id', 'nombre', 'email']
        }
      ],
      order: [['created_at', 'ASC']]
    });

    res.json({
      success: true,
      data: solicitudes
    });
  } catch (error) {
    console.error('Error al obtener solicitudes pendientes:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
};

export const aprobarRechazarSolicitud = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { estado, comentario } = req.body;
    const aprobador_id = req.user!.id;

    const solicitud = await Solicitud.findByPk(id);

    if (!solicitud) {
      return res.status(404).json({ error: 'Solicitud no encontrada' });
    }

    if (solicitud.estado !== 'PENDIENTE') {
      return res.status(400).json({ error: 'La solicitud ya fue procesada' });
    }

    // Verificar que el aprobador es el supervisor del empleado
    const empleado = await Usuario.findByPk(solicitud.usuario_id);
    
    if (!empleado || empleado.supervisor_id !== aprobador_id) {
      // Permitir a RRHH y Admin aprobar cualquier solicitud
      const aprobador = await Usuario.findByPk(aprobador_id);
      if (!aprobador || !['RRHH', 'Admin', 'SuperAdmin'].includes(aprobador.rol)) {
        return res.status(403).json({ error: 'No tienes permisos para aprobar esta solicitud' });
      }
    }

    const datosAnteriores = JSON.stringify(solicitud);

    // Actualizar solicitud
    solicitud.estado = estado;
    solicitud.aprobador_id = aprobador_id;
    solicitud.fecha_aprobacion = new Date();
    solicitud.comentario_aprobador = comentario || null;
    await solicitud.save();

    // Actualizar saldo
    const año = new Date().getFullYear();
    const politica = await Politica.findOne({ where: { tipo: solicitud.tipo } });
    
    if (politica) {
      const saldo = await Saldo.findOne({
        where: { usuario_id: solicitud.usuario_id, politica_id: politica.id, año }
      });

      if (saldo) {
        saldo.dias_pendientes -= solicitud.dias_habiles;
        
        if (estado === 'APROBADA') {
          saldo.dias_usados += solicitud.dias_habiles;
        }
        
        await saldo.save();
      }
    }

    // Auditoría
    await Auditoria.create({
      usuario_id: aprobador_id,
      accion: estado === 'APROBADA' ? 'APROBAR' : 'RECHAZAR',
      entidad: 'solicitud',
      entidad_id: solicitud.id,
      datos_anteriores: datosAnteriores,
      datos_nuevos: JSON.stringify(solicitud),
      ip: req.ip
    });

    res.json({
      success: true,
      data: solicitud
    });
  } catch (error) {
    console.error('Error al aprobar/rechazar solicitud:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
};

export const cancelarSolicitud = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const usuario_id = req.user!.id;

    const solicitud = await Solicitud.findByPk(id);

    if (!solicitud) {
      return res.status(404).json({ error: 'Solicitud no encontrada' });
    }

    if (solicitud.usuario_id !== usuario_id) {
      return res.status(403).json({ error: 'No puedes cancelar esta solicitud' });
    }

    if (solicitud.estado !== 'PENDIENTE') {
      return res.status(400).json({ error: 'Solo puedes cancelar solicitudes pendientes' });
    }

    const datosAnteriores = JSON.stringify(solicitud);

    solicitud.estado = 'CANCELADA';
    await solicitud.save();

    // Actualizar saldo (devolver días pendientes)
    const año = new Date().getFullYear();
    const politica = await Politica.findOne({ where: { tipo: solicitud.tipo } });
    
    if (politica) {
      const saldo = await Saldo.findOne({
        where: { usuario_id: solicitud.usuario_id, politica_id: politica.id, año }
      });

      if (saldo) {
        saldo.dias_pendientes -= solicitud.dias_habiles;
        await saldo.save();
      }
    }

    // Auditoría
    await Auditoria.create({
      usuario_id,
      accion: 'CANCELAR',
      entidad: 'solicitud',
      entidad_id: solicitud.id,
      datos_anteriores: datosAnteriores,
      datos_nuevos: JSON.stringify(solicitud),
      ip: req.ip
    });

    res.json({
      success: true,
      data: solicitud
    });
  } catch (error) {
    console.error('Error al cancelar solicitud:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
};

export const obtenerMiSaldo = async (req: AuthRequest, res: Response) => {
  try {
    const usuario_id = req.user!.id;
    const año = new Date().getFullYear();

    const saldos = await Saldo.findAll({
      where: { usuario_id, año },
      include: [{ model: Politica, as: 'politica' }]
    });

    res.json({
      success: true,
      data: saldos
    });
  } catch (error) {
    console.error('Error al obtener saldo:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
};

// Calcular días hábiles
export const calcularDiasHabiles = async (req: AuthRequest, res: Response) => {
  try {
    const { fecha_inicio, fecha_fin } = req.body;

    if (!fecha_inicio || !fecha_fin) {
      return res.status(400).json({ error: 'Se requieren fecha_inicio y fecha_fin' });
    }

    const startDate = new Date(fecha_inicio);
    const endDate = new Date(fecha_fin);

    if (endDate < startDate) {
      return res.status(400).json({ error: 'La fecha de fin debe ser posterior a la de inicio' });
    }

    // Obtener feriados activos
    const feriados = await Feriado.findAll({
      where: { activo: true }
    });

    const holidays = feriados.map(f => new Date(f.fecha));
    const diasHabiles = calculateBusinessDays(startDate, endDate, holidays);

    res.json({
      success: true,
      data: {
        dias_habiles: diasHabiles,
        fecha_inicio,
        fecha_fin
      }
    });
  } catch (error) {
    console.error('Error al calcular días hábiles:', error);
    res.status(500).json({ error: 'Error al calcular días hábiles' });
  }
};
