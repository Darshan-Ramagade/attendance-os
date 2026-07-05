import { teacherService } from '../services/teacherService.js';

export const teacherController = {
  async getProfile(req, res, next) {
    try {
      const teacher = await teacherService.getProfile(req.teacherId);
      res.json({ success: true, data: teacher });
    } catch (err) { next(err); }
  },
  async updateProfile(req, res, next) {
    try {
      const teacher = await teacherService.updateProfile(req.teacherId, req.body);
      res.json({ success: true, data: teacher });
    } catch (err) { next(err); }
  },
  async updateSettings(req, res, next) {
    try {
      const teacher = await teacherService.updateSettings(req.teacherId, req.body);
      res.json({ success: true, data: teacher });
    } catch (err) { next(err); }
  },
  async changePassword(req, res, next) {
    try {
      await teacherService.changePassword(req.teacherId, req.body.currentPassword, req.body.newPassword);
      res.json({ success: true, message: 'Password changed. Please log in again.' });
    } catch (err) { next(err); }
  },
};