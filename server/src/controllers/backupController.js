import { backupService } from '../services/backupService.js';

export const backupController = {
  async export(req, res, next) {
    try {
      const backup = await backupService.exportAll(req.teacherId);
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', 'attachment; filename="attendanceos-backup.json"');
      res.send(JSON.stringify(backup, null, 2));
    } catch (err) { next(err); }
  },
};