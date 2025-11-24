import { DataTypes } from "sequelize";
import { sequelize } from "./db.js";

export const Vendor = sequelize.define("Vendor", {
  vendorCode: { type: DataTypes.STRING, allowNull: false, unique: true },
  companyName: { type: DataTypes.STRING, allowNull: false },
  contactPerson: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, allowNull: true },
  phone: { type: DataTypes.STRING, allowNull: true },
  address: { type: DataTypes.TEXT, allowNull: true },
  taxId: { type: DataTypes.STRING, allowNull: true },
  bankAccount: { type: DataTypes.STRING, allowNull: true },
  bankName: { type: DataTypes.STRING, allowNull: true },
  category: { type: DataTypes.ENUM("goods", "services", "construction", "consulting"), allowNull: false },
  status: { type: DataTypes.ENUM("active", "inactive", "suspended"), defaultValue: "active" },
  contractStart: { type: DataTypes.DATEONLY, allowNull: true },
  contractEnd: { type: DataTypes.DATEONLY, allowNull: true }
}, { 
  timestamps: true,
  tableName: 'vendors'
});

export default Vendor;