import Subject from '../models/Subject.js';
import Division from '../models/Division.js';
import Student from '../models/Student.js';
import AttendanceSession from '../models/AttendanceSession.js';
import AttendanceRecord from '../models/AttendanceRecord.js';
import Holiday from '../models/Holiday.js';

const BACKUP_VERSION = 1;

export const backupService = {
  async exportAll(teacherId) {
    const divisions = await Division.find({ teacherId }).lean();
    const divisionIds = divisions.map((d) => d._id);

    const [subjects, students, sessions, records, holidays] = await Promise.all([
      Subject.find({ teacherId }).lean(),
      Student.find({ divisionId: { $in: divisionIds } }).lean(),
      AttendanceSession.find({ teacherId }).lean(),
      AttendanceRecord.find({ teacherId }).lean(),
      Holiday.find({ teacherId }).lean(),
    ]);

    return {
      backupVersion: BACKUP_VERSION,
      exportedAt: new Date().toISOString(),
      data: { subjects, divisions, students, sessions, records, holidays },
    };
  },
};