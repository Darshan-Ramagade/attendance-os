import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema(
  {
    divisionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Division', required: true, index: true },
    prn: { type: String, required: true, trim: true },
    rollNumber: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

studentSchema.index({ divisionId: 1, prn: 1 }, { unique: true });

export default mongoose.model('Student', studentSchema);