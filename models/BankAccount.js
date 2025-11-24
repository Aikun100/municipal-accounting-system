import { DataTypes } from 'sequelize';
import { sequelize } from './db.js';

export const BankAccount = sequelize.define('BankAccount', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    accountNumber: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: true
    },
    accountName: {
        type: DataTypes.STRING(200),
        allowNull: false,
        comment: 'Account title/name'
    },
    bankName: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    bankBranch: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    accountType: {
        type: DataTypes.ENUM('Checking', 'Savings', 'Time Deposit', 'Other'),
        allowNull: false,
        defaultValue: 'Checking'
    },
    fundId: {
        type: DataTypes.INTEGER,
        allowNull: true,
        comment: 'Associated fund'
    },
    currentBalance: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0.00
    },
    bookBalance: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0.00,
        comment: 'Balance per accounting records'
    },
    isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true
    },
    openingDate: {
        type: DataTypes.DATEONLY,
        allowNull: true
    },
    closingDate: {
        type: DataTypes.DATEONLY,
        allowNull: true
    },
    authorizedSignatory1: {
        type: DataTypes.STRING(200),
        allowNull: true
    },
    authorizedSignatory2: {
        type: DataTypes.STRING(200),
        allowNull: true
    },
    remarks: {
        type: DataTypes.TEXT,
        allowNull: true
    }
}, {
    tableName: 'bank_accounts',
    timestamps: true,
    indexes: [
        { fields: ['accountNumber'] },
        { fields: ['bankName'] },
        { fields: ['isActive'] }
    ]
});

export default BankAccount;
