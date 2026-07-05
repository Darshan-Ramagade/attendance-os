import AttendanceRecord from '../models/AttendanceRecord.js';

export const historyService = {
  async query(teacherId, filters) {
    const match = { teacherId, deleted: false };
    if (filters.divisionId) match.divisionId = filters.divisionId;
    if (filters.subjectId) match.subjectId = filters.subjectId;
    if (filters.status) match.status = filters.status;
    if (filters.studentId) match.studentId = filters.studentId;
    if (filters.from || filters.to) {
      match.date = {};
      if (filters.from) match.date.$gte = new Date(filters.from);
      if (filters.to) match.date.$lte = new Date(filters.to);
    }

    const records = await AttendanceRecord.find(match)
      .populate('studentId subjectId divisionId')
      .sort({ date: -1 })
      .limit(500);

    return records;
  },
};