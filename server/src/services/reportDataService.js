import AttendanceRecord from '../models/AttendanceRecord.js';
import { percentageEngineService } from './percentageEngineService.js';
import Teacher from '../models/Teacher.js';

function buildMatch(teacherId, filters) {
  const match = { teacherId, deleted: false };
  if (filters.divisionId) match.divisionId = filters.divisionId;
  if (filters.subjectId) match.subjectId = filters.subjectId;
  if (filters.studentId) match.studentId = filters.studentId;
  if (filters.from || filters.to) {
    match.date = {};
    if (filters.from) match.date.$gte = new Date(filters.from);
    if (filters.to) match.date.$lte = new Date(filters.to);
  }
  return match;
}

export const reportDataService = {
  async getAttendanceReportData(teacherId, filters) {
    const teacher = await Teacher.findById(teacherId);
    const records = await AttendanceRecord.find(buildMatch(teacherId, filters))
      .populate('studentId')
      .sort({ date: -1 })
      .limit(10000);

    return {
      teacherName: teacher.name,
      college: teacher.college || '',
      generatedAt: new Date(),
      rows: records.map((r) => ({
        date: new Date(r.date).toISOString().slice(0, 10),
        rollNumber: r.studentId?.rollNumber || '',
        prn: r.studentId?.prn || '',
        name: r.studentId?.name || '',
        status: r.status,
        note: r.note || '',
      })),
    };
  },

  async getPercentageReportData(teacherId, filters) {
    const teacher = await Teacher.findById(teacherId);
    const rows = await percentageEngineService.studentWise(teacherId, filters);
    return {
      teacherName: teacher.name,
      college: teacher.college || '',
      generatedAt: new Date(),
      rows: rows.map((r) => ({ name: r.name, rollNumber: r.rollNumber, total: r.total, present: r.present, percentage: r.percentage })),
    };
  },
};