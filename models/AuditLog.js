import { DataTypes } from "sequelize";
import { sequelize } from "./db.js";

export const AuditLog = sequelize.define("AuditLog", {
    userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        comment: 'User who performed the action'
    },
    userName: {
        type: DataTypes.STRING(100),
        allowNull: false,
        comment: 'Name of user for quick reference'
    },
    userRole: {
        type: DataTypes.STRING(50),
        allowNull: false,
        comment: 'Role of user at time of action'
    },
    action: {
        type: DataTypes.ENUM(
            'CREATE',
            'UPDATE',
            'DELETE',
            'VIEW',
            'APPROVE',
            'REJECT',
            'POST',
            'EXPORT',
            'LOGIN',
            'LOGOUT'
        ),
        allowNull: false,
        comment: 'Type of action performed'
    },
    entityType: {
        type: DataTypes.STRING(50),
        allowNull: false,
        comment: 'Type of entity affected (Budget, Transaction, etc.)'
    },
    entityId: {
        type: DataTypes.INTEGER,
        allowNull: true,
        comment: 'ID of the affected entity'
    },
    entityCode: {
        type: DataTypes.STRING(50),
        allowNull: true,
        comment: 'Code/identifier of entity (budgetCode, transactionCode, etc.)'
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: false,
        comment: 'Human-readable description of the action'
    },
    oldValues: {
        type: DataTypes.JSON,
        allowNull: true,
        comment: 'Previous values before update (for UPDATE actions)'
    },
    newValues: {
        type: DataTypes.JSON,
        allowNull: true,
        comment: 'New values after update (for CREATE/UPDATE actions)'
    },
    ipAddress: {
        type: DataTypes.STRING(45),
        allowNull: true,
        comment: 'IP address of the user'
    },
    userAgent: {
        type: DataTypes.TEXT,
        allowNull: true,
        comment: 'Browser/device information'
    },
    severity: {
        type: DataTypes.ENUM('LOW', 'MEDIUM', 'HIGH', 'CRITICAL'),
        defaultValue: 'LOW',
        comment: 'Importance level of the action'
    },
    status: {
        type: DataTypes.ENUM('SUCCESS', 'FAILED', 'PENDING'),
        defaultValue: 'SUCCESS',
        comment: 'Whether the action succeeded'
    },
    errorMessage: {
        type: DataTypes.TEXT,
        allowNull: true,
        comment: 'Error message if action failed'
    }
}, {
    timestamps: true,
    updatedAt: false, // Audit logs should never be updated
    tableName: 'audit_logs',
    indexes: [
        { fields: ['userId'] },
        { fields: ['action'] },
        { fields: ['entityType'] },
        { fields: ['entityId'] },
        { fields: ['createdAt'] },
        { fields: ['severity'] }
    ]
});

export default AuditLog;
