import mongoose from 'mongoose';

const batchSchema = new mongoose.Schema(
  {
    divisionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Division', required: true, index: true },
    name: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

export default mongoose.model('Batch', batchSchema);