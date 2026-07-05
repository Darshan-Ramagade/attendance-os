import bcrypt from 'bcrypt';
import Teacher from '../models/Teacher.js';

export const teacherService = {
  async getProfile(teacherId) {
    return Teacher.findById(teacherId);
  },

  async updateProfile(teacherId, { name, department, college, avatarBase64 }) {
    if (avatarBase64 && Buffer.byteLength(avatarBase64, 'utf-8') > 210_000) {
      const err = new Error('Avatar image is too large');
      err.statusCode = 400;
      throw err;
    }
    const update = {};
    if (name !== undefined) update.name = name;
    if (department !== undefined) update.department = department;
    if (college !== undefined) update.college = college;
    if (avatarBase64 !== undefined) update.avatarBase64 = avatarBase64;
    return Teacher.findByIdAndUpdate(teacherId, update, { new: true });
  },

  async updateSettings(teacherId, { theme, defaulterThreshold, lateCountsAsPresent }) {
    const update = {};
    if (theme !== undefined) update['settings.theme'] = theme;
    if (defaulterThreshold !== undefined) update['settings.defaulterThreshold'] = defaulterThreshold;
    if (lateCountsAsPresent !== undefined) update['settings.lateCountsAsPresent'] = lateCountsAsPresent;
    return Teacher.findByIdAndUpdate(teacherId, update, { new: true });
  },

  async changePassword(teacherId, currentPassword, newPassword) {
    const teacher = await Teacher.findById(teacherId);
    const valid = await bcrypt.compare(currentPassword, teacher.passwordHash);
    if (!valid) {
      const err = new Error('Current password is incorrect');
      err.statusCode = 401;
      throw err;
    }
    teacher.passwordHash = await bcrypt.hash(newPassword, 12);
    teacher.refreshTokenHash = null;
    await teacher.save();
  },
};