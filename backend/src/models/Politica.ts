import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface PoliticaAttributes {
  id: number;
  tipo: string;
  dias_anuales: number;
  acumulable: boolean;
  requiere_soporte: boolean;
  activo: boolean;
  created_at?: Date;
  updated_at?: Date;
}

interface PoliticaCreationAttributes extends Optional<PoliticaAttributes, 'id' | 'activo'> {}

class Politica extends Model<PoliticaAttributes, PoliticaCreationAttributes> implements PoliticaAttributes {
  public id!: number;
  public tipo!: string;
  public dias_anuales!: number;
  public acumulable!: boolean;
  public requiere_soporte!: boolean;
  public activo!: boolean;

  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

Politica.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true
    },
    tipo: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true
    },
    dias_anuales: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    },
    acumulable: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    requiere_soporte: {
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
    tableName: 'politica',
    timestamps: true,
    underscored: true
  }
);

export default Politica;
