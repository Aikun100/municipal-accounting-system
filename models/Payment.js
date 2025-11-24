import { DataTypes } from "sequelize";
import { sequelize } from "./db.js";
import { Vendor } from "./Vendor.js";
import { Budget } from "./Budget.js";

export const Payment = sequelize.define("Payment", {
  paymentCode: { type: DataTypes.STRING, allowNull: false, unique: true },
  vendorId: { type: DataTypes.INTEGER, allowNull: false },
  budgetId: { type: DataTypes.INTEGER, allowNull: false },
  amount: { type: DataTypes.DECIMAL(15, 2), allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: false },
  dueDate: { type: DataTypes.DATEONLY, allowNull: false },
  paymentDate: { type: DataTypes.DATEONLY, allowNull: true },
  status: { type: DataTypes.ENUM("pending", "scheduled", "paid", "overdue", "cancelled"), defaultValue: "pending" },
  paymentMethod: { type: DataTypes.ENUM("bank_transfer", "check", "cash", "online"), allowNull: true },
  referenceNumber: { type: DataTypes.STRING, allowNull: true },
  approvedBy: { type: DataTypes.INTEGER, allowNull: true },
  recurrence: { type: DataTypes.ENUM("none", "monthly", "quarterly", "yearly"), defaultValue: "none" }
}, { 
  timestamps: true,
  tableName: 'payments'
});

// Associations
Payment.belongsTo(Vendor, { foreignKey: "vendorId", as: "vendor" });
Payment.belongsTo(Budget, { foreignKey: "budgetId", as: "budget" });
Vendor.hasMany(Payment, { foreignKey: "vendorId", as: "payments" });

export default Payment;