import { timetableService } from '../services/timetableService.js';

export const timetableController = {
  async create(req, res, next) {
    try {
      const entry = await timetableService.create(req.teacherId, req.body);
      res.status(201).json({ success: true, data: entry });
    } catch (err) { next(err); }
  },
  async list(req, res, next) {
    try {
      const entries = await timetableService.listForTeacher(req.teacherId);
      res.json({ success: true, data: entries });
    } catch (err) { next(err); }
  },
  async remove(req, res, next) {
    try {
      await timetableService.remove(req.teacherId, req.params.id);
      res.json({ success: true, message: 'Entry deleted' });
    } catch (err) { next(err); }
  },
};