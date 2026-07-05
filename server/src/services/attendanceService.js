import AttendanceSession from '../models/AttendanceSession.js';
import AttendanceRecord from '../models/AttendanceRecord.js';
import Student from '../models/Student.js';
import Division from '../models/Division.js';
import { auditLogService } from './auditLogService.js';

async function assertDivisionOwnership(divisionId, teacherId) {
  const division = await Division.findById(divisionId);
  if (!division || division.teacherId.toString() !== teacherId) {
    const err = new Error('Division not found');
    err.statusCode = 404;
    throw err;
  }
}

async function assertSessionOwnership(sessionId, teacherId) {
  const session = await AttendanceSession.findById(sessionId);
  if (!session || session.teacherId.toString() !== teacherId) {
    const err = new Error('Session not found');
    err.statusCode = 404;
    throw err;
  }
  return session;
}

export const attendanceService = {

  async resyncRoster(teacherId, sessionId) {
    const session = await assertSessionOwnership(sessionId, teacherId);
  
    const existingRecords = await AttendanceRecord.find({ sessionId }).select('studentId');
    const existingStudentIds = new Set(existingRecords.map((r) => r.studentId.toString()));
  
    const students = await Student.find({ divisionId: session.divisionId, active: true });
    const missingStudents = students.filter((s) => !existingStudentIds.has(s._id.toString()));
  
    if (missingStudents.length > 0) {
      const newRecords = missingStudents.map((s) => ({
        sessionId: session._id,
        studentId: s._id,
        teacherId,
        subjectId: session.subjectId,
        divisionId: session.divisionId,
        date: session.date,
        status: 'present',
      }));
      await AttendanceRecord.insertMany(newRecords);
    }
  
    return { added: missingStudents.length };
  },

  async getOrCreateSession(teacherId, { subjectId, divisionId, date }) {
    await assertDivisionOwnership(divisionId, teacherId);
    const dateOnly = new Date(new Date(date).toDateString());

    let session = await AttendanceSession.findOne({ teacherId, subjectId, divisionId, date: dateOnly });

    if (session) {
      const records = await AttendanceRecord.find({ sessionId: session._id, deleted: false }).populate('studentId');
      return { session, records };
    }

    session = await AttendanceSession.create({ teacherId, subjectId, divisionId, date: dateOnly });

    const students = await Student.find({ divisionId, active: true }).sort({ rollNumber: 1 });
    const recordDocs = students.map((s) => ({
      sessionId: session._id,
      studentId: s._id,
      teacherId,
      subjectId,
      divisionId,
      date: dateOnly,
      status: 'present',
    }));
    if (recordDocs.length > 0) await AttendanceRecord.insertMany(recordDocs);

    const records = await AttendanceRecord.find({ sessionId: session._id }).populate('studentId');
    return { session, records };
  },

  async updateRecord(teacherId, recordId, { status, note }) {
    const record = await AttendanceRecord.findById(recordId).populate('sessionId');
    if (!record || record.teacherId.toString() !== teacherId) {
      const err = new Error('Record not found');
      err.statusCode = 404;
      throw err;
    }
    if (record.sessionId.finalized) {
      const err = new Error('Session is finalized. Reopen it to make edits.');
      err.statusCode = 409;
      throw err;
    }
    const before = record.toObject();
    if (status !== undefined) record.status = status;
    if (note !== undefined) record.note = note;
    await record.save();

    await auditLogService.log({
      teacherId, action: 'attendance.record.update', entityType: 'AttendanceRecord',
      entityId: record._id, before, after: record.toObject(),
    });
    return record;
  },

  async bulkMark(teacherId, sessionId, status) {
    const session = await assertSessionOwnership(sessionId, teacherId);
    if (session.finalized) {
      const err = new Error('Session is finalized. Reopen it to make edits.');
      err.statusCode = 409;
      throw err;
    }
    await AttendanceRecord.updateMany({ sessionId, deleted: false }, { status });
    await auditLogService.log({
      teacherId, action: 'attendance.bulk_mark', entityType: 'AttendanceSession',
      entityId: sessionId, metadata: { status },
    });
  },

  async finalizeSession(teacherId, sessionId) {
    const session = await assertSessionOwnership(sessionId, teacherId);
    session.finalized = true;
    await session.save();
    await auditLogService.log({
      teacherId, action: 'attendance.session.finalize', entityType: 'AttendanceSession', entityId: sessionId,
    });
    return session;
  },

  async reopenSession(teacherId, sessionId) {
    const session = await assertSessionOwnership(sessionId, teacherId);
    session.finalized = false;
    await session.save();
    await auditLogService.log({
      teacherId, action: 'attendance.session.reopen', entityType: 'AttendanceSession', entityId: sessionId,
    });
    return session;
  },

  async softDeleteRecord(teacherId, recordId) {
    const record = await AttendanceRecord.findById(recordId);
    if (!record || record.teacherId.toString() !== teacherId) {
      const err = new Error('Record not found');
      err.statusCode = 404;
      throw err;
    }
    const before = record.toObject();
    record.deleted = true;
    await record.save();
    await auditLogService.log({
      teacherId, action: 'attendance.record.delete', entityType: 'AttendanceRecord',
      entityId: record._id, before, after: record.toObject(),
    });
    return record;
  },

  async restoreRecord(teacherId, recordId) {
    const record = await AttendanceRecord.findById(recordId);
    if (!record || record.teacherId.toString() !== teacherId) {
      const err = new Error('Record not found');
      err.statusCode = 404;
      throw err;
    }
    record.deleted = false;
    await record.save();
    await auditLogService.log({
      teacherId, action: 'attendance.record.restore', entityType: 'AttendanceRecord', entityId: record._id,
    });
    return record;
  },

  async purgeRecord(teacherId, recordId) {
    const record = await AttendanceRecord.findById(recordId);
    if (!record || record.teacherId.toString() !== teacherId) {
      const err = new Error('Record not found');
      err.statusCode = 404;
      throw err;
    }
    if (!record.deleted) {
      const err = new Error('Only deleted records can be permanently purged');
      err.statusCode = 400;
      throw err;
    }
    await auditLogService.log({
      teacherId, action: 'attendance.record.purge', entityType: 'AttendanceRecord',
      entityId: record._id, before: record.toObject(),
    });
    await record.deleteOne();
  },

  async listTrash(teacherId) {
    return AttendanceRecord.find({ teacherId, deleted: true })
      .populate('studentId')
      .sort({ updatedAt: -1 });
  },
};