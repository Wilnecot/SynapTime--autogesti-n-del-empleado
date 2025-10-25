import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface SaldoAttributes {
  id: number;
  usuario_id: number;
  politica_id: number;
  año: number;
  dias_disponibles: number;
  dias_usados: number;
  dias_pendientes: number;
  created_at?: Date;
  updated_at?: Date;
}

interface SaldoCreationAttributes extends Optional<SaldoAttributes, 'id' | 'dias_usados' | 'dias_pendientes'> {}

class Saldo extends Model<SaldoAttributes, SaldoCreationAttributes> implements SaldoAttributes {
  public id!: number;
  public usuario_id!: number;
  public politica_id!: number;
  public año!: number;
  public dias_disponibles!: number;
  public dias_usados!: number;
  public dias_pendientes!: number;

  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

Saldo.init(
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
    politica_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: {
        model: 'politica',
        key: 'id'
      }
    },
    año: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    dias_disponibles: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    },
    dias_usados: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    },
    dias_pendientes: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    }
  },
  {
    sequelize,
    tableName: 'saldo',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        unique: true,
        fields: ['usuario_id', 'politica_id', 'año']
      }
    ]
  }
);

export default Saldo;
