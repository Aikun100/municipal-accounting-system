import { AuditLog } from "../models/AuditLog.js";

/**
 * Create an audit log entry
 * @param {Object} data - Audit log data
 * @param {number} data.userId - User ID
 * @param {string} data.userName - User name
 * @param {string} data.userRole - User role
 * @param {string} data.action - Action type (CREATE, UPDATE, DELETE, etc.)
 * @param {string} data.entityType - Entity type (Budget, Transaction, etc.)
 * @param {number} data.entityId - Entity ID
 * @param {string} data.entityCode - Entity code
 * @param {string} data.description - Description of action
 * @param {Object} data.oldValues - Previous values (for UPDATE)
 * @param {Object} data.newValues - New values (for CREATE/UPDATE)
 * @param {Object} req - Express request object (for IP and user agent)
 */
export const createAuditLog = async (data, req = null) => {
    try {
        const logData = {
            userId: data.userId,
            userName: data.userName,
            userRole: data.userRole,
            action: data.action,
            entityType: data.entityType,
            entityId: data.entityId || null,
            entityCode: data.entityCode || null,
            description: data.description,
            oldValues: data.oldValues || null,
            newValues: data.newValues || null,
            severity: data.severity || determineSeverity(data.action, data.entityType),
            status: data.status || 'SUCCESS',
            errorMessage: data.errorMessage || null
        };

        // Add IP and user agent if request object is provided
        if (req) {
            logData.ipAddress = req.ip || req.connection.remoteAddress;
            logData.userAgent = req.get('user-agent');
        }

        await AuditLog.create(logData);
    } catch (error) {
        console.error("Error creating audit log:", error);
        // Don't throw error - audit logging should not break the main flow
    }
};

/**
 * Determine severity based on action and entity type
 */
const determineSeverity = (action, entityType) => {
    // Critical actions
    if (action === 'DELETE' || action === 'APPROVE') return 'CRITICAL';

    // High severity for financial entities
    if (['Transaction', 'Budget', 'Payment'].includes(entityType)) {
        if (action === 'CREATE' || action === 'UPDATE') return 'HIGH';
    }

    // Medium for other modifications
    if (action === 'UPDATE' || action === 'POST') return 'MEDIUM';

    // Low for views and exports
    return 'LOW';
};

/**
 * Get audit logs with filters
 */
export const getAuditLogs = async (filters = {}) => {
    const where = {};

    if (filters.userId) where.userId = filters.userId;
    if (filters.action) where.action = filters.action;
    if (filters.entityType) where.entityType = filters.entityType;
    if (filters.entityId) where.entityId = filters.entityId;
    if (filters.severity) where.severity = filters.severity;
    if (filters.startDate && filters.endDate) {
        where.createdAt = {
            [Op.between]: [filters.startDate, filters.endDate]
        };
    }

    return await AuditLog.findAll({
        where,
        order: [['createdAt', 'DESC']],
        limit: filters.limit || 100
    });
};

/**
 * Middleware to automatically log actions
 */
export const auditMiddleware = (action, entityType) => {
    return async (req, res, next) => {
        // Store original json method
        const originalJson = res.json.bind(res);

        // Override json method to capture response
        res.json = function (data) {
            // Only log if action was successful
            if (res.statusCode < 400 && req.session && req.session.userId) {
                createAuditLog({
                    userId: req.session.userId,
                    userName: req.session.userName,
                    userRole: req.session.userRole,
                    action,
                    entityType,
                    entityId: req.params.id || data?.id,
                    entityCode: data?.code || data?.transactionCode || data?.budgetCode,
                    description: `${action} ${entityType}${req.params.id ? ` #${req.params.id}` : ''}`,
                    newValues: action === 'CREATE' || action === 'UPDATE' ? req.body : null
                }, req);
            }

            return originalJson(data);
        };

        next();
    };
};

export default { createAuditLog, getAuditLogs, auditMiddleware };
