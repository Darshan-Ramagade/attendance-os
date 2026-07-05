import { subjectService } from '../services/subjectService.js';

export const subjectController = {
  async create(req, res, next) {
    try {
      const subject = await subjectService.create(req.teacherId, req.body);
      res.status(201).json({ success: true, data: subject });
    } catch (err) { next(err); }
  },
  async list(req, res, next) {
    try {
      const subjects = await subjectService.listForTeacher(req.teacherId);
      res.json({ success: true, data: subjects });
    } catch (err) { next(err); }
  },
  async update(req, res, next) {
    try {
      const subject = await subjectService.update(req.teacherId, req.params.id, req.body);
      res.json({ success: true, data: subject });
    } catch (err) { next(err); }
  },
  async remove(req, res, next) {
    try {
      await subjectService.remove(req.teacherId, req.params.id);
      res.json({ success: true, message: 'Subject deleted' });
    } catch (err) { next(err); }
  },
};