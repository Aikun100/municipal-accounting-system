import { DataTypes } from 'sequelize';
import { sequelize } from './db.js';

export const CashDisbursement = sequelize.define('CashDisbursement', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    dvNumber: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: true,
        comment: 'Disbursement Voucher Number'
    },
    dvDate: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        defaultValue: DataTypes.NOW
    },
    payee: {
        type: DataTypes.STRING(200),
        allowNull: false,
        comment: 'Name of person/entity receiving payment'
    },
    payeeAddress: {
        type: DataTypes.STRING(300),
        allowNull: true
    },
    payeeTIN: {
        type: DataTypes.STRING(50),
        allowNull: true
    },
    amount: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0.00
    },
    paymentMode: {
        type: DataTypes.ENUM('Cash', 'Check', 'Bank Transfer', 'Online Payment'),
        allowNull: false,
        defaultValue: 'Check'
    },
    checkNumber: {
        type: DataTypes.STRING(50),
        allowNull: true
    },
    checkDate: {
        type: DataTypes.DATEONLY,
        allowNull: true
    },
    bankAccountId: {
        type: DataTypes.INTEGER,
        allowNull: true,
        comment: 'Reference to Bank Account'
    },
    particulars: {
        type: DataTypes.TEXT,
        allowNull: false,
        comment: 'Description of disbursement purpose'
    },
    fundId: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    accountCode: {
        type: DataTypes.STRING(50),
        allowNull: true
    },
    obrNumber: {
        type: DataTypes.STRING(50),
        allowNull: true,
        comment: 'Related Obligation Request Number'
    },
    fiscalYear: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    isPosted: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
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
    certifiedBy: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    certifiedByName: {
        type: DataTypes.STRING(200),
        allowNull: true
    },
    approvedBy: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    approvedByName: {
        type: DataTypes.STRING(200),
        allowNull: true
    },
    remarks: {
        type: DataTypes.TEXT,
        allowNull: true
    }
}, {
    tableName: 'cash_disbursements',
    timestamps: true,
    indexes: [
        { fields: ['dvNumber'] },
        { fields: ['dvDate'] },
        { fields: ['payee'] },
        { fields: ['fiscalYear'] },
        { fields: ['isPosted'] },
        { fields: ['isCancelled'] }
    ]
});

export default CashDisbursement;
