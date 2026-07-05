import { parseExcelBuffer } from '../services/parsers/excelParser.js';
import { parseCsvBuffer } from '../services/parsers/csvParser.js';
import { parsePdfBuffer } from '../services/parsers/pdfParser.js';
import { normalizeRosterRows } from '../services/rosterNormalizerService.js';
import { studentService } from '../services/studentService.js';

export const rosterController = {
  async preview(req, res, next) {
    try {
      if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });

      let rawRows;
      if (req.file.mimetype === 'application/pdf') {
        rawRows = await parsePdfBuffer(req.file.buffer);
      } else if (req.file.mimetype === 'text/csv') {
        rawRows = parseCsvBuffer(req.file.buffer);
      } else {
        rawRows = parseExcelBuffer(req.file.buffer);
      }

      const { students, errors } = normalizeRosterRows(rawRows);
      res.json({ success: true, data: { students, errors } });
    } catch (err) { next(err); }
  },

  async previewPaste(req, res, next) {
    try {
      const { text } = req.body;
      const rawRows = text
        .split('\n')
        .map((line) => line.split(/\t|,/).map((c) => c.trim()))
        .filter((row) => row.some(Boolean));
      const { students, errors } = normalizeRosterRows(rawRows);
      res.json({ success: true, data: { students, errors } });
    } catch (err) { next(err); }
  },

  async commit(req, res, next) {
    try {
      const { divisionId, students } = req.body;
      const result = await studentService.bulkImport(req.teacherId, divisionId, students);
      res.status(201).json({ success: true, data: result });
    } catch (err) { next(err); }
  },

  async list(req, res, next) {
    try {
      const students = await studentService.listForDivision(req.teacherId, req.params.divisionId);
      res.json({ success: true, data: students });
    } catch (err) { next(err); }
  },
};