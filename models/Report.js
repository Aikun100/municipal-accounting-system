import { DataTypes } from "sequelize";
import { sequelize } from "./db.js";

export const Report = sequelize.define("Report", {
  title: { type: DataTypes.STRING, allowNull: false },
  type: { type: DataTypes.ENUM("financial", "budget", "audit", "custom"), allowNull: false },
  period: { type: DataTypes.STRING, allowNull: false },
  generatedBy: { type: DataTypes.INTEGER, allowNull: false },
  filePath: { type: DataTypes.STRING, allowNull: true },
  data: { type: DataTypes.JSON, allowNull: true },
  parameters: { type: DataTypes.JSON, allowNull: true }
}, { 
  timestamps: true,
  tableName: 'reports'
});

export default Report;