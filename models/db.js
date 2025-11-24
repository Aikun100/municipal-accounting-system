import { Sequelize } from "sequelize";

export const sequelize = new Sequelize("Municipal_Accounting_System", "root", "", {
  host: "localhost",
  dialect: "mysql",
  logging: false,
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000
  }
});