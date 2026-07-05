import Holiday from '../models/Holiday.js';

export const holidayService = {
  create: (teacherId, data) => Holiday.create({ ...data, teacherId }),
  listForTeacher: (teacherId) => Holiday.find({ teacherId }).sort({ date: 1 }),
  async remove(teacherId, id) {
    const holiday = await Holiday.findById(id);
    if (!holiday || holiday.teacherId.toString() !== teacherId) {
      const err = new Error('Holiday not found');
      err.statusCode = 404;
      throw err;
    }
    return Holiday.findByIdAndDelete(id);
  },
};