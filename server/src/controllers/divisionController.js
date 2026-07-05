import { divisionService } from '../services/divisionService.js';

export const divisionController = {
  async create(req, res, next) {
    try {
      const division = await divisionService.create(req.teacherId, req.body);
      res.status(201).json({ success: true, data: division });
    } catch (err) { next(err); }
  },
  async list(req, res, next) {
    try {
      const divisions = await divisionService.listForTeacher(req.teacherId);
      res.json({ success: true, data: divisions });
    } catch (err) { next(err); }
  },
  async update(req, res, next) {
    try {
      const division = await divisionService.update(req.teacherId, req.params.id, req.body);
      res.json({ success: true, data: division });
    } catch (err) { next(err); }
  },
  async remove(req, res, next) {
    try {
      await divisionService.remove(req.teacherId, req.params.id);
      res.json({ success: true, message: 'Division deleted' });
    } catch (err) { next(err); }
  },
};