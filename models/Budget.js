import { DataTypes } from "sequelize";
import { sequelize } from "./db.js";

export const Budget = sequelize.define("Budget", {
  budgetCode: { type: DataTypes.STRING, allowNull: false, unique: true },
  department: { type: DataTypes.STRING, allowNull: false },
  fiscalYear: { type: DataTypes.INTEGER, allowNull: false },
  allocatedAmount: { type: DataTypes.DECIMAL(15, 2), allowNull: false },
  utilizedAmount: { type: DataTypes.DECIMAL(15, 2), defaultValue: 0 },
  balance: {
    type: DataTypes.VIRTUAL,
    get() {
      return parseFloat(this.allocatedAmount) - parseFloat(this.utilizedAmount);
    }
  },
  description: { type: DataTypes.TEXT, allowNull: true },
  fundSource: {
    type: DataTypes.ENUM("General Fund", "Trust Fund", "Special Education Fund", "Development Fund"),
    defaultValue: "General Fund"
  },
  expenseClass: {
    type: DataTypes.ENUM("PS", "MOOE", "CO", "FE"), // Personal Services, Maintenance, Capital Outlay, Financial Expenses
    defaultValue: "MOOE"
  },
  status: { type: DataTypes.ENUM("active", "inactive"), defaultValue: "active" }
}, {
  timestamps: true,
  tableName: 'budgets'
});

export default Budget;