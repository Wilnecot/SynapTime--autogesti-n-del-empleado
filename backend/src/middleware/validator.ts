import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';

export const validate = (schema: Joi.ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const { error } = schema.validate(req.body, { abortEarly: false });

    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));

      return res.status(400).json({ error: 'Validación fallida', errors });
    }

    next();
  };
};

// Esquemas de validación comunes
export const schemas = {
  login: Joi.object({
    email: Joi.string().email().required().messages({
      'string.email': 'Email inválido',
      'any.required': 'Email es requerido'
    }),
    password: Joi.string().min(6).required().messages({
      'string.min': 'La contraseña debe tener al menos 6 caracteres',
      'any.required': 'Contraseña es requerida'
    })
  }),

  solicitud: Joi.object({
    tipo: Joi.string().required().messages({
      'any.required': 'Tipo de solicitud es requerido'
    }),
    fecha_inicio: Joi.date().required().messages({
      'any.required': 'Fecha de inicio es requerida'
    }),
    fecha_fin: Joi.date().min(Joi.ref('fecha_inicio')).required().messages({
      'date.min': 'Fecha fin debe ser posterior a fecha inicio',
      'any.required': 'Fecha de fin es requerida'
    }),
    dias_habiles: Joi.number().integer().min(1).required().messages({
      'number.min': 'Debe solicitar al menos 1 día',
      'any.required': 'Días hábiles es requerido'
    }),
    motivo: Joi.string().allow('', null).optional(),
    archivo_soporte: Joi.string().allow('', null).optional()
  }),

  aprobarSolicitud: Joi.object({
    estado: Joi.string().valid('APROBADA', 'RECHAZADA').required().messages({
      'any.only': 'Estado debe ser APROBADA o RECHAZADA',
      'any.required': 'Estado es requerido'
    }),
    comentario: Joi.string().allow('', null).optional()
  }),

  politica: Joi.object({
    tipo: Joi.string().required().messages({
      'any.required': 'Tipo de política es requerido'
    }),
    dias_anuales: Joi.number().integer().min(0).required().messages({
      'number.min': 'Días anuales debe ser mayor o igual a 0',
      'any.required': 'Días anuales es requerido'
    }),
    acumulable: Joi.boolean().required(),
    requiere_soporte: Joi.boolean().required()
  }),

  feriado: Joi.object({
    fecha: Joi.date().required().messages({
      'any.required': 'Fecha es requerida'
    }),
    descripcion: Joi.string().required().messages({
      'any.required': 'Descripción es requerida'
    }),
    recurrente: Joi.boolean().optional()
  })
};
