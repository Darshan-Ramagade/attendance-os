import { historyService } from '../services/historyService.js';
import { attendanceService } from '../services/attendanceService.js';
import { auditLogService } from '../services/auditLogService.js';

export const historyController = {
  async query(req, res, next) {
    try {
      const records = await historyService.query(req.teacherId, req.query);
      res.json({ success: true, data: records });
    } catch (err) { next(err); }
  },
  async softDelete(req, res, next) {
    try {
      await attendanceService.softDeleteRecord(req.teacherId, req.params.id);
      res.json({ success: true, message: 'Moved to recycle bin' });
    } catch (err) { next(err); }
  },
  async listTrash(req, res, next) {
    try {
      const records = await attendanceService.listTrash(req.teacherId);
      res.json({ success: true, data: records });
    } catch (err) { next(err); }
  },
  async restore(req, res, next) {
    try {
      await attendanceService.restoreRecord(req.teacherId, req.params.id);
      res.json({ success: true, message: 'Restored' });
    } catch (err) { next(err); }
  },
  async purge(req, res, next) {
    try {
      await attendanceService.purgeRecord(req.teacherId, req.params.id);
      res.json({ success: true, message: 'Permanently deleted' });
    } catch (err) { next(err); }
  },
  async auditLog(req, res, next) {
    try {
      const logs = await auditLogService.listForTeacher(req.teacherId);
      res.json({ success: true, data: logs });
    } catch (err) { next(err); }
  },
};