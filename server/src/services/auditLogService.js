import AuditLog from '../models/AuditLog.js';

export const auditLogService = {
  async log({ teacherId, action, entityType, entityId, before = null, after = null, metadata = {} }) {
    try {
      await AuditLog.create({ teacherId, action, entityType, entityId, before, after, metadata });
    } catch (err) {
      console.error('Audit log write failed:', err.message);
    }
  },

  async listForTeacher(teacherId) {
    return AuditLog.find({ teacherId }).sort({ createdAt: -1 }).limit(200);
  },
};