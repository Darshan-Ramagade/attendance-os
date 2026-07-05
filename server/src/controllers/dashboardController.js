import { dashboardService } from '../services/dashboardService.js';

export const dashboardController = {
  async getSummary(req, res, next) {
    try {
      const summary = await dashboardService.getSummary(req.teacherId);
      res.json({ success: true, data: summary });
    } catch (err) { next(err); }
  },
};