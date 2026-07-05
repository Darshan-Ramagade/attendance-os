import mongoose from 'mongoose';

const STATUS_VALUES = ['present', 'absent', 'late', 'leave', 'medical', 'sports', 'other'];

const attendanceRecordSchema = new mongoose.Schema(
  {
    sessionId: { type: mongoose.Schema.Types.ObjectId, ref: 'AttendanceSession', required: true, index: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher', required: true, index: true },
    subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
    divisionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Division', required: true },
    date: { type: Date, required: true },
    status: { type: String, enum: STATUS_VALUES, default: 'present' },
    note: { type: String, trim: true, default: '' },
    deleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

attendanceRecordSchema.index({ sessionId: 1, studentId: 1 }, { unique: true });
attendanceRecordSchema.index({ teacherId: 1, divisionId: 1, date: 1 });
attendanceRecordSchema.index({ teacherId: 1, subjectId: 1, date: 1 });

export const ATTENDANCE_STATUSES = STATUS_VALUES;
export default mongoose.model('AttendanceRecord', attendanceRecordSchema);