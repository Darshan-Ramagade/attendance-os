import { attendanceService } from '../services/attendanceService.js';

export const attendanceController = {
  async getOrCreateSession(req, res, next) {
    try {
      const { subjectId, divisionId, date } = req.query;
      const result = await attendanceService.getOrCreateSession(req.teacherId, { subjectId, divisionId, date });
      res.json({ success: true, data: result });
    } catch (err) { next(err); }
  
  },

  async resyncRoster(req, res, next) {
    try {
      const result = await attendanceService.resyncRoster(req.teacherId, req.params.id);
      res.json({ success: true, data: result });
    } catch (err) { next(err); }
  },

  async updateRecord(req, res, next) {
    try {
      const record = await attendanceService.updateRecord(req.teacherId, req.params.id, req.body);
      res.json({ success: true, data: record });
    } catch (err) { next(err); }
  },
  async bulkMark(req, res, next) {
    try {
      await attendanceService.bulkMark(req.teacherId, req.params.id, req.body.status);
      res.json({ success: true, message: 'Bulk update applied' });
    } catch (err) { next(err); }
  },
  async finalize(req, res, next) {
    try {
      const session = await attendanceService.finalizeSession(req.teacherId, req.params.id);
      res.json({ success: true, data: session });
    } catch (err) { next(err); }
  },
  async reopen(req, res, next) {
    try {
      const session = await attendanceService.reopenSession(req.teacherId, req.params.id);
      res.json({ success: true, data: session });
    } catch (err) { next(err); }
  },
};