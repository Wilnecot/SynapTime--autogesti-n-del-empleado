import { Response } from 'express';
import { Op } from 'sequelize';
import Politica from '../models/Politica';
import Feriado from '../models/Feriado';
import Solicitud from '../models/Solicitud';
import Usuario from '../models/Usuario';
import Saldo from '../models/Saldo';
import Auditoria from '../models/Auditoria';
import { AuthRequest } from '../middleware/auth';

// ============ POLÍTICAS ============

export const obtenerPoliticas = async (req: AuthRequest, res: Response) => {
  try {
    const politicas = await Politica.findAll({
      where: { activo: true },
      order: [['tipo', 'ASC']]
    });

    res.json({
      success: true,
      data: politicas
    });
  } catch (error) {
    console.error('Error al obtener políticas:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
};

export const crearPolitica = async (req: AuthRequest, res: Response) => {
  try {
    const { tipo, dias_anuales, acumulable, requiere_soporte } = req.body;

    // Verificar si ya existe
    const existe = await Politica.findOne({ where: { tipo } });
    if (existe) {
      return res.status(400).json({ error: 'Ya existe una política con este tipo' });
    }

    const politica = await Politica.create({
      tipo,
      dias_anuales,
      acumulable,
      requiere_soporte,
      activo: true
    });

    // Auditoría
    await Auditoria.create({
      usuario_id: req.user!.id,
      accion: 'CREAR',
      entidad: 'politica',
      entidad_id: politica.id,
      datos_nuevos: JSON.stringify(politica),
      ip: req.ip
    });

    res.status(201).json({
      success: true,
      data: politica
    });
  } catch (error) {
    console.error('Error al crear política:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
};

export const actualizarPolitica = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { tipo, dias_anuales, acumulable, requiere_soporte } = req.body;

    const politica = await Politica.findByPk(id);

    if (!politica) {
      return res.status(404).json({ error: 'Política no encontrada' });
    }

    const datosAnteriores = JSON.stringify(politica);

    politica.tipo = tipo;
    politica.dias_anuales = dias_anuales;
    politica.acumulable = acumulable;
    politica.requiere_soporte = requiere_soporte;
    await politica.save();

    // Auditoría
    await Auditoria.create({
      usuario_id: req.user!.id,
      accion: 'ACTUALIZAR',
      entidad: 'politica',
      entidad_id: politica.id,
      datos_anteriores: datosAnteriores,
      datos_nuevos: JSON.stringify(politica),
      ip: req.ip
    });

    res.json({
      success: true,
      data: politica
    });
  } catch (error) {
    console.error('Error al actualizar política:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
};

export const eliminarPolitica = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const politica = await Politica.findByPk(id);

    if (!politica) {
      return res.status(404).json({ error: 'Política no encontrada' });
    }

    const datosAnteriores = JSON.stringify(politica);

    // Soft delete
    politica.activo = false;
    await politica.save();

    // Auditoría
    await Auditoria.create({
      usuario_id: req.user!.id,
      accion: 'ELIMINAR',
      entidad: 'politica',
      entidad_id: politica.id,
      datos_anteriores: datosAnteriores,
      ip: req.ip
    });

    res.json({
      success: true,
      message: 'Política eliminada'
    });
  } catch (error) {
    console.error('Error al eliminar política:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
};

// ============ FERIADOS ============

export const obtenerFeriados = async (req: AuthRequest, res: Response) => {
  try {
    const { año } = req.query;
    
    const where: any = { activo: true };
    
    if (año) {
      const inicioAño = new Date(`${año}-01-01`);
      const finAño = new Date(`${año}-12-31`);
      where.fecha = { [Op.between]: [inicioAño, finAño] };
    }

    const feriados = await Feriado.findAll({
      where,
      order: [['fecha', 'ASC']]
    });

    res.json({
      success: true,
      data: feriados
    });
  } catch (error) {
    console.error('Error al obtener feriados:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
};

export const crearFeriado = async (req: AuthRequest, res: Response) => {
  try {
    const { fecha, descripcion, recurrente } = req.body;

    const feriado = await Feriado.create({
      fecha,
      descripcion,
      recurrente: recurrente || false,
      activo: true
    });

    // Auditoría
    await Auditoria.create({
      usuario_id: req.user!.id,
      accion: 'CREAR',
      entidad: 'feriado',
      entidad_id: feriado.id,
      datos_nuevos: JSON.stringify(feriado),
      ip: req.ip
    });

    res.status(201).json({
      success: true,
      data: feriado
    });
  } catch (error) {
    console.error('Error al crear feriado:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
};

export const actualizarFeriado = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { fecha, descripcion, recurrente } = req.body;

    const feriado = await Feriado.findByPk(id);

    if (!feriado) {
      return res.status(404).json({ error: 'Feriado no encontrado' });
    }

    const datosAnteriores = JSON.stringify(feriado);

    feriado.fecha = fecha;
    feriado.descripcion = descripcion;
    feriado.recurrente = recurrente;
    await feriado.save();

    // Auditoría
    await Auditoria.create({
      usuario_id: req.user!.id,
      accion: 'ACTUALIZAR',
      entidad: 'feriado',
      entidad_id: feriado.id,
      datos_anteriores: datosAnteriores,
      datos_nuevos: JSON.stringify(feriado),
      ip: req.ip
    });

    res.json({
      success: true,
      data: feriado
    });
  } catch (error) {
    console.error('Error al actualizar feriado:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
};

export const eliminarFeriado = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const feriado = await Feriado.findByPk(id);

    if (!feriado) {
      return res.status(404).json({ error: 'Feriado no encontrado' });
    }

    const datosAnteriores = JSON.stringify(feriado);

    // Soft delete
    feriado.activo = false;
    await feriado.save();

    // Auditoría
    await Auditoria.create({
      usuario_id: req.user!.id,
      accion: 'ELIMINAR',
      entidad: 'feriado',
      entidad_id: feriado.id,
      datos_anteriores: datosAnteriores,
      ip: req.ip
    });

    res.json({
      success: true,
      message: 'Feriado eliminado'
    });
  } catch (error) {
    console.error('Error al eliminar feriado:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
};

// ============ KPIs ============

export const obtenerKPIs = async (req: AuthRequest, res: Response) => {
  try {
    const año = new Date().getFullYear();

    // Total de solicitudes
    const totalSolicitudes = await Solicitud.count({
      where: {
        created_at: {
          [Op.gte]: new Date(`${año}-01-01`),
          [Op.lte]: new Date(`${año}-12-31`)
        }
      }
    });

    // Solicitudes por estado
    const solicitudesPorEstado = await Solicitud.findAll({
      attributes: [
        'estado',
        [Solicitud.sequelize!.fn('COUNT', Solicitud.sequelize!.col('id')), 'total']
      ],
      where: {
        created_at: {
          [Op.gte]: new Date(`${año}-01-01`),
          [Op.lte]: new Date(`${año}-12-31`)
        }
      },
      group: ['estado'],
      raw: true
    });

    // Solicitudes por tipo
    const solicitudesPorTipo = await Solicitud.findAll({
      attributes: [
        'tipo',
        [Solicitud.sequelize!.fn('COUNT', Solicitud.sequelize!.col('id')), 'total']
      ],
      where: {
        created_at: {
          [Op.gte]: new Date(`${año}-01-01`),
          [Op.lte]: new Date(`${año}-12-31`)
        }
      },
      group: ['tipo'],
      raw: true
    });

    // Días promedio de ausencia
    const diasPromedio = await Solicitud.findOne({
      attributes: [
        [Solicitud.sequelize!.fn('AVG', Solicitud.sequelize!.col('dias_habiles')), 'promedio']
      ],
      where: {
        estado: 'APROBADA',
        created_at: {
          [Op.gte]: new Date(`${año}-01-01`),
          [Op.lte]: new Date(`${año}-12-31`)
        }
      },
      raw: true
    });

    // Total de empleados
    const totalEmpleados = await Usuario.count({
      where: { activo: true, rol: 'Empleado' }
    });

    // Tasa de aprobación
    const aprobadas = await Solicitud.count({
      where: {
        estado: 'APROBADA',
        created_at: {
          [Op.gte]: new Date(`${año}-01-01`),
          [Op.lte]: new Date(`${año}-12-31`)
        }
      }
    });

    const tasaAprobacion = totalSolicitudes > 0 
      ? ((aprobadas / totalSolicitudes) * 100).toFixed(2) 
      : 0;

    res.json({
      success: true,
      data: {
        totalSolicitudes,
        solicitudesPorEstado,
        solicitudesPorTipo,
        diasPromedio: diasPromedio ? parseFloat((diasPromedio as any).promedio).toFixed(1) : 0,
        totalEmpleados,
        tasaAprobacion,
        año
      }
    });
  } catch (error) {
    console.error('Error al obtener KPIs:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
};

// Exportar todas las solicitudes a CSV
export const exportarSolicitudesCSV = async (req: AuthRequest, res: Response) => {
  try {
    const { desde, hasta } = req.query;

    const where: any = {};
    
    if (desde && hasta) {
      where.created_at = {
        [Op.between]: [desde, hasta]
      };
    }

    const solicitudes = await Solicitud.findAll({
      where,
      include: [
        {
          model: Usuario,
          as: 'usuario',
          attributes: ['nombre', 'email']
        },
        {
          model: Usuario,
          as: 'aprobador',
          attributes: ['nombre']
        }
      ],
      order: [['created_at', 'DESC']]
    });

    // Generar CSV
    let csv = 'ID,Empleado,Email,Tipo,Fecha Inicio,Fecha Fin,Días,Estado,Aprobador,Fecha Aprobación,Comentario\n';
    
    solicitudes.forEach((sol: any) => {
      csv += `${sol.id},`;
      csv += `"${sol.usuario?.nombre || ''}",`;
      csv += `"${sol.usuario?.email || ''}",`;
      csv += `"${sol.tipo}",`;
      csv += `${sol.fecha_inicio},`;
      csv += `${sol.fecha_fin},`;
      csv += `${sol.dias_habiles},`;
      csv += `${sol.estado},`;
      csv += `"${sol.aprobador?.nombre || ''}",`;
      csv += `${sol.fecha_aprobacion || ''},`;
      csv += `"${sol.comentario_aprobador || ''}"\n`;
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=solicitudes.csv');
    res.send(csv);
  } catch (error) {
    console.error('Error al exportar CSV:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
};
