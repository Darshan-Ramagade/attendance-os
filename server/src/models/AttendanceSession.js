import mongoose from 'mongoose';

const attendanceSessionSchema = new mongoose.Schema(
  {
    teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher', required: true, index: true },
    subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
    divisionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Division', required: true },
    date: { type: Date, required: true },
    cancelled: { type: Boolean, default: false },
    finalized: { type: Boolean, default: false },
  },
  { timestamps: true }
);

attendanceSessionSchema.index({ teacherId: 1, subjectId: 1, divisionId: 1, date: 1 }, { unique: true });

export default mongoose.model('AttendanceSession', attendanceSessionSchema);