import { DataTypes } from "sequelize";
import { sequelize } from "./db.js";
import { Budget } from "./Budget.js";

export const Transaction = sequelize.define("Transaction", {
  transactionCode: { type: DataTypes.STRING, allowNull: false, unique: true },
  budgetId: { type: DataTypes.INTEGER, allowNull: false },
  type: { type: DataTypes.ENUM("revenue", "expense"), allowNull: false },
  amount: { type: DataTypes.DECIMAL(15, 2), allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: false },
  date: { type: DataTypes.DATEONLY, allowNull: false },
  status: { type: DataTypes.ENUM("pending", "approved", "rejected"), defaultValue: "pending" },
  approvedBy: { type: DataTypes.INTEGER, allowNull: true },
  referenceNumber: { type: DataTypes.STRING, allowNull: true },
  obrNumber: { type: DataTypes.STRING, allowNull: true }, // Obligation Request Number
  dvNumber: { type: DataTypes.STRING, allowNull: true }, // Disbursement Voucher Number
  payee: { type: DataTypes.STRING, allowNull: true }
}, {
  timestamps: true,
  tableName: 'transactions'
});

// Associations
Transaction.belongsTo(Budget, { foreignKey: "budgetId", as: "budget" });
Budget.hasMany(Transaction, { foreignKey: "budgetId", as: "transactions" });

export default Transaction;