import { holidayService } from '../services/holidayService.js';

export const holidayController = {
  async create(req, res, next) {
    try {
      const holiday = await holidayService.create(req.teacherId, req.body);
      res.status(201).json({ success: true, data: holiday });
    } catch (err) { next(err); }
  },
  async list(req, res, next) {
    try {
      const holidays = await holidayService.listForTeacher(req.teacherId);
      res.json({ success: true, data: holidays });
    } catch (err) { next(err); }
  },
  async remove(req, res, next) {
    try {
      await holidayService.remove(req.teacherId, req.params.id);
      res.json({ success: true, message: 'Holiday deleted' });
    } catch (err) { next(err); }
  },
};