import mongoose from 'mongoose';

const holidaySchema = new mongoose.Schema(
  {
    teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher', required: true, index: true },
    date: { type: Date, required: true },
    name: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

holidaySchema.index({ teacherId: 1, date: 1 }, { unique: true });

export default mongoose.model('Holiday', holidaySchema);