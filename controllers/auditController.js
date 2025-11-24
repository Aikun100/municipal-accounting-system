import { AuditLog } from "../models/AuditLog.js";
import { Document } from "../models/Document.js";
import { User } from "../models/User.js";
import { Op } from "sequelize";

// List audit logs with filters
export const listAuditLogs = async (req, res) => {
    try {
        const { action, entityType, userId, severity, startDate, endDate, search } = req.query;

        let whereClause = {};
        if (action) whereClause.action = action;
        if (entityType) whereClause.entityType = entityType;
        if (userId) whereClause.userId = userId;
        if (severity) whereClause.severity = severity;

        if (startDate && endDate) {
            whereClause.createdAt = {
                [Op.between]: [new Date(startDate), new Date(endDate)]
            };
        }

        if (search) {
            whereClause[Op.or] = [
                { description: { [Op.like]: `%${search}%` } },
                { entityCode: { [Op.like]: `%${search}%` } },
                { userName: { [Op.like]: `%${search}%` } }
            ];
        }

        const logs = await AuditLog.findAll({
            where: whereClause,
            order: [['createdAt', 'DESC']],
            limit: 100
        });

        // Get all users for filter dropdown
        const users = await User.findAll({
            attributes: ['id', 'name'],
            order: [['name', 'ASC']]
        });

        res.render("audit/logs", {
            title: "Audit Trail",
            logs,
            users,
            filters: { action, entityType, userId, severity, startDate, endDate, search }
        });
    } catch (error) {
        console.error("Audit logs error:", error);
        req.flash("error_msg", "Error loading audit logs");
        res.redirect("/dashboard");
    }
};

// View detailed audit log
export const viewAuditLog = async (req, res) => {
    try {
        const log = await AuditLog.findByPk(req.params.id);

        if (!log) {
            req.flash("error_msg", "Audit log not found");
            return res.redirect("/audit/logs");
        }

        res.render("audit/view", {
            title: "Audit Log Details",
            log
        });
    } catch (error) {
        console.error("View audit log error:", error);
        req.flash("error_msg", "Error loading audit log details");
        res.redirect("/audit/logs");
    }
};

// Export audit logs to CSV
export const exportAuditLogs = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;

        let whereClause = {};
        if (startDate && endDate) {
            whereClause.createdAt = {
                [Op.between]: [new Date(startDate), new Date(endDate)]
            };
        }

        const logs = await AuditLog.findAll({
            where: whereClause,
            order: [['createdAt', 'DESC']]
        });

        // Create CSV content
        let csv = 'Date,Time,User,Role,Action,Entity Type,Entity Code,Description,Severity,Status\n';

        logs.forEach(log => {
            const date = new Date(log.createdAt);
            csv += `"${date.toLocaleDateString()}","${date.toLocaleTimeString()}","${log.userName}","${log.userRole}","${log.action}","${log.entityType}","${log.entityCode || ''}","${log.description.replace(/"/g, '""')}","${log.severity}","${log.status}"\n`;
        });

        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename=audit-logs-${Date.now()}.csv`);
        res.send(csv);
    } catch (error) {
        console.error("Export audit logs error:", error);
        req.flash("error_msg", "Error exporting audit logs");
        res.redirect("/audit/logs");
    }
};

// List documents
export const listDocuments = async (req, res) => {
    try {
        const { entityType, documentType, uploadedBy } = req.query;

        let whereClause = {};
        if (entityType) whereClause.entityType = entityType;
        if (documentType) whereClause.documentType = documentType;
        if (uploadedBy) whereClause.uploadedBy = uploadedBy;

        const documents = await Document.findAll({
            where: whereClause,
            order: [['createdAt', 'DESC']],
            limit: 100
        });

        const users = await User.findAll({
            attributes: ['id', 'name'],
            order: [['name', 'ASC']]
        });

        res.render("audit/documents", {
            title: "Document Management",
            documents,
            users,
            filters: { entityType, documentType, uploadedBy }
        });
    } catch (error) {
        console.error("Documents list error:", error);
        req.flash("error_msg", "Error loading documents");
        res.redirect("/dashboard");
    }
};

// Upload document
export const uploadDocument = async (req, res) => {
    try {
        const { documentType, entityType, entityId, entityCode, description } = req.body;
        const file = req.file;

        if (!file) {
            req.flash("error_msg", "No file uploaded");
            return res.redirect("back");
        }

        await Document.create({
            fileName: file.originalname,
            fileSize: file.size,
            fileType: file.mimetype,
            filePath: file.path,
            documentType,
            entityType,
            entityId: parseInt(entityId),
            entityCode,
            description,
            uploadedBy: req.session.userId,
            uploadedByName: req.session.userName
        });

        req.flash("success_msg", "Document uploaded successfully");
        res.redirect("back");
    } catch (error) {
        console.error("Upload document error:", error);
        req.flash("error_msg", "Error uploading document");
        res.redirect("back");
    }
};

// Delete document
export const deleteDocument = async (req, res) => {
    try {
        const document = await Document.findByPk(req.params.id);

        if (!document) {
            req.flash("error_msg", "Document not found");
            return res.redirect("/audit/documents");
        }

        // Delete file from filesystem
        const fs = await import('fs');
        if (fs.existsSync(document.filePath)) {
            fs.unlinkSync(document.filePath);
        }

        await Document.destroy({ where: { id: req.params.id } });

        req.flash("success_msg", "Document deleted successfully");
        res.redirect("/audit/documents");
    } catch (error) {
        console.error("Delete document error:", error);
        req.flash("error_msg", "Error deleting document");
        res.redirect("/audit/documents");
    }
};
