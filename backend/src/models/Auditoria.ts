import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface AuditoriaAttributes {
  id: number;
  usuario_id: number;
  accion: string;
  entidad: string;
  entidad_id: number;
  datos_anteriores?: string | null;
  datos_nuevos?: string | null;
  ip?: string | null;
  created_at?: Date;
}

interface AuditoriaCreationAttributes extends Optional<AuditoriaAttributes, 'id' | 'datos_anteriores' | 'datos_nuevos' | 'ip'> {}

class Auditoria extends Model<AuditoriaAttributes, AuditoriaCreationAttributes> implements AuditoriaAttributes {
  public id!: number;
  public usuario_id!: number;
  public accion!: string;
  public entidad!: string;
  public entidad_id!: number;
  public datos_anteriores!: string | null;
  public datos_nuevos!: string | null;
  public ip!: string | null;

  public readonly created_at!: Date;
}

Auditoria.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true
    },
    usuario_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: {
        model: 'usuario',
        key: 'id'
      }
    },
    accion: {
      type: DataTypes.STRING(50),
      allowNull: false
    },
    entidad: {
      type: DataTypes.STRING(50),
      allowNull: false
    },
    entidad_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false
    },
    datos_anteriores: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    datos_nuevos: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    ip: {
      type: DataTypes.STRING(45),
      allowNull: true
    }
  },
  {
    sequelize,
    tableName: 'auditoria',
    timestamps: true,
    updatedAt: false,
    underscored: true
  }
);

export default Auditoria;
