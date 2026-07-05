import mongoose from 'mongoose';

const teacherSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    department: { type: String, trim: true, default: '' },
    college: { type: String, trim: true, default: '' },
    avatarBase64: { type: String, default: null },
    settings: {
      theme: { type: String, enum: ['light', 'dark'], default: 'light' },
      defaulterThreshold: { type: Number, default: 75, min: 0, max: 100 },
      lateCountsAsPresent: { type: Boolean, default: true },
    },
    refreshTokenHash: { type: String, default: null },
    resetPasswordTokenHash: { type: String, default: null },
    resetPasswordExpires: { type: Date, default: null },
  },
  { timestamps: true }
);

teacherSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.passwordHash;
  delete obj.refreshTokenHash;
  delete obj.resetPasswordTokenHash;
  delete obj.resetPasswordExpires;
  return obj;
};

export default mongoose.model('Teacher', teacherSchema);