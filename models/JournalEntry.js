import { DataTypes } from "sequelize";
import { sequelize } from "./db.js";

export const JournalEntry = sequelize.define("JournalEntry", {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        defaultValue: DataTypes.NOW
    },
    description: {
        type: DataTypes.STRING,
        allowNull: false
    },
    reference: {
        type: DataTypes.STRING,
        allowNull: true
    },
    status: {
        type: DataTypes.ENUM('Draft', 'Posted'),
        defaultValue: 'Draft'
    },
    total_amount: {
        type: DataTypes.DECIMAL(15, 2),
        defaultValue: 0.00
    },
    createdBy: {
        type: DataTypes.INTEGER,
        allowNull: true
    }
}, {
    timestamps: true
});

export const JournalItem = sequelize.define("JournalItem", {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    debit: {
        type: DataTypes.DECIMAL(15, 2),
        defaultValue: 0.00
    },
    credit: {
        type: DataTypes.DECIMAL(15, 2),
        defaultValue: 0.00
    }
}, {
    timestamps: false
});

import { Account } from "./Account.js";

// Associations
JournalEntry.hasMany(JournalItem, { foreignKey: 'journalId', onDelete: 'CASCADE' });
JournalItem.belongsTo(JournalEntry, { foreignKey: 'journalId' });
JournalItem.belongsTo(Account, { foreignKey: 'accountId' });

export default JournalEntry;
