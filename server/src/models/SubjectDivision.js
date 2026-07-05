import mongoose from 'mongoose';

const subjectDivisionSchema = new mongoose.Schema(
  {
    subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true, index: true },
    divisionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Division', required: true, index: true },
  },
  { timestamps: true }
);

subjectDivisionSchema.index({ subjectId: 1, divisionId: 1 }, { unique: true }); // prevent duplicate links

export default mongoose.model('SubjectDivision', subjectDivisionSchema);