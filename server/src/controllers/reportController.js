import { reportDataService } from '../services/reportDataService.js';
import { generateAttendanceCsv, generatePercentageCsv } from '../services/reportGenerators/csvGenerator.js';
import { generateAttendanceExcel, generatePercentageExcel } from '../services/reportGenerators/excelGenerator.js';
import { generateAttendancePdf, generatePercentagePdf } from '../services/reportGenerators/pdfGenerator.js';

const MIME = {
  csv: 'text/csv',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  pdf: 'application/pdf',
};

export const reportController = {
  async attendanceReport(req, res, next) {
    try {
      const { format = 'csv', ...filters } = req.query;
      const data = await reportDataService.getAttendanceReportData(req.teacherId, filters);

      let buffer;
      if (format === 'csv') buffer = generateAttendanceCsv(data);
      else if (format === 'xlsx') buffer = await generateAttendanceExcel(data);
      else if (format === 'pdf') buffer = await generateAttendancePdf(data);
      else return res.status(400).json({ success: false, message: 'Unsupported format' });

      res.setHeader('Content-Type', MIME[format]);
      res.setHeader('Content-Disposition', `attachment; filename="attendance-report.${format}"`);
      res.send(buffer);
    } catch (err) { next(err); }
  },

  async percentageReport(req, res, next) {
    try {
      const { format = 'csv', ...filters } = req.query;
      const data = await reportDataService.getPercentageReportData(req.teacherId, filters);

      let buffer;
      if (format === 'csv') buffer = generatePercentageCsv(data);
      else if (format === 'xlsx') buffer = await generatePercentageExcel(data);
      else if (format === 'pdf') buffer = await generatePercentagePdf(data);
      else return res.status(400).json({ success: false, message: 'Unsupported format' });

      res.setHeader('Content-Type', MIME[format]);
      res.setHeader('Content-Disposition', `attachment; filename="percentage-report.${format}"`);
      res.send(buffer);
    } catch (err) { next(err); }
  },
};