import mongoose from 'mongoose';

const subjectSchema = new mongoose.Schema(
  {
    teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher', required: true, index: true },
    name: { type: String, required: true, trim: true },
    code: { type: String, trim: true, default: '' },
    semester: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('Subject', subjectSchema);