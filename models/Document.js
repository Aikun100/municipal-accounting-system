import { DataTypes } from "sequelize";
import { sequelize } from "./db.js";

export const Document = sequelize.define("Document", {
    fileName: {
        type: DataTypes.STRING(255),
        allowNull: false,
        comment: 'Original filename'
    },
    fileSize: {
        type: DataTypes.INTEGER,
        allowNull: false,
        comment: 'File size in bytes'
    },
    fileType: {
        type: DataTypes.STRING(50),
        allowNull: false,
        comment: 'MIME type (e.g., application/pdf, image/jpeg)'
    },
    filePath: {
        type: DataTypes.STRING(500),
        allowNull: false,
        comment: 'Path to file on server'
    },
    documentType: {
        type: DataTypes.ENUM(
            'Obligation Request (ObR)',
            'Disbursement Voucher (DV)',
            'Receipt',
            'Invoice',
            'Purchase Order',
            'Contract',
            'Ordinance',
            'Resolution',
            'Supporting Document',
            'Other'
        ),
        allowNull: false,
        comment: 'Type of document'
    },
    entityType: {
        type: DataTypes.STRING(50),
        allowNull: false,
        comment: 'Type of entity this document is attached to'
    },
    entityId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        comment: 'ID of the entity (transaction, budget, etc.)'
    },
    entityCode: {
        type: DataTypes.STRING(50),
        allowNull: true,
        comment: 'Code of the entity for easy reference'
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true,
        comment: 'Description or notes about the document'
    },
    uploadedBy: {
        type: DataTypes.INTEGER,
        allowNull: false,
        comment: 'User ID who uploaded the document'
    },
    uploadedByName: {
        type: DataTypes.STRING(100),
        allowNull: false,
        comment: 'Name of uploader for quick reference'
    },
    isVerified: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        comment: 'Whether document has been verified by authorized personnel'
    },
    verifiedBy: {
        type: DataTypes.INTEGER,
        allowNull: true,
        comment: 'User ID who verified the document'
    },
    verifiedAt: {
        type: DataTypes.DATE,
        allowNull: true,
        comment: 'When the document was verified'
    },
    tags: {
        type: DataTypes.JSON,
        allowNull: true,
        comment: 'Array of tags for categorization'
    }
}, {
    timestamps: true,
    tableName: 'documents',
    indexes: [
        { fields: ['entityType', 'entityId'] },
        { fields: ['documentType'] },
        { fields: ['uploadedBy'] },
        { fields: ['createdAt'] }
    ]
});

export default Document;
