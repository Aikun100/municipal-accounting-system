import { DataTypes } from 'sequelize';
import { sequelize } from './db.js';

export const CashReceipt = sequelize.define('CashReceipt', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    orNumber: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: true,
        comment: 'Official Receipt Number'
    },
    receiptDate: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        defaultValue: DataTypes.NOW
    },
    payerName: {
        type: DataTypes.STRING(200),
        allowNull: false,
        comment: 'Name of person/entity making payment'
    },
    payerAddress: {
        type: DataTypes.STRING(300),
        allowNull: true
    },
    payerTIN: {
        type: DataTypes.STRING(50),
        allowNull: true,
        comment: 'Tax Identification Number'
    },
    amount: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0.00
    },
    paymentType: {
        type: DataTypes.ENUM('Cash', 'Check', 'Bank Transfer', 'Online Payment'),
        allowNull: false,
        defaultValue: 'Cash'
    },
    checkNumber: {
        type: DataTypes.STRING(50),
        allowNull: true,
        comment: 'Check number if payment type is Check'
    },
    checkDate: {
        type: DataTypes.DATEONLY,
        allowNull: true
    },
    bankName: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    particulars: {
        type: DataTypes.TEXT,
        allowNull: false,
        comment: 'Description of payment purpose'
    },
    fundId: {
        type: DataTypes.INTEGER,
        allowNull: true,
        comment: 'Reference to Fund'
    },
    accountCode: {
        type: DataTypes.STRING(50),
        allowNull: true,
        comment: 'Chart of Accounts code'
    },
    fiscalYear: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    isPosted: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        comment: 'Whether receipt has been posted to journal'
    },
    postedDate: {
        type: DataTypes.DATE,
        allowNull: true
    },
    postedBy: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    isCancelled: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    cancelledDate: {
        type: DataTypes.DATE,
        allowNull: true
    },
    cancelledBy: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    cancelReason: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    preparedBy: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    preparedByName: {
        type: DataTypes.STRING(200),
        allowNull: true
    },
    remarks: {
        type: DataTypes.TEXT,
        allowNull: true
    }
}, {
    tableName: 'cash_receipts',
    timestamps: true,
    indexes: [
        { fields: ['orNumber'] },
        { fields: ['receiptDate'] },
        { fields: ['payerName'] },
        { fields: ['fiscalYear'] },
        { fields: ['isPosted'] },
        { fields: ['isCancelled'] }
    ]
});

export default CashReceipt;
