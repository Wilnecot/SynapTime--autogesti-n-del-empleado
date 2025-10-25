import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface FeriadoAttributes {
  id: number;
  fecha: Date;
  descripcion: string;
  recurrente: boolean;
  activo: boolean;
  created_at?: Date;
  updated_at?: Date;
}

interface FeriadoCreationAttributes extends Optional<FeriadoAttributes, 'id' | 'recurrente' | 'activo'> {}

class Feriado extends Model<FeriadoAttributes, FeriadoCreationAttributes> implements FeriadoAttributes {
  public id!: number;
  public fecha!: Date;
  public descripcion!: string;
  public recurrente!: boolean;
  public activo!: boolean;

  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

Feriado.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true
    },
    fecha: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    descripcion: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    recurrente: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    activo: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true
    }
  },
  {
    sequelize,
    tableName: 'feriado',
    timestamps: true,
    underscored: true
  }
);

export default Feriado;
