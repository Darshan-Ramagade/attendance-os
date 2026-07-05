import mongoose from 'mongoose';

const divisionSchema = new mongoose.Schema(
  {
    teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher', required: true, index: true },
    name: { type: String, required: true, trim: true },
    year: { type: String, trim: true, default: '' },
    department: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('Division', divisionSchema);