import { percentageEngineService } from '../services/percentageEngineService.js';

export const analyticsController = {
  async overall(req, res, next) {
    try {
      const result = await percentageEngineService.overall(req.teacherId, req.query);
      res.json({ success: true, data: result });
    } catch (err) { next(err); }
  },
  async subjectWise(req, res, next) {
    try {
      const result = await percentageEngineService.subjectWise(req.teacherId, req.query);
      res.json({ success: true, data: result });
    } catch (err) { next(err); }
  },
  async studentWise(req, res, next) {
    try {
      const result = await percentageEngineService.studentWise(req.teacherId, req.query);
      res.json({ success: true, data: result });
    } catch (err) { next(err); }
  },
  async classAverage(req, res, next) {
    try {
      const result = await percentageEngineService.classAverage(req.teacherId, req.query);
      res.json({ success: true, data: { average: result } });
    } catch (err) { next(err); }
  },
  async defaulters(req, res, next) {
    try {
      const threshold = Number(req.query.threshold) || 75;
      const result = await percentageEngineService.defaulters(req.teacherId, req.query, threshold);
      res.json({ success: true, data: result });
    } catch (err) { next(err); }
  },
  async rankings(req, res, next) {
    try {
      const result = await percentageEngineService.rankings(req.teacherId, req.query);
      res.json({ success: true, data: result });
    } catch (err) { next(err); }
  },
  async monthlyTrend(req, res, next) {
    try {
      const result = await percentageEngineService.monthlyTrend(req.teacherId, req.query);
      res.json({ success: true, data: result });
    } catch (err) { next(err); }
  },
};