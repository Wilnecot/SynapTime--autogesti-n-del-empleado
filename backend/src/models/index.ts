import sequelize from '../config/database';
import Usuario from './Usuario';
import Politica from './Politica';
import Feriado from './Feriado';
import Solicitud from './Solicitud';
import Saldo from './Saldo';
import Auditoria from './Auditoria';

// Relaciones

// Usuario - Solicitud (un usuario tiene muchas solicitudes)
Usuario.hasMany(Solicitud, { foreignKey: 'usuario_id', as: 'solicitudes' });
Solicitud.belongsTo(Usuario, { foreignKey: 'usuario_id', as: 'empleado' });

// Usuario - Solicitud (aprobador)
Usuario.hasMany(Solicitud, { foreignKey: 'aprobador_id', as: 'solicitudes_aprobadas' });
Solicitud.belongsTo(Usuario, { foreignKey: 'aprobador_id', as: 'aprobador' });

// Usuario - Saldo
Usuario.hasMany(Saldo, { foreignKey: 'usuario_id', as: 'saldos' });
Saldo.belongsTo(Usuario, { foreignKey: 'usuario_id', as: 'usuario' });

// Politica - Saldo
Politica.hasMany(Saldo, { foreignKey: 'politica_id', as: 'saldos' });
Saldo.belongsTo(Politica, { foreignKey: 'politica_id', as: 'politica' });

// Usuario - Auditoria
Usuario.hasMany(Auditoria, { foreignKey: 'usuario_id', as: 'auditorias' });
Auditoria.belongsTo(Usuario, { foreignKey: 'usuario_id', as: 'usuario' });

// Usuario - Usuario (supervisor)
Usuario.hasMany(Usuario, { foreignKey: 'supervisor_id', as: 'subordinados' });
Usuario.belongsTo(Usuario, { foreignKey: 'supervisor_id', as: 'supervisor' });

export {
  sequelize,
  Usuario,
  Politica,
  Feriado,
  Solicitud,
  Saldo,
  Auditoria
};

export default {
  sequelize,
  Usuario,
  Politica,
  Feriado,
  Solicitud,
  Saldo,
  Auditoria
};
