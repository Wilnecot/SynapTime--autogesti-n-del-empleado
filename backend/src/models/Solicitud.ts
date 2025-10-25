import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface SolicitudAttributes {
  id: number;
  usuario_id: number;
  tipo: string;
  fecha_inicio: Date;
  fecha_fin: Date;
  dias_habiles: number;
  motivo?: string;
  archivo_soporte?: string;
  estado: 'PENDIENTE' | 'APROBADA' | 'RECHAZADA' | 'CANCELADA';
  aprobador_id?: number | null;
  fecha_aprobacion?: Date | null;
  comentario_aprobador?: string | null;
  created_at?: Date;
  updated_at?: Date;
}

interface SolicitudCreationAttributes extends Optional<SolicitudAttributes, 'id' | 'motivo' | 'archivo_soporte' | 'estado' | 'aprobador_id' | 'fecha_aprobacion' | 'comentario_aprobador'> {}

class Solicitud extends Model<SolicitudAttributes, SolicitudCreationAttributes> implements SolicitudAttributes {
  public id!: number;
  public usuario_id!: number;
  public tipo!: string;
  public fecha_inicio!: Date;
  public fecha_fin!: Date;
  public dias_habiles!: number;
  public motivo!: string;
  public archivo_soporte!: string;
  public estado!: 'PENDIENTE' | 'APROBADA' | 'RECHAZADA' | 'CANCELADA';
  public aprobador_id!: number | null;
  public fecha_aprobacion!: Date | null;
  public comentario_aprobador!: string | null;

  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

Solicitud.init(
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
    tipo: {
      type: DataTypes.STRING(50),
      allowNull: false
    },
    fecha_inicio: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    fecha_fin: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    dias_habiles: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    motivo: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    archivo_soporte: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    estado: {
      type: DataTypes.ENUM('PENDIENTE', 'APROBADA', 'RECHAZADA', 'CANCELADA'),
      allowNull: false,
      defaultValue: 'PENDIENTE'
    },
    aprobador_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
      references: {
        model: 'usuario',
        key: 'id'
      }
    },
    fecha_aprobacion: {
      type: DataTypes.DATE,
      allowNull: true
    },
    comentario_aprobador: {
      type: DataTypes.TEXT,
      allowNull: true
    }
  },
  {
    sequelize,
    tableName: 'solicitud',
    timestamps: true,
    underscored: true
  }
);

export default Solicitud;
