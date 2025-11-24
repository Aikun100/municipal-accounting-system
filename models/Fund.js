import { DataTypes } from "sequelize";
import { sequelize } from "./db.js";

export const Fund = sequelize.define("Fund", {
    fundCode: {
        type: DataTypes.STRING(10),
        allowNull: false,
        unique: true,
        comment: 'Unique fund identifier (e.g., GF, SEF, TF)'
    },
    fundName: {
        type: DataTypes.STRING(100),
        allowNull: false,
        comment: 'Full name of the fund'
    },
    fundType: {
        type: DataTypes.ENUM(
            'General Fund',
            'Special Education Fund',
            'Trust Fund',
            'Development Fund',
            'Special Revenue Fund'
        ),
        allowNull: false,
        defaultValue: 'General Fund'
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true,
        comment: 'Purpose and details of the fund'
    },
    currentBalance: {
        type: DataTypes.DECIMAL(15, 2),
        defaultValue: 0.00,
        comment: 'Current available balance'
    },
    totalRevenue: {
        type: DataTypes.DECIMAL(15, 2),
        defaultValue: 0.00,
        comment: 'Total revenue collected for this fund'
    },
    totalExpenditure: {
        type: DataTypes.DECIMAL(15, 2),
        defaultValue: 0.00,
        comment: 'Total expenditures from this fund'
    },
    fiscalYear: {
        type: DataTypes.INTEGER,
        allowNull: false,
        comment: 'Fiscal year this fund applies to'
    },
    isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
        comment: 'Whether this fund is currently active'
    },
    authorizedBy: {
        type: DataTypes.STRING(100),
        allowNull: true,
        comment: 'Ordinance or resolution number authorizing this fund'
    }
}, {
    timestamps: true,
    tableName: 'funds',
    indexes: [
        { fields: ['fundCode'] },
        { fields: ['fundType'] },
        { fields: ['fiscalYear'] }
    ]
});

export default Fund;
