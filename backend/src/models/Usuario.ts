import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';
import bcrypt from 'bcrypt';

interface UsuarioAttributes {
  id: number;
  nombre: string;
  email: string;
  password: string;
  rol: 'Empleado' | 'Supervisor' | 'RRHH' | 'Admin' | 'SuperAdmin';
  departamento?: string | null;
  puesto?: string | null;
  supervisor_id?: number | null;
  activo: boolean;
  created_at?: Date;
  updated_at?: Date;
}

interface UsuarioCreationAttributes extends Optional<UsuarioAttributes, 'id' | 'activo' | 'supervisor_id' | 'departamento' | 'puesto'> {}

class Usuario extends Model<UsuarioAttributes, UsuarioCreationAttributes> implements UsuarioAttributes {
  public id!: number;
  public nombre!: string;
  public email!: string;
  public password!: string;
  public rol!: 'Empleado' | 'Supervisor' | 'RRHH' | 'Admin' | 'SuperAdmin';
  public departamento!: string | null;
  public puesto!: string | null;
  public supervisor_id!: number | null;
  public activo!: boolean;

  public readonly created_at!: Date;
  public readonly updated_at!: Date;

  // Método para comparar contraseñas
  public async comparePassword(candidatePassword: string): Promise<boolean> {
    return bcrypt.compare(candidatePassword, this.password);
  }
}

Usuario.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true
    },
    nombre: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    email: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true
      }
    },
    password: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    rol: {
      type: DataTypes.ENUM('Empleado', 'Supervisor', 'RRHH', 'Admin', 'SuperAdmin'),
      allowNull: false,
      defaultValue: 'Empleado'
    },
    departamento: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    puesto: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    supervisor_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
      references: {
        model: 'usuario',
        key: 'id'
      }
    },
    activo: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true
    }
  },
  {
    sequelize,
    tableName: 'usuario',
    timestamps: true,
    underscored: true,
    hooks: {
      beforeCreate: async (usuario: Usuario) => {
        if (usuario.password) {
          usuario.password = await bcrypt.hash(usuario.password, 10);
        }
      },
      beforeUpdate: async (usuario: Usuario) => {
        if (usuario.changed('password')) {
          usuario.password = await bcrypt.hash(usuario.password, 10);
        }
      }
    }
  }
);

export default Usuario;
