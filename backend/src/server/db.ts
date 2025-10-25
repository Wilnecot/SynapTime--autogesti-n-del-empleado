import { Sequelize } from 'sequelize';

export const sequelize = new Sequelize(
  process.env.DB_NAME || 'synaptime',
  process.env.DB_USER || 'synaptime',
  process.env.DB_PASSWORD || 'synaptime',
  {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    dialect: 'mysql',
    logging: false,
    benchmark: true,
  }
);
